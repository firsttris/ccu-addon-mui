package websocket

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"github.com/gorilla/websocket"
)

// A connection gets heartbeats before the login and without asking, so the
// app notices one that died silently
func TestConnectionGetsHeartbeats(t *testing.T) {
	s := NewServer(nil, nil)
	s.heartbeat = 10 * time.Millisecond
	server := httptest.NewServer(http.HandlerFunc(s.handleWebSocket))
	defer server.Close()
	conn, _, err := websocket.DefaultDialer.Dial("ws"+strings.TrimPrefix(server.URL, "http"), nil)
	if err != nil {
		t.Fatal(err)
	}
	defer conn.Close()
	conn.SetReadDeadline(time.Now().Add(5 * time.Second))
	for range 2 {
		_, message, err := conn.ReadMessage()
		if err != nil {
			t.Fatal(err)
		}
		if string(message) != `{"type":"heartbeat"}` {
			t.Fatalf("got %s", message)
		}
	}
}
