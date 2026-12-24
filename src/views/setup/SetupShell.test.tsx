import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { act, render, screen, waitFor } from '@testing-library/react';
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router';
import { SetupShell } from './SetupShell';

vi.mock('../../hooks/useWebsocket', () => ({
  useWebSocketContext: () => ({
    userLevel: 'admin',
    elevated: true,
    authRequired: true,
    capabilities: { users: true, system: true, sysvars: true, programs: true, history: true },
  }),
}));
vi.mock('../../queries', () => ({ useInbox: () => ({ data: [] }) }));

// jsdom has no layout: every link is 100 px wide, side by side in a row
// as wide as the screen
const LINK = 100;
let screenWidth = 390;
let observers: { callback: () => void; targets: Set<Element> }[] = [];

const links = () => [...document.querySelectorAll('nav a')];
const row = () => document.querySelector('nav') as HTMLElement;
// The left edge of the active link, seen from the row's left edge
const activeLeft = () => links().findIndex((a) => a.getAttribute('aria-current') === 'page') * LINK - row().scrollLeft;
const expectActiveVisible = () => {
  expect(activeLeft()).toBeGreaterThanOrEqual(0);
  expect(activeLeft() + LINK).toBeLessThanOrEqual(screenWidth);
};

beforeEach(() => {
  screenWidth = 390;
  observers = [];
  vi.stubGlobal('scrollTo', () => {});
  vi.stubGlobal(
    'ResizeObserver',
    vi.fn(function (this: object, callback: () => void) {
      const observer = { callback, targets: new Set<Element>() };
      observers.push(observer);
      return { observe: (el: Element) => observer.targets.add(el), disconnect: () => observer.targets.clear() };
    }),
  );
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(LINK);
  vi.spyOn(Element.prototype, 'clientWidth', 'get').mockImplementation(() => screenWidth);
  vi.spyOn(Element.prototype, 'scrollWidth', 'get').mockImplementation(() => links().length * LINK);
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    const index = links().indexOf(this);
    return { left: index < 0 ? 0 : index * LINK - row().scrollLeft } as DOMRect;
  });
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const open = async (path: string) => {
  const root = createRootRoute({ component: () => <Outlet /> });
  const setup = createRoute({
    getParentRoute: () => root,
    path: '/setup',
    component: () => (
      <SetupShell>
        <Outlet />
      </SetupShell>
    ),
  });
  const page = (name: string) =>
    createRoute({ getParentRoute: () => setup, path: name, component: () => <p>{name}</p> });
  const router = createRouter({
    routeTree: root.addChildren([
      setup.addChildren([page('/groups'), page('/links'), page('/users'), page('/system')]),
    ]),
    history: createMemoryHistory({ initialEntries: [path] }),
  });
  render(<RouterProvider router={router as never} />);
  await screen.findByRole('navigation');
  return router;
};

test('shows the active link after switching between setup pages', async () => {
  const router = await open('/setup/system');
  expectActiveVisible();
  await router.navigate({ to: '/setup/groups' });
  await waitFor(() => expect(screen.getByText('/groups')).toBeInTheDocument());
  expectActiveVisible();
  await router.navigate({ to: '/setup/system' });
  await waitFor(() => expect(screen.getByText('/system')).toBeInTheDocument());
  expectActiveVisible();
});

test('keeps the active link in view when the phone is turned upright', async () => {
  screenWidth = 844;
  await open('/setup/users');
  expectActiveVisible();
  // Only the row gets narrower; the groups of links keep their width
  screenWidth = 390;
  for (const { callback, targets } of observers) if (targets.has(row())) act(callback);
  expectActiveVisible();
});
