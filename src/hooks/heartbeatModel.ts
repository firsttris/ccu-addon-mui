// When a connection counts as dead although the browser still calls it open
// (or connecting): the network went away without a word, as when a phone
// sleeps or changes from Wi-Fi to mobile data. The browser may take minutes
// to notice.

// The server sends a heartbeat every 5 s (heartbeatPeriod in websocket.go)
export const SILENCE_LIMIT_MS = 15000;
export const CONNECT_LIMIT_MS = 15000;

export interface ConnectionWatch {
  phase: 'open' | 'connecting' | 'closed';
  // The server sent a heartbeat on this connection: one from before 1.0.38
  // (while the add-on is updated) sends none, its silence means nothing
  heartbeats: boolean;
  // The last sign of life: a message, or the start of the connection (ms)
  lastSeen: number;
}

export const isDead = ({ phase, heartbeats, lastSeen }: ConnectionWatch, now: number) =>
  phase === 'open'
    ? heartbeats && now - lastSeen > SILENCE_LIMIT_MS
    : phase === 'connecting' && now - lastSeen > CONNECT_LIMIT_MS;
