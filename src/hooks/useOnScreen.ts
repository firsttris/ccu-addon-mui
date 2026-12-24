import { type RefObject, useEffect, useState } from 'react';

// Endless effects stop off the screen: a long page has dozens of them, which
// keep a phone or wall tablet busy although nobody sees them.

const MARGIN = '100px';

// One observer for all elements of the page
const watched = new Map<Element, (onScreen: boolean) => void>();
let observer: IntersectionObserver | undefined;

const watch = (element: Element, tell: (onScreen: boolean) => void) => {
  if (typeof IntersectionObserver === 'undefined') return;
  observer ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) watched.get(entry.target)?.(entry.isIntersecting);
    },
    { rootMargin: MARGIN },
  );
  watched.set(element, tell);
  observer.observe(element);
  return () => {
    watched.delete(element);
    observer?.unobserve(element);
  };
};

// Marks the element data-offscreen while it is: the fx-* effects of
// styles.css inside it pause. Without rendering anything again.
export const usePauseOffscreen = (ref: RefObject<Element | null>) => {
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    return watch(element, (onScreen) => element.toggleAttribute('data-offscreen', !onScreen));
  }, [ref]);
};

// Whether the element is on the screen or close to it, for animations run
// by script
export const useOnScreen = (ref: RefObject<Element | null>) => {
  const [onScreen, setOnScreen] = useState(true);
  useEffect(() => (ref.current ? watch(ref.current, setOnScreen) : undefined), [ref]);
  return onScreen;
};
