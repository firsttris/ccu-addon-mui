import { describe, expect, it } from 'vitest';
import type { Channel } from '../types/types';
import { searchChannels } from './allDevicesModel';

const channel = (id: number, name: string) => ({ id, name }) as Channel;
const groups: [string, Channel[]][] = [
  ['SWITCH', [channel(1, 'Küche Licht'), channel(2, 'Bad Licht')]],
  ['BLIND', [channel(3, 'Küche Rollladen')]],
  ['KEY', [channel(4, 'Lange Ideen Chaos Taster')]],
];
const ids = (query: string) =>
  searchChannels(groups, query, (c) => [c.name]).map(([type, list]) => [type, list.map((c) => c.id)]);

describe('searchChannels', () => {
  it('returns the very same groups without a search', () => {
    expect(searchChannels(groups, '  ', (c) => [c.name])).toBe(groups);
  });

  it('keeps the types in order and drops empty ones', () => {
    expect(ids('kuche')).toEqual([
      ['SWITCH', [1]],
      ['BLIND', [3]],
    ]);
    expect(ids('licht bad')).toEqual([['SWITCH', [2]]]);
  });

  it('shows loose matches only when nothing matches better', () => {
    expect(ids('licht')).toEqual([['SWITCH', [1, 2]]]);
    expect(ids('kulicht')).toEqual([['SWITCH', [1]]]);
    expect(ids('garage')).toEqual([]);
  });
});
