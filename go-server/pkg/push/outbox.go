package push

import (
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
	endpoint     string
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
}

// add keeps a notification for later. A newer one with the same tag for the
// same device takes the place of the older, as on the device.
func (b *outbox) add(o outgoing) {
	b.mu.Lock()
	defer b.mu.Unlock()
	same := func(p outgoing) bool {
		return p.endpoint == o.endpoint && p.notification.Tag == o.notification.Tag
	}
	if slices.ContainsFunc(b.items, func(p outgoing) bool { return same(p) && p.created.After(o.created) }) {
		return
	}
	b.items = append(slices.DeleteFunc(b.items, same), o)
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
	slices.SortStableFunc(due, func(a, b outgoing) int { return a.created.Compare(b.created) })
	return due
}
