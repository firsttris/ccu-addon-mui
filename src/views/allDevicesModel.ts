import { matchScore } from '../components/channelSearch';
import type { Channel } from '../types/types';

// The channels a search finds, by type as given. Loose matches (letters in
// order) only when nothing matches better: here nothing is sorted by how
// well it matches, they would only be noise between the others.
export const searchChannels = (
  channelsByType: [string, Channel[]][],
  query: string,
  fields: (channel: Channel) => string[],
): [string, Channel[]][] => {
  if (!query.trim()) return channelsByType;
  const scores = new Map<number, number>();
  for (const [, channels] of channelsByType) {
    for (const channel of channels) scores.set(channel.id, matchScore(query, fields(channel)));
  }
  const best = Math.max(0, ...scores.values());
  if (best === 0) return [];
  return channelsByType
    .map(([type, channels]): [string, Channel[]] => [type, channels.filter((c) => scores.get(c.id) === best)])
    .filter(([, channels]) => channels.length > 0);
};
