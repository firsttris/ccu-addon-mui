package push

import (
	"maps"
	"slices"
	"sync"
	"time"
)

// A notification that could not be sent (no internet, push service down) is
// tried again: a rule or an alarm notifies only once, so it would be lost.
const (
	retryFirst = 30 * time.Second
	retryMax   = 15 * time.Minute
	// Older than this it is dropped, as the push service would (TTL)
	retryLifetime = 24 * time.Hour
	// More are not kept, the oldest go first
	outboxSize = 200
)

type outgoing struct {
	endpoint string
	// Whether a device wants this kind: it may be switched off meanwhile
	wants        func(Entry) bool
	notification Notification
	created      time.Time
	attempts     int
	next         time.Time
}

// failed is the notification after one more attempt that failed at now
func (o outgoing) failed(now time.Time) outgoing {
	wait := retryMax
	if o.attempts < 5 {
		wait = min(retryFirst<<o.attempts, retryMax)
	}
	o.attempts++
	o.next = now.Add(wait)
	return o
}

// outbox holds the notifications to try again, in memory: a restart of the
// add-on forgets them
type outbox struct {
	mu    sync.Mutex
	items []outgoing
	// When the newest notification of a device and tag was created, also of
	// those that got through: an older one must not follow it
	newest map[slot]time.Time
}

// slot is where a notification shows: a newer one replaces the older there
type slot struct{ endpoint, tag string }

func (o outgoing) slot() slot { return slot{o.endpoint, o.notification.Tag} }

func byCreated(a, b outgoing) int { return a.created.Compare(b.created) }

// supersede drops the older notifications o replaces, before o is sent
func (b *outbox) supersede(o outgoing) {
	b.mu.Lock()
	defer b.mu.Unlock()
	if b.newest == nil {
		b.newest = map[slot]time.Time{}
	}
	// Nothing older than this is sent anymore
	maps.DeleteFunc(b.newest, func(_ slot, at time.Time) bool { return o.created.Sub(at) > retryLifetime })
	if !b.newest[o.slot()].After(o.created) {
		b.newest[o.slot()] = o.created
	}
	b.items = slices.DeleteFunc(b.items, b.outdated)
}

// outdated: a newer one took its place; b.mu must be held
func (b *outbox) outdated(o outgoing) bool { return b.newest[o.slot()].After(o.created) }

// isOutdated is outdated for one taken out earlier
func (b *outbox) isOutdated(o outgoing) bool {
	b.mu.Lock()
	defer b.mu.Unlock()
	return b.outdated(o)
}

// add keeps a notification for later. A newer one with the same tag for the
// same device takes the place of the older, as on the device.
func (b *outbox) add(o outgoing) {
	b.mu.Lock()
	defer b.mu.Unlock()
	same := func(p outgoing) bool { return p.slot() == o.slot() }
	if b.outdated(o) {
		return
	}
	b.items = append(slices.DeleteFunc(b.items, same), o)
	// One tried again is back at the end, though older than others
	slices.SortStableFunc(b.items, byCreated)
	if extra := len(b.items) - outboxSize; extra > 0 {
		b.items = slices.Delete(b.items, 0, extra)
	}
}

// take removes and returns those due at now, oldest first, and drops the
// expired ones
func (b *outbox) take(now time.Time) []outgoing {
	b.mu.Lock()
	defer b.mu.Unlock()
	var due, later []outgoing
	for _, o := range b.items {
		switch {
		case now.Sub(o.created) > retryLifetime:
		case o.next.After(now):
			later = append(later, o)
		default:
			due = append(due, o)
		}
	}
	b.items = later
	return due
}
