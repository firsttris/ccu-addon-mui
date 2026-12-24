import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { ToastProvider } from '../contexts/ToastContext';

// The hook with the real react-use-websocket, on a browser socket the test
// drives: how the library ends a connection given up as dead matters here
class FakeSocket {
  static readonly CONNECTING = 0;
  static readonly OPEN = 1;
  static readonly CLOSING = 2;
  static readonly CLOSED = 3;
  static all: FakeSocket[] = [];
  readyState = 0;
  sent: string[] = [];
  onopen?: (event: Event) => void;
  onclose?: (event: { target: FakeSocket }) => void;
  onmessage?: (event: MessageEvent) => void;
  constructor(readonly url: string) {
    FakeSocket.all.push(this);
  }
  send(data: string) {
    this.sent.push(data);
  }
  // As in the browser: the close event follows later, also for a socket
  // that was still connecting
  close() {
    if (this.readyState >= 2) return;
    this.readyState = 2;
    setTimeout(() => this.drop(), 0);
  }
  drop() {
    this.readyState = 3;
    this.onclose?.({ target: this });
  }
  open() {
    this.readyState = 1;
    this.onopen?.(new Event('open'));
  }
  receive(message: unknown) {
    this.onmessage?.({ data: JSON.stringify(message) } as MessageEvent);
  }
}
vi.stubGlobal('WebSocket', FakeSocket);
// From its sources: the published CommonJS build would load React next to
// Redact (vitest.config.mts). The query keeps tsc from checking them.
// @ts-expect-error: no types for a path with a query
vi.mock('react-use-websocket', () => import('../../node_modules/react-use-websocket/src/index.ts?sources'));
// Installed under /addons/mui/: two paths to try (socketPaths)
vi.stubEnv('BASE_URL', '/addons/mui/');
const { useWebsocket } = await import('./useWebsocket');

const queryClient = new QueryClient();
const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={queryClient}>
    <ToastProvider>{children}</ToastProvider>
  </QueryClientProvider>
);
// In small steps: act renders only at its end
const pass = async (ms: number) => {
  for (let left = ms; left >= 0; left -= 500) await act(() => vi.advanceTimersByTimeAsync(Math.min(left, 500)));
};
const latest = () => FakeSocket.all[FakeSocket.all.length - 1];
const path = (socket: FakeSocket) => new URL(socket.url).pathname;

describe('useWebsocket on a dead connection', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    FakeSocket.all = [];
    localStorage.clear();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('drops an open connection that fell silent and logs in on a new one', async () => {
    const hook = renderHook(() => useWebsocket(), { wrapper });
    await pass(0);
    const first = latest();
    act(() => first.open());
    act(() => first.receive({ type: 'heartbeat' }));
    act(() => first.receive({ type: 'auth_response', success: true, level: 'admin' }));
    const request = hook.result.current.actions.request({ type: 'getRooms' });
    const failed = expect(request).rejects.toMatchObject({ code: 'NOT_CONNECTED' });
    await pass(18000);
    await failed;
    expect(FakeSocket.all).toHaveLength(2);
    expect(first.readyState).toBe(FakeSocket.CLOSED);
    act(() => latest().open());
    expect(latest().sent.map((json) => JSON.parse(json).type)).toEqual(['auth']);
    // The old one's close event starts no further connection
    await pass(10000);
    expect(FakeSocket.all).toHaveLength(2);
    hook.unmount();
  });

  it('stays on the path that opened after the first one hung', async () => {
    const hook = renderHook(() => useWebsocket(), { wrapper });
    await pass(0);
    expect(path(latest())).toBe('/addons/mui/ws');
    await pass(18000);
    expect(FakeSocket.all).toHaveLength(2);
    expect(path(latest())).toBe('/ws/mui');
    act(() => latest().open());

    // The server restarts: back to the path that worked
    act(() => latest().drop());
    await pass(3000);
    expect(FakeSocket.all).toHaveLength(3);
    expect(path(latest())).toBe('/ws/mui');
    hook.unmount();
  });

  it('tries both paths in turn while each of them hangs', async () => {
    const hook = renderHook(() => useWebsocket(), { wrapper });
    await pass(52000);
    expect(FakeSocket.all.slice(0, 4).map(path)).toEqual(['/addons/mui/ws', '/ws/mui', '/addons/mui/ws', '/ws/mui']);
    hook.unmount();
  });
});
