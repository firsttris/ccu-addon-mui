package push

import (
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/http/httptest"
	"path/filepath"
	"testing"
	"time"
)

// pushService answers with status and collects what it took (201)
type pushService struct {
	status int
	calls  int
	got    []Notification
}

func newOutboxTest(t *testing.T) (*Notifier, *pushService, *time.Time, string) {
	b := newBrowser(t)
	service := &pushService{status: http.StatusCreated}
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		service.calls++
		if service.status == http.StatusCreated {
			body, _ := io.ReadAll(r.Body)
			var n Notification
			_ = json.Unmarshal([]byte(b.decrypt(t, body)), &n)
			service.got = append(service.got, n)
		}
		w.WriteHeader(service.status)
	}))
	t.Cleanup(server.Close)
	store, err := OpenStore(filepath.Join(t.TempDir(), "push.json"))
	if err != nil {
		t.Fatal(err)
	}
	vapid, _ := store.VAPID("mailto:test@example.com")
	_ = store.Put(Entry{Subscription: b.subscription(server.URL), Rules: true})
	n := NewNotifier(store, vapid, &fakeMessages{})
	n.client = server.Client()
	now := time.Unix(1_700_000_000, 0)
	n.now = func() time.Time { return now }
	return n, service, &now, server.URL
}

func TestRetriesWhatThePushServiceDidNotTake(t *testing.T) {
	n, service, now, _ := newOutboxTest(t)
	service.status = http.StatusServiceUnavailable
	at := now.UnixMilli()
	n.NotifyRule("1", "Wasser", "Wasser erkannt")
	n.Retry() // not due yet
	if service.calls != 1 {
		t.Fatalf("tried %d times at once", service.calls)
	}
	*now = now.Add(retryFirst)
	n.Retry() // still down
	service.status = http.StatusCreated
	*now = now.Add(retryFirst)
	n.Retry() // waits longer the second time
	if len(service.got) != 0 {
		t.Fatal("tried again too early")
	}
	*now = now.Add(retryFirst)
	n.Retry()
	*now = now.Add(time.Hour)
	n.Retry()
	if len(service.got) != 1 || service.got[0].Body != "Wasser erkannt" || service.got[0].Time != at {
		t.Fatalf("expected it once with the time it happened, got %+v", service.got)
	}
}

func TestRetriesWithoutConnection(t *testing.T) {
	n, service, now, _ := newOutboxTest(t)
	client := n.client
	n.client = &http.Client{Transport: offline{}}
	n.NotifyRule("1", "Wasser", "Wasser erkannt")
	n.client = client
	*now = now.Add(retryFirst)
	n.Retry()
	if len(service.got) != 1 {
		t.Fatalf("got %+v", service.got)
	}
}

type offline struct{}

func (offline) RoundTrip(*http.Request) (*http.Response, error) {
	return nil, fmt.Errorf("no route to host")
}

func TestDoesNotRetry(t *testing.T) {
	for name, prepare := range map[string]func(*Notifier, *pushService, *time.Time, string){
		"refused": func(n *Notifier, s *pushService, _ *time.Time, _ string) {
			s.status = http.StatusForbidden
			n.NotifyRule("1", "a", "b")
		},
		"unsubscribed": func(n *Notifier, s *pushService, _ *time.Time, endpoint string) {
			s.status = http.StatusBadGateway
			n.NotifyRule("1", "a", "b")
			_, _ = n.store.Remove(endpoint)
		},
		"expired": func(n *Notifier, s *pushService, now *time.Time, _ string) {
			s.status = http.StatusBadGateway
			n.NotifyRule("1", "a", "b")
			*now = now.Add(retryLifetime)
		},
	} {
		t.Run(name, func(t *testing.T) {
			n, service, now, endpoint := newOutboxTest(t)
			prepare(n, service, now, endpoint)
			service.status = http.StatusCreated
			*now = now.Add(time.Hour)
			n.Retry()
			if service.calls != 1 {
				t.Errorf("sent %d times", service.calls)
			}
		})
	}
}

// Without internet a device costs one timeout per round, not one for each
// of its notifications, and none is lost
func TestTriesAnUnreachableDeviceOncePerRound(t *testing.T) {
	n, service, now, _ := newOutboxTest(t)
	service.status = http.StatusBadGateway
	n.NotifyRule("1", "a", "")
	n.NotifyRule("2", "b", "")
	n.NotifyRule("2", "c", "") // the same rule again replaces its older one
	service.calls = 0
	*now = now.Add(retryFirst)
	n.Retry()
	if service.calls != 1 {
		t.Errorf("tried %d times in one round", service.calls)
	}
	service.status = http.StatusCreated
	*now = now.Add(retryMax)
	n.Retry()
	if len(service.got) != 2 || service.got[0].Title != "a" || service.got[1].Title != "c" {
		t.Errorf("got %+v", service.got)
	}
}

func TestOutboxWaitsLongerAndStaysSmall(t *testing.T) {
	now := time.Unix(0, 0)
	o := outgoing{}
	for _, want := range []time.Duration{30 * time.Second, time.Minute, 2 * time.Minute, 4 * time.Minute, 8 * time.Minute, 15 * time.Minute, 15 * time.Minute} {
		if o = o.failed(now); o.next.Sub(now) != want {
			t.Errorf("attempt %d waits %s, want %s", o.attempts, o.next.Sub(now), want)
		}
	}
	var b outbox
	for i := range outboxSize + 5 {
		b.add(outgoing{created: now, notification: Notification{Tag: fmt.Sprint(i)}})
	}
	if due := b.take(now); len(due) != outboxSize || due[0].notification.Tag != "5" {
		t.Errorf("kept %d", len(due))
	}
}

// The rule notified again and that got through: the older one that still
// waits would replace it on the device (same tag) with what is outdated
func TestAnOlderOneDoesNotFollowANewerOne(t *testing.T) {
	n, service, now, _ := newOutboxTest(t)
	service.status = http.StatusServiceUnavailable
	n.NotifyRule("1", "Fenster", "alt")
	service.status = http.StatusCreated
	*now = now.Add(10 * time.Second)
	n.NotifyRule("1", "Fenster", "neu")
	*now = now.Add(retryFirst)
	n.Retry()
	if len(service.got) != 1 || service.got[0].Body != "neu" {
		t.Fatalf("expected only the newer one, got %+v", service.got)
	}
}

type roundTrip func(*http.Request) (*http.Response, error)

func (f roundTrip) RoundTrip(r *http.Request) (*http.Response, error) { return f(r) }

// The same while the older one is just being tried and runs into its timeout
func TestAnOlderOneInFlightDoesNotFollowANewerOne(t *testing.T) {
	n, service, now, _ := newOutboxTest(t)
	service.status = http.StatusServiceUnavailable
	n.NotifyRule("1", "Fenster", "alt")
	service.status = http.StatusCreated
	*now = now.Add(retryFirst)

	online := n.client
	n.client = &http.Client{Transport: roundTrip(func(*http.Request) (*http.Response, error) {
		n.client = online
		*now = now.Add(time.Second)
		n.NotifyRule("1", "Fenster", "neu")
		return nil, fmt.Errorf("timeout")
	})}
	n.Retry()
	*now = now.Add(retryMax)
	n.Retry()
	if len(service.got) != 1 || service.got[0].Body != "neu" {
		t.Fatalf("expected only the newer one, got %+v", service.got)
	}
}

// Still subscribed, but no longer to rules
func TestDoesNotRetryWhatTheDeviceSwitchedOff(t *testing.T) {
	n, service, now, endpoint := newOutboxTest(t)
	service.status = http.StatusServiceUnavailable
	n.NotifyRule("1", "Fenster", "offen")
	entry, _ := n.store.Get(endpoint)
	entry.Rules, entry.Alarms = false, true
	_ = n.store.Put(entry)
	service.status = http.StatusCreated
	*now = now.Add(retryFirst)
	n.Retry()
	if len(service.got) != 0 {
		t.Fatalf("sent although switched off: %+v", service.got)
	}
}

// One tried again goes back behind newer ones, but is still the oldest
func TestAFullOutboxDropsTheOldest(t *testing.T) {
	start := time.Unix(0, 0)
	var b outbox
	b.add(outgoing{created: start, next: start, notification: Notification{Tag: "oldest"}})
	for i := 1; i < outboxSize; i++ {
		at := start.Add(time.Duration(i) * time.Second)
		b.add(outgoing{created: at, next: at.Add(time.Hour), notification: Notification{Tag: fmt.Sprint(i)}})
	}
	for _, o := range b.take(start) {
		b.add(o.failed(start))
	}
	b.add(outgoing{created: start.Add(time.Hour), notification: Notification{Tag: "new"}})
	kept := map[string]bool{}
	for _, o := range b.take(start.Add(3 * time.Hour)) {
		kept[o.notification.Tag] = true
	}
	if kept["oldest"] || !kept["1"] {
		t.Errorf("dropped a newer one: oldest kept %v, second kept %v", kept["oldest"], kept["1"])
	}
}
