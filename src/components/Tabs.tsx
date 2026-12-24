import { useLayoutEffect, useRef } from 'react';
import { cn } from '../lib/utils';
import { centeredScrollLeft } from './navTabsModel';

// The tabs of a page, a row that scrolls sideways where they don't fit; the
// one chosen comes into view (a link may open the last one on a phone)
export const Tabs = <T extends string>({
  label,
  tabs,
  tab,
  onTab,
}: {
  label: string;
  tabs: { id: T; label: string }[];
  tab: T;
  onTab: (id: T) => void;
}) => {
  const row = useRef<HTMLDivElement>(null);
  // biome-ignore lint/correctness/useExhaustiveDependencies: again when another tab is chosen
  useLayoutEffect(() => {
    const active = row.current?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!row.current || !active) return;
    const left = active.getBoundingClientRect().left - row.current.getBoundingClientRect().left;
    row.current.scrollLeft = centeredScrollLeft(
      { left: left + row.current.scrollLeft, width: active.offsetWidth },
      row.current,
    );
  }, [tab]);
  return (
    <div
      ref={row}
      role="tablist"
      aria-label={label}
      className="flex gap-1 overflow-x-auto overflow-y-hidden shadow-[inset_0_-1px_0_var(--border)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {tabs.map((t) => (
        <button
          key={t.id}
          type="button"
          role="tab"
          aria-selected={tab === t.id}
          onClick={() => onTab(t.id)}
          className={cn(
            'h-10 shrink-0 border-b-2 px-3 text-sm font-medium whitespace-nowrap transition-colors',
            tab === t.id
              ? 'border-primary text-foreground'
              : 'border-transparent text-muted-foreground hover:text-foreground',
          )}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
};
