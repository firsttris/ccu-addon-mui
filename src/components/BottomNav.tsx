import type { ReactNode } from 'react';
import { Link, useMatchRoute } from '@tanstack/react-router';
import HomeIcon from '~icons/lucide/house';
import ListIcon from '~icons/lucide/list';
import MenuIcon from '~icons/lucide/menu';
import StarIcon from '~icons/lucide/star';
import { usePageArrangeValue } from '../contexts/PageTitleContext';
import { useRooms } from '../queries';
import { getLastRoom } from '../lib/startPage';
import { cn } from '../lib/utils';
import { m } from '../paraglide/messages';

const itemClass =
  'press flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-medium [&_svg]:size-5';

const Item = ({ active, icon, children }: { active: boolean; icon: ReactNode; children: ReactNode }) => (
  <>
    <span className={cn('flex h-7 w-14 items-center justify-center rounded-full', active && 'bg-primary/10')}>
      {icon}
    </span>
    <span className="max-w-full truncate">{children}</span>
  </>
);

// On phones the ways used most, within reach of the thumb; its height is
// --bottom-bar in styles.css, for whatever else sticks to the bottom.
// Wider screens have the menu in the header instead.
export const BottomNav = ({ onMenu }: { onMenu: () => void }) => {
  const matchRoute = useMatchRoute();
  const arranging = usePageArrangeValue()?.editing;
  const inRoom = !!matchRoute({ to: '/room/$roomId' });
  // Only from the cache: a room deleted meanwhile isn't offered
  const { data: known } = useRooms({ enabled: false });
  const last = getLastRoom();
  const room = !known || known.some((r) => String(r.id) === last) ? last : undefined;
  const rooms = inRoom || !!matchRoute({ to: '/rooms' });
  const favorites = !!matchRoute({ to: '/favorites' }) || !!matchRoute({ to: '/favorite/$favoriteId' });
  const devices = !!matchRoute({ to: '/devices' });
  // Leaving while tiles are arranged would lose what was moved
  if (arranging) return null;
  const link = (active: boolean) => ({
    className: cn(itemClass, active ? 'text-foreground' : 'text-muted-foreground'),
    'aria-current': active ? ('page' as const) : undefined,
  });
  return (
    <nav
      aria-label={m.NAVIGATION()}
      data-bottom-bar
      className="fixed inset-x-0 bottom-0 z-40 grid h-16 grid-cols-4 border-t bg-background/90 px-2 backdrop-blur-md sm:hidden"
    >
      {/* The room shown last; from there, all rooms */}
      {room && !inRoom ? (
        <Link to="/room/$roomId" params={{ roomId: room }} {...link(rooms)}>
          <Item active={rooms} icon={<HomeIcon />}>
            {m.ROOMS()}
          </Item>
        </Link>
      ) : (
        <Link to="/rooms" {...link(rooms)}>
          <Item active={rooms} icon={<HomeIcon />}>
            {m.ROOMS()}
          </Item>
        </Link>
      )}
      <Link to="/favorites" {...link(favorites)}>
        <Item active={favorites} icon={<StarIcon />}>
          {m.FAVORITES()}
        </Item>
      </Link>
      <Link to="/devices" {...link(devices)}>
        <Item active={devices} icon={<ListIcon />}>
          {m.ALL_DEVICES()}
        </Item>
      </Link>
      <button type="button" onClick={onMenu} className={cn(itemClass, 'text-muted-foreground')}>
        <Item active={false} icon={<MenuIcon />}>
          {m.MENU()}
        </Item>
      </button>
    </nav>
  );
};
