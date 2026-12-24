import { useDeferredValue, useMemo, useState } from 'react';
import SearchIcon from '~icons/lucide/search';
import { Input } from '../components/ui/input';
import { useChannels, useDevices, useRooms } from '../queries';
import { useFocusId } from '../hooks/useFocusFromHash';
import { usePageTitle } from '../contexts/PageTitleContext';
import { channelTypeName } from '../i18n/channelTypeNames';
import { deviceAddressOf } from '../lib/address';
import { controlOverrides } from '../controls/registry';
import { searchChannels } from './allDevicesModel';
import { Dashboard } from './Dashboard';
import { m } from '../paraglide/messages';

// All devices, also those not assigned to a room or trade
export const AllDevices = () => {
  const { channelsByType, isLoading, error, refetch } = useChannels({ all: true });
  const { data: devices } = useDevices();
  const { data: rooms } = useRooms();
  const [query, setQuery] = useState('');
  const deferred = useDeferredValue(query);
  // The address points at a tile (from the command palette): the search may
  // leave it out, so it ends
  const pointing = useFocusId() !== undefined;
  if (pointing && query) setQuery('');
  const search = pointing ? '' : deferred;
  usePageTitle(m.ALL_DEVICES());
  const found = useMemo(() => {
    const deviceInfo = new Map(devices?.map((d) => [d.address, d]));
    const roomNames = new Map(rooms?.map((r) => [r.id, r.name]));
    return searchChannels(
      channelsByType,
      search,
      (channel) => {
        const device = deviceInfo.get(deviceAddressOf(channel.address));
        return [
          // Its tile may show a name of its own (useTileNames)
          channel.displayName ?? '',
          channel.name,
          device?.name ?? '',
          device?.type ?? '',
          channel.address,
          channelTypeName(channel.type),
          ...(channel.rooms ?? []).map((id) => roomNames.get(id) ?? ''),
        ];
      },
      (type) => controlOverrides[type]?.per === 'device',
    );
  }, [channelsByType, devices, rooms, search]);
  return (
    <Dashboard
      tabs={
        channelsByType.length > 0 && (
          <div className="relative w-full max-w-md">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              className="h-11 pl-9"
              placeholder={m.PICKER_SEARCH()}
              aria-label={m.PICKER_SEARCH()}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        )
      }
      channelsByType={found}
      isLoading={isLoading}
      // With devices loaded before, an empty page is the search's doing
      error={channelsByType.length > 0 ? null : error}
      onRetry={() => refetch()}
      empty={search.trim() ? m.NO_RESULTS() : undefined}
    />
  );
};
