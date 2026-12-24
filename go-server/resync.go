package main

import (
	"sync"
	"time"
)

// After a restart several interfaces register again at about the same time:
// wait for the others before the values are read again
const resyncDelay = 2 * time.Second

// Reading all values again costs the CCU time: not more often than this,
// should an interface keep losing its registration
const resyncPause = 5 * time.Minute

// throttle returns a function that has f run in the background: delay after
// the call, pause after the previous run at the earliest, once for all calls
// until then.
func throttle(delay, pause time.Duration, f func()) func() {
	var mu sync.Mutex
	var planned bool
	var last time.Time
	return func() {
		mu.Lock()
		defer mu.Unlock()
		if planned {
			return
		}
		planned = true
		wait := delay
		if !last.IsZero() {
			wait = max(delay, pause-time.Since(last))
		}
		time.AfterFunc(wait, func() {
			mu.Lock()
			// A call from now on may be about events lost during f
			planned, last = false, time.Now()
			mu.Unlock()
			f()
		})
	}
}
