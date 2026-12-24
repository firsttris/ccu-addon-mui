import { type ReactNode, useEffect, useState } from 'react';
import { useNearScreen } from '../hooks/useNearScreen';
import { addIdleJob } from '../lib/idleQueue';

// A tile far down a long page: an empty card of about its height until it
// comes near the screen, or the browser has time for it. With hundreds of
// devices, building all tiles at once blocks a phone for seconds; but they
// are to be there soon, for the browser's own search and screen readers.
export const LazyTile = ({ height, children }: { height: number; children: ReactNode }) => {
  const [ref, near] = useNearScreen<HTMLDivElement>('1200px');
  const [idle, setIdle] = useState(false);
  useEffect(() => (near ? undefined : addIdleJob(() => setIdle(true))), [near]);
  if (near || idle) return children;
  return <div ref={ref} aria-hidden data-lazy-tile className="rounded-2xl border bg-card" style={{ height }} />;
};
