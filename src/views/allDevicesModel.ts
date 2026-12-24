import { matchScore } from '../components/channelSearch';
import { deviceAddressOf } from '../lib/address';
import type { Channel } from '../types/types';

// The channels a search finds, by type as given. Loose matches (letters in
// order) only when nothing matches better: here nothing is sorted by how
// well it matches, they would only be noise between the others.
// Types with one tile per device keep it whole when a channel matches.
export const searchChannels = (
  channelsByType: [string, Channel[]][],
  query: string,
  fields: (channel: Channel) => string[],
  perDevice: (type: string) => boolean = () => false,
): [string, Channel[]][] => {
  if (!query.trim()) return channelsByType;
  const scores = new Map<number, number>();
  for (const [, channels] of channelsByType) {
    for (const channel of channels) scores.set(channel.id, matchScore(query, fields(channel)));
  }
  const best = Math.max(0, ...scores.values());
  if (best === 0) return [];
  return channelsByType
    .map(([type, channels]): [string, Channel[]] => {
      const found = channels.filter((c) => scores.get(c.id) === best);
      if (!perDevice(type)) return [type, found];
      const devices = new Set(found.map((c) => deviceAddressOf(c.address)));
      return [type, channels.filter((c) => devices.has(deviceAddressOf(c.address)))];
    })
    .filter(([, channels]) => channels.length > 0);
};
