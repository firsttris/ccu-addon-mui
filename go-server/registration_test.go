//go:build !lite

package main

import "testing"

// The interface process restarts and forgets the registration; what the
// devices report until the server registers again sends no event. The app is
// told to read its values again.
func TestStackTellsAppsAboutLostEvents(t *testing.T) {
	ccu, conn := startStack(t, "none")
	call(t, conn, message{"type": "auth"})
	send(t, conn, message{"type": "subscribe", "deviceId": "dev-1", "channels": []string{"LEQ0000001:1"}})
	registrations := ccu.CallCount("BidCos-RF init")

	ccu.ForgetCallbacks("BidCos-RF")
	if err := ccu.SetValue("BidCos-RF", "LEQ0000001:1", "STATE", true); err != nil {
		t.Fatal(err)
	}
	receive(t, conn, func(m message) bool { return m["type"] == "resync" })
	if ccu.CallCount("BidCos-RF init") <= registrations {
		t.Error("told before the server registered again")
	}

	// Events arrive again
	if err := ccu.SetValue("BidCos-RF", "LEQ0000001:1", "STATE", false); err != nil {
		t.Fatal(err)
	}
	receive(t, conn, isEvent)
}
