import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, render, screen, waitFor } from '@testing-library/react';
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router';
import { useFocusFromHash } from './useFocusFromHash';

const Page = () => {
  useFocusFromHash(true);
  return <div data-focus="tile-7">Lampe</div>;
};

// Which scrolling came, in order
let scrolled: string[] = [];

beforeEach(() => {
  scrolled = [];
  Element.prototype.scrollIntoView = () => {
    scrolled.push('tile');
  };
  vi.stubGlobal('scrollTo', () => scrolled.push('top'));
});
afterEach(() => {
  Reflect.deleteProperty(Element.prototype, 'scrollIntoView');
  vi.unstubAllGlobals();
});

// As on the CCU, where the app lies below /addons/mui
const open = async (url: string) => {
  const root = createRootRoute({ component: Outlet });
  const history = createMemoryHistory({ initialEntries: [url] });
  const router = createRouter({
    routeTree: root.addChildren([createRoute({ getParentRoute: () => root, path: '/devices', component: Page })]),
    history,
    basepath: '/addons/mui',
  });
  render(<RouterProvider router={router as never} />);
  await waitFor(() => expect(screen.getByText('Lampe').hasAttribute('data-palette-focus')).toBe(true));
  await waitFor(() => expect(router.state.resolvedLocation?.hash).toBe(''));
  // What the router does once the page is rendered
  await act(() => new Promise((resolve) => setTimeout(resolve, 50)));
  return history;
};

it('stays at the tile when it drops the hash', async () => {
  await open('/addons/mui/devices#tile-7');
  expect(scrolled.at(-1)).toBe('tile');
});

it('keeps the rest of the address when it drops the hash', async () => {
  const history = await open('/addons/mui/devices?theme=dark#tile-7');
  expect(history.location.href).toBe('/addons/mui/devices?theme=dark');
});
