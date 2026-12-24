import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render as renderPlain, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderWithTheme } from '../test/render';
import { ThemeProvider } from '../contexts/ThemeContext';
import { ToastProvider } from '../contexts/ToastContext';
import { CCU_CAPABILITIES } from '../hooks/capabilities';

vi.mock('../hooks/useWebsocket', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../hooks/useWebsocket')>()),
  useWebSocketActions: () => ({ request: vi.fn(async () => ({})) }),
  useWebSocketContext: () => ({ userLevel: 'admin', elevated: false, capabilities: CCU_CAPABILITIES }),
}));

// Needs the router, which these tests do without
const focus = vi.hoisted(() => ({ pointing: false }));
vi.mock('../hooks/useFocusFromHash', () => ({ useFocusFromHash: () => focus.pointing }));

const { Dashboard } = await import('./Dashboard');

const render = (ui: React.ReactElement) =>
  renderWithTheme(
    <QueryClientProvider client={new QueryClient()}>
      <ToastProvider>{ui}</ToastProvider>
    </QueryClientProvider>,
  );

describe('Dashboard', () => {
  it('shows a failed load with a retry, not "no devices"', () => {
    const retry = vi.fn();
    render(<Dashboard channelsByType={[]} error={new Error('getChannels timed out')} onRetry={retry} />);
    expect(screen.getByRole('alert').textContent).toContain('getChannels timed out');
    expect(screen.queryByText(/noch keine Geräte|No devices here yet/)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /Erneut versuchen|Try again/ }));
    expect(retry).toHaveBeenCalledOnce();
  });

  it('says so when a place has no devices', () => {
    render(<Dashboard channelsByType={[]} />);
    expect(screen.getByText(/noch keine Geräte|No devices here yet/)).toBeTruthy();
  });
});

describe('a long page', () => {
  // An observer the test triggers itself
  const near: (() => void)[] = [];
  const observe = () =>
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(private seen: (entries: { isIntersecting: boolean }[]) => void) {}
        // Only the tiles still to be built: the built ones are watched for
        // their effects (useOnScreen)
        observe(element: Element) {
          if (element.hasAttribute('data-lazy-tile')) near.push(() => this.seen([{ isIntersecting: true }]));
        }
        unobserve() {}
        disconnect() {}
      },
    );
  // The browser never idle, unless the test says so
  const idle: (() => void)[] = [];
  beforeEach(() => vi.stubGlobal('requestIdleCallback', (run: () => void) => idle.push(run)));
  afterEach(() => {
    near.length = 0;
    focus.pointing = false;
    vi.unstubAllGlobals();
  });
  const channels = (count: number) =>
    Array.from(
      { length: count },
      (_, i) =>
        ({ id: i + 1, name: `Gerät ${i + 1}`, address: `ABC:${i + 1}`, type: 'UNKNOWN', datapoints: {} }) as never,
    );
  const cards = (container: HTMLElement) => container.querySelectorAll('[data-lazy-tile]').length;

  it('builds the tiles far down only when they come near the screen', () => {
    observe();
    const { container } = render(<Dashboard channelsByType={[['UNKNOWN', channels(45)]]} />);
    expect(cards(container)).toBe(5);
    act(() => near[0]());
    expect(cards(container)).toBe(4);
    act(() => idle.shift()?.());
    expect(cards(container)).toBe(0);
  });

  it('builds all of a room, and all when the address points at a tile', () => {
    observe();
    expect(cards(render(<Dashboard channelsByType={[['UNKNOWN', channels(40)]]} />).container)).toBe(0);
    focus.pointing = true;
    expect(cards(render(<Dashboard channelsByType={[['UNKNOWN', channels(45)]]} />).container)).toBe(0);
  });

  it('keeps the tiles built once the address no longer points at one', () => {
    observe();
    focus.pointing = true;
    const client = new QueryClient();
    const groups = [['UNKNOWN', channels(45)]] as [string, never[]][];
    const page = () => (
      <ThemeProvider>
        <QueryClientProvider client={client}>
          <ToastProvider>
            <Dashboard channelsByType={groups} />
          </ToastProvider>
        </QueryClientProvider>
      </ThemeProvider>
    );
    const { container, rerender } = renderPlain(page());
    const target = () => container.querySelector('[data-focus~="tile-45"]')?.firstElementChild;
    const before = target();
    // useFocusFromHash drops the hash as soon as it scrolls there
    focus.pointing = false;
    rerender(page());
    expect(cards(container)).toBe(0);
    expect(target()).toBe(before);
  });
});
