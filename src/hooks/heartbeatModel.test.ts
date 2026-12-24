import { describe, expect, it } from 'vitest';
import { CONNECT_LIMIT_MS, isDead, SILENCE_LIMIT_MS } from './heartbeatModel';

describe('isDead', () => {
  const open = { phase: 'open', heartbeats: true, lastSeen: 1000 } as const;

  it('is dead once an open connection is silent for too long', () => {
    expect(isDead(open, 1000 + SILENCE_LIMIT_MS)).toBe(false);
    expect(isDead(open, 1001 + SILENCE_LIMIT_MS)).toBe(true);
  });

  it('takes the silence of a server without heartbeats for nothing', () => {
    expect(isDead({ ...open, heartbeats: false }, 1e9)).toBe(false);
  });

  it('gives up on a connection that never opens', () => {
    const connecting = { phase: 'connecting', heartbeats: false, lastSeen: 1000 } as const;
    expect(isDead(connecting, 1000 + CONNECT_LIMIT_MS)).toBe(false);
    expect(isDead(connecting, 1001 + CONNECT_LIMIT_MS)).toBe(true);
  });

  it('leaves a closed connection to the reconnect timer', () => {
    expect(isDead({ ...open, phase: 'closed' }, 1e9)).toBe(false);
  });
});
