import { useRouter, useRouterState } from '@tanstack/react-router';
import { useEffect, useRef } from 'react';
import { focusIdFromHash } from './focusModel';

const LIGHT_MS = 2500;

// The id the URL's hash points at, undefined without one. Of the location the
// page shows: while the router still loads a new one (another room of the
// same view), the old room's tiles are on the page
export const useFocusId = () => focusIdFromHash(useRouterState({ select: (s) => s.resolvedLocation?.hash ?? '' }));

// Scrolls to the element the URL's hash points at (data-focus, see
// focusModel.ts) and lights it up for a moment. `ready` says the page has
// its data, so the element can exist; the hash is dropped afterwards so a
// reload or the back button does not do it again. Returns whether the hash
// points at something.
export const useFocusFromHash = (ready: boolean) => {
  const router = useRouter();
  const id = useFocusId();
  const done = useRef<string | undefined>(undefined);
  // Kept outside the effect: dropping the hash below runs it again
  const lit = useRef<{ holder: HTMLElement; timer: number; settling: AbortController } | undefined>(undefined);
  const unlight = () => {
    if (!lit.current) return;
    window.clearTimeout(lit.current.timer);
    lit.current.settling.abort();
    lit.current.holder.removeAttribute('data-palette-focus');
    lit.current = undefined;
  };
  // biome-ignore lint/correctness/useExhaustiveDependencies: only when the page goes
  useEffect(() => unlight, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: unlight only uses a ref
  useEffect(() => {
    // The hash is gone (dropped below or left by hand): the same target may
    // come again, from the palette or a link
    if (!id) {
      done.current = undefined;
      return;
    }
    if (!ready || done.current === id) return;
    const holder = document.querySelector<HTMLElement>(`[data-focus~="${id}"]`);
    if (!holder) return;
    done.current = id;
    const show = () => {
      // A wrapper without a box of its own (display: contents) scrolls by its child
      const box = getComputedStyle(holder).display === 'contents' ? holder.firstElementChild : holder;
      box?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    };
    show();
    unlight();
    // Tiles above that load on the way move the target: once there, look
    // again, unless someone scrolls or taps meanwhile
    const settling = new AbortController();
    const { signal } = settling;
    window.addEventListener('scrollend', show, { once: true, signal });
    for (const event of ['wheel', 'pointerdown', 'keydown']) {
      window.addEventListener(event, () => settling.abort(), { signal, passive: true });
    }
    holder.setAttribute('data-palette-focus', '');
    // Without resetScroll: false the router scrolls back to the top
    void router.navigate({ to: router.state.location.pathname, search: true, replace: true, resetScroll: false });
    lit.current = { holder, timer: window.setTimeout(unlight, LIGHT_MS), settling };
  }, [id, ready, router]);
  return id !== undefined;
};
