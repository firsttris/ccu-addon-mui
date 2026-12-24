import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router';
import { renderWithTheme } from '../test/render';
import { ToastProvider } from '../contexts/ToastContext';
import { CCU_CAPABILITIES } from '../hooks/capabilities';

const server = vi.hoisted(() => ({ failing: false, channels: [] as unknown[] }));
const actions = vi.hoisted(() => ({
  request: async ({ type }: { type: string }) => {
    if (type !== 'getChannels') return {};
    if (server.failing) throw new Error('getChannels timed out');
    return { channels: server.channels };
  },
  subscribe: () => undefined,
  recent: { time: () => 0, channelsSince: (channels: unknown[]) => channels },
}));
vi.mock('../hooks/useWebsocket', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../hooks/useWebsocket')>()),
  useWebSocketActions: () => actions,
  useWebSocketContext: () => ({ userLevel: 'admin', elevated: false, capabilities: CCU_CAPABILITIES }),
}));

const { AllDevices } = await import('./AllDevices');

const channel = (id: number, name: string, displayName?: string) => ({
  id,
  name,
  displayName,
  address: `ABC${id}:1`,
  type: 'SOMETHING_NEW',
  datapoints: { LEVEL: 1 },
});

const open = async () => {
  const root = createRootRoute({ component: Outlet });
  const devices = createRoute({ getParentRoute: () => root, path: '/devices', component: AllDevices });
  const router = createRouter({
    routeTree: root.addChildren([devices]),
    history: createMemoryHistory({ initialEntries: ['/devices'] }),
  });
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const { container } = renderWithTheme(
    <QueryClientProvider client={client}>
      <ToastProvider>
        <RouterProvider router={router as never} />
      </ToastProvider>
    </QueryClientProvider>,
  );
  const box = await screen.findByRole<HTMLInputElement>('searchbox');
  const tile = (id: number) => container.querySelector(`[data-focus~="tile-${id}"]`);
  return { router, client, box, tile };
};

describe('AllDevices', () => {
  beforeEach(() => {
    server.failing = false;
    server.channels = [channel(1, 'Küche Licht', 'Stehlampe'), channel(2, 'Bad Licht')];
    Element.prototype.scrollIntoView = vi.fn();
  });

  it('finds a tile by the name of its own it shows, and by the name in the CCU', async () => {
    const { box, tile } = await open();
    fireEvent.change(box, { target: { value: 'stehlampe' } });
    await waitFor(() => expect(tile(2)).toBeNull());
    expect(tile(1)).not.toBeNull();
    fireEvent.change(box, { target: { value: 'küche' } });
    await waitFor(() => expect(tile(1)).not.toBeNull());
    expect(tile(2)).toBeNull();
  });

  it('shows the tile the address points at, though the search left it out', async () => {
    const { router, box, tile } = await open();
    fireEvent.change(box, { target: { value: 'bad' } });
    await waitFor(() => expect(tile(1)).toBeNull());
    // As the command palette does for a channel without a room
    void router.navigate({ to: '/devices', hash: 'tile-1' } as never);
    await waitFor(() => expect(tile(1)?.hasAttribute('data-palette-focus')).toBe(true));
    await waitFor(() => expect(router.state.location.hash).toBe(''));
    expect(box.value).toBe('');
    expect(tile(2)).not.toBeNull();
  });

  it('says nothing was found, not that loading failed, when a later reload fails', async () => {
    const { client, box } = await open();
    server.failing = true;
    await act(() => client.refetchQueries({ queryKey: ['channels'] }));
    fireEvent.change(box, { target: { value: 'garage' } });
    expect(await screen.findByText(/^(Nichts gefunden\.|Nothing found\.)$/)).toBeTruthy();
    expect(screen.queryByRole('alert')).toBeNull();
  });
});
