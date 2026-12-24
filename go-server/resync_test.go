package main

import (
	"testing"
	"testing/synctest"
	"time"
)

func TestThrottle(t *testing.T) {
	synctest.Test(t, func(t *testing.T) {
		start := time.Now()
		// Each run is a timer's own goroutine
		ran := make(chan time.Duration, 10)
		run := throttle(2*time.Second, time.Minute, func() { ran <- time.Since(start) })
		run()
		run() // the second interface
		time.Sleep(10 * time.Second)
		run() // again soon after
		time.Sleep(time.Hour)
		run()
		time.Sleep(time.Hour)
		var runs []time.Duration
		for len(ran) > 0 {
			runs = append(runs, <-ran)
		}
		want := []time.Duration{2 * time.Second, 62 * time.Second, time.Hour + 12*time.Second}
		if len(runs) != len(want) {
			t.Fatalf("ran at %v, want %v", runs, want)
		}
		for i := range want {
			if runs[i] != want[i] {
				t.Errorf("ran at %v, want %v", runs, want)
			}
		}
	})
}
