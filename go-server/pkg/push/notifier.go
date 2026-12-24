package push

import (
	"context"
	_ "embed"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"net/url"
	"strings"
	"sync"
	"time"

	"ccu-addon-mui-server/pkg/logger"
	"ccu-addon-mui-server/pkg/rega"
)

// Messages is where the notifier looks for news.
type Messages interface {
	GetAlarmMessages() ([]rega.AlarmMessage, error)
	GetServiceMessages() ([]rega.ServiceMessage, error)
}

// Notification is what the service worker shows.
type Notification struct {
	Title string `json:"title"`
	Body  string `json:"body"`
	// Notifications with the same tag replace each other
	Tag string `json:"tag"`
	// Opened on a click, relative to the app
	URL string `json:"url"`
	// When it happened (Unix milliseconds): it may arrive later
	Time int64 `json:"time,omitempty"`
}

// Notifier polls the CCU's alarms and service messages and notifies the
// subscribed devices about new ones.
type Notifier struct {
	store    *Store
	vapid    *VAPID
	messages Messages
	client   *http.Client
	// Notifications to try again (outbox.go)
	outbox outbox

	mu sync.Mutex
	// The messages known and when they were last seen. Kept for a while
	// after they disappear: a list that comes back empty once (ReGa busy)
	// must not make every message new again.
	seen map[string]time.Time
	// The first poll only learns what is there already
	primed bool
	now    func() time.Time
}

// How long a message that is gone stays known
const seenLifetime = 24 * time.Hour

func NewNotifier(store *Store, vapid *VAPID, messages Messages) *Notifier {
	return &Notifier{store: store, vapid: vapid, messages: messages, client: &http.Client{Timeout: 15 * time.Second}, seen: map[string]time.Time{}, now: time.Now}
}

// PublicKey is the key browsers subscribe with.
func (n *Notifier) PublicKey() string { return n.vapid.PublicKey() }

var serviceTexts = map[string]map[string]string{
	"de": {"UNREACH": "nicht erreichbar", "STICKY_UNREACH": "war nicht erreichbar", "LOW_BAT": "Batterie schwach", "LOWBAT": "Batterie schwach",
		"CONFIG_PENDING": "Konfiguration ausstehend", "SABOTAGE": "Sabotage", "STICKY_SABOTAGE": "Sabotage", "ERROR_CODE": "Fehler", "DUTY_CYCLE": "Duty Cycle erreicht",
		"title": "Servicemeldung", "alarm": "Alarm"},
	"en": {"UNREACH": "unreachable", "STICKY_UNREACH": "was unreachable", "LOW_BAT": "low battery", "LOWBAT": "low battery",
		"CONFIG_PENDING": "configuration pending", "SABOTAGE": "sabotage", "STICKY_SABOTAGE": "sabotage", "ERROR_CODE": "error", "DUTY_CYCLE": "duty cycle reached",
		"title": "Service message", "alarm": "Alarm"},
}

// The texts the WebUI shows for every other service message, by
// "<DATAPOINT>=TRUE" or "<DATAPOINT>" (stringtable_de.txt, imported by
// scripts/import-service-texts.mjs)
//
//go:embed servicetexts.json
var webUITextsJSON []byte

var webUITexts = func() map[string]map[string]string {
	texts := map[string]map[string]string{}
	if err := json.Unmarshal(webUITextsJSON, &texts); err != nil {
		panic(err)
	}
	return texts
}()

func text(language, key string) string {
	texts, ok := serviceTexts[language]
	if !ok {
		language = "de"
		texts = serviceTexts["de"]
	}
	if t, ok := texts[key]; ok {
		return t
	}
	for _, k := range []string{key + "=TRUE", key} {
		if t, ok := webUITexts[k]; ok {
			if t[language] != "" {
				return t[language]
			}
			return t["de"]
		}
	}
	return key
}

func alarmNotification(language string, a rega.AlarmMessage) Notification {
	body := a.Message
	if a.Channel != "" {
		body = strings.TrimSpace(body + " · " + a.Channel)
	}
	if a.RoomName != "" {
		body += " · " + a.RoomName
	}
	return Notification{
		Title: fmt.Sprintf("%s: %s", text(language, "alarm"), a.Name),
		Body:  strings.TrimPrefix(body, " · "),
		Tag:   fmt.Sprintf("alarm-%d", a.ID),
		URL:   "./",
	}
}

func serviceNotification(language string, m rega.ServiceMessage) Notification {
	what := text(language, m.Type)
	if m.Type == "ERROR_CODE" && m.Value != "" {
		what += " " + m.Value
	}
	body := m.Name + ": " + what
	if m.RoomName != "" {
		body += " · " + m.RoomName
	}
	return Notification{Title: text(language, "title"), Body: body, Tag: fmt.Sprintf("service-%d", m.ID), URL: "./"}
}

// Poll looks for new alarms and service messages once.
func (n *Notifier) Poll() {
	// Nobody to tell: no ReGa scripts every 30 s. Once someone subscribes,
	// the first poll learns again what is there.
	wanted := false
	for _, entry := range n.store.All() {
		wanted = wanted || entry.Alarms || entry.Service
	}
	if !wanted {
		n.mu.Lock()
		n.seen, n.primed = map[string]time.Time{}, false
		n.mu.Unlock()
		return
	}
	alarms, err := n.messages.GetAlarmMessages()
	if err != nil {
		logger.Error("Push: reading alarms failed:", err)
		return
	}
	service, err := n.messages.GetServiceMessages()
	if err != nil {
		logger.Error("Push: reading service messages failed:", err)
		return
	}
	n.mu.Lock()
	now := n.now()
	known := func(key string) bool {
		_, ok := n.seen[key]
		n.seen[key] = now
		return ok
	}
	var newAlarms []rega.AlarmMessage
	var newService []rega.ServiceMessage
	for _, a := range alarms {
		// Triggered again: a higher counter
		if !known(fmt.Sprintf("a:%d:%d", a.ID, a.Counter)) && n.primed {
			newAlarms = append(newAlarms, a)
		}
	}
	for _, m := range service {
		if !known(fmt.Sprintf("s:%d:%s", m.ID, m.Timestamp)) && n.primed {
			newService = append(newService, m)
		}
	}
	for key, at := range n.seen {
		if now.Sub(at) > seenLifetime {
			delete(n.seen, key)
		}
	}
	n.primed = true
	n.mu.Unlock()

	for _, entry := range n.store.All() {
		for _, a := range newAlarms {
			n.deliver(entry, wantsAlarms, alarmNotification(entry.Language, a))
		}
		for _, m := range newService {
			n.deliver(entry, wantsService, serviceNotification(entry.Language, m))
		}
	}
}

// What a device can be notified about
func wantsAlarms(e Entry) bool  { return e.Alarms }
func wantsService(e Entry) bool { return e.Service }
func wantsRules(e Entry) bool   { return e.Rules }

// deliver sends a notification to a device if it wants this kind.
func (n *Notifier) deliver(entry Entry, wants func(Entry) bool, notification Notification) {
	if !wants(entry) {
		return
	}
	now := n.now()
	notification.Time = now.UnixMilli()
	o := outgoing{endpoint: entry.Subscription.Endpoint, wants: wants, notification: notification, created: now}
	n.outbox.supersede(o)
	n.attempt(entry, o)
}

// attempt sends a notification, and keeps it for later when it could not be
// sent for now. Reports whether the push service answered for good.
func (n *Notifier) attempt(entry Entry, o outgoing) bool {
	payload, _ := json.Marshal(o.notification)
	err := n.vapid.Send(n.client, entry.Subscription, payload)
	if err == nil {
		return true
	}
	if errors.Is(err, ErrGone) {
		_, _ = n.store.Remove(entry.Subscription.Endpoint)
		logger.Info("Push: dropped an expired subscription of " + entry.Device)
		return true
	}
	host := entry.Subscription.Endpoint
	if u, perr := url.Parse(host); perr == nil {
		host = u.Host
	}
	temporary := errors.Is(err, ErrTemporary)
	// Once, not for every attempt while the internet is down
	if o.attempts == 0 || !temporary {
		logger.Error("Push: sending to "+host+" failed:", err)
	}
	if temporary {
		n.outbox.add(o.failed(n.now()))
	}
	return !temporary
}

// Retry sends the notifications again whose time has come.
func (n *Notifier) Retry() {
	unreachable := map[string]bool{}
	for _, o := range n.outbox.take(n.now()) {
		entry, ok := n.store.Get(o.endpoint)
		if !ok || !o.wants(entry) {
			// Unsubscribed or switched off meanwhile
			continue
		}
		// A newer one was sent while this round ran
		if n.outbox.isOutdated(o) {
			continue
		}
		// Not another timeout for each notification of the same device
		if unreachable[o.endpoint] {
			n.outbox.add(o.failed(n.now()))
			continue
		}
		unreachable[o.endpoint] = !n.attempt(entry, o)
	}
}

// NotifyRule tells the devices that receive rules that a rule's conditions
// hold.
func (n *Notifier) NotifyRule(id, name, message string) {
	notification := Notification{Title: name, Body: message, Tag: "rule-" + id, URL: "./"}
	for _, entry := range n.store.All() {
		n.deliver(entry, wantsRules, notification)
	}
}

// Test sends a test notification to one subscription.
func (n *Notifier) Test(endpoint, title, body string) error {
	entry, ok := n.store.Get(endpoint)
	if !ok {
		return fmt.Errorf("not subscribed")
	}
	payload, _ := json.Marshal(Notification{Title: title, Body: body, Tag: "test", URL: "./"})
	return n.vapid.Send(n.client, entry.Subscription, payload)
}

// Run polls until the context ends, and sends again what failed.
func (n *Notifier) Run(ctx context.Context, interval time.Duration) {
	// Beside the polls: without internet every attempt takes its timeout
	go every(ctx, retryFirst/2, n.Retry)
	n.Poll()
	every(ctx, interval, n.Poll)
}

func every(ctx context.Context, interval time.Duration, f func()) {
	ticker := time.NewTicker(interval)
	defer ticker.Stop()
	for {
		select {
		case <-ctx.Done():
			return
		case <-ticker.C:
			f()
		}
	}
}
