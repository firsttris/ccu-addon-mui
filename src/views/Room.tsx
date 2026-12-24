import { useEffect } from 'react';
import { Navigate, useParams } from '@tanstack/react-router';
import { useChannels, useRooms } from '../queries';
import { usePageTitle } from '../contexts/PageTitleContext';
import { Dashboard } from './Dashboard';
import { NavTabs } from '../components/NavTabs';
import { m } from '../paraglide/messages';
import { rememberRoom } from '../lib/startPage';

export const Room = () => {
  const { roomId } = useParams({ from: '/room/$roomId' });
  const { data: rooms = [] } = useRooms();
  const { channelsByType, isLoading, error, refetch } = useChannels({ roomId });
  const room = rooms.find((r) => String(r.id) === roomId);
  usePageTitle(room?.name ?? m.ROOMS());

  // The start page opens the room shown last
  useEffect(() => rememberRoom(roomId), [roomId]);

  // Deleted meanwhile, as remembered by the bar at the bottom or a bookmark
  if (rooms.length > 0 && !room) {
    return <Navigate to="/rooms" replace />;
  }
  return (
    <Dashboard
      tabs={<NavTabs label={m.ROOMS()} items={rooms} activeId={roomId} to="/room/$roomId" />}
      layoutId={Number(roomId)}
      channelsByType={channelsByType}
      isLoading={isLoading}
      error={error}
      onRetry={() => refetch()}
    />
  );
};
