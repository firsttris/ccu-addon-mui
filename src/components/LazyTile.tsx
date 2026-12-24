import { type ReactNode, useEffect, useState } from 'react';
import { useNearScreen } from '../hooks/useNearScreen';
import { addIdleJob } from '../lib/idleQueue';

// A tile far down a long page: an empty card of about its height until it
// comes near the screen, or the browser has time for it. With hundreds of
// devices, building all tiles at once blocks a phone for seconds; but they
// are to be there soon, for the browser's own search and screen readers.
// An eager one is built at once. Once built it stays, also when it is no
// longer eager.
export const LazyTile = ({ height, eager, children }: { height: number; eager: boolean; children: ReactNode }) => {
  const [ref, near] = useNearScreen<HTMLDivElement>('1200px');
  const [built, setBuilt] = useState(eager);
  if (!built && (eager || near)) setBuilt(true);
  useEffect(() => (built ? undefined : addIdleJob(() => setBuilt(true))), [built]);
  if (built) return children;
  return <div ref={ref} aria-hidden data-lazy-tile className="rounded-2xl border bg-card" style={{ height }} />;
};
