import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router';
import { BottomNav } from '../components/BottomNav';
import { rememberRoom } from '../lib/startPage';

const request = vi.fn(async ({ type }: { type: string }) =>
  type === 'getRooms' ? { rooms: [{ id: 1, name: 'Wohnzimmer' }] } : { channels: [] },
);
vi.mock('../hooks/useWebsocket', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../hooks/useWebsocket')>()),
  useWebSocketActions: () => ({ request, subscribe: () => () => undefined }),
}));
vi.mock('../queries', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../queries')>()),
  useChannels: () => ({ channelsByType: [], isLoading: false, error: null, refetch: vi.fn() }),
}));
vi.mock('./Dashboard', () => ({ Dashboard: () => <p>tiles</p> }));
vi.mock('../components/NavTabs', () => ({ NavTabs: () => null }));

const { Room } = await import('./Room');

// The app opened on a page that doesn't load the rooms
const openDevices = () => {
  const root = createRootRoute({
    component: () => (
      <>
        <BottomNav onMenu={() => undefined} />
        <Outlet />
      </>
    ),
  });
  const page = (path: string, component: () => React.ReactNode) =>
    createRoute({ getParentRoute: () => root, path, component });
  const router = createRouter({
    routeTree: root.addChildren([
      page('/devices', () => <p>devices</p>),
      page('/rooms', () => <p>all rooms</p>),
      page('/room/$roomId', Room),
    ]),
    history: createMemoryHistory({ initialEntries: ['/devices'] }),
  });
  render(
    <QueryClientProvider client={new QueryClient()}>
      <RouterProvider router={router as never} />
    </QueryClientProvider>,
  );
  return router;
};

describe('Room', () => {
  beforeEach(() => localStorage.clear());

  it('opens the room shown last from the bar at the bottom', async () => {
    rememberRoom('1');
    const router = openDevices();
    fireEvent.click(await screen.findByRole('link', { name: /^(Räume|Rooms)$/ }));
    expect(await screen.findByText('tiles')).toBeTruthy();
    expect(router.state.location.pathname).toBe('/room/1');
  });

  it('shows all rooms when the room shown last was deleted meanwhile', async () => {
    rememberRoom('99');
    const router = openDevices();
    fireEvent.click(await screen.findByRole('link', { name: /^(Räume|Rooms)$/ }));
    await waitFor(() => expect(router.state.location.pathname).toBe('/rooms'));
  });
});
