import { describe, expect, it } from 'vitest';
import { periods } from './chart';
import type { Diagram } from '../../types/protocol';
import { boundsOf, csvFileName, MINUTE, quietFor, renderSeries, shifted } from './diagramModel';

const now = 10 * periods.day;

describe('ranges', () => {
  it('ends now while live, earlier when moved back', () => {
    expect(boundsOf({ period: 'day', end: null }, now)).toEqual({
      from: now - periods.day,
      to: now,
      live: true,
      width: periods.day,
    });
    const earlier = shifted({ period: 'day', end: null }, -1, now);
    expect(earlier).toEqual({ period: 'day', end: now - periods.day });
    expect(boundsOf(earlier, now).live).toBe(false);
  });

  it('is live again when moved up to now', () => {
    expect(shifted({ period: 'week', end: now - periods.week }, 1, now)).toEqual({ period: 'week', end: null });
  });

  it('moves a zoomed span by its own width', () => {
    const zoom = { period: 'day' as const, from: now - 5000, to: now - 3000, zoomed: true as const };
    expect(shifted(zoom, -1, now)).toEqual({ ...zoom, from: now - 7000, to: now - 5000 });
  });
});

describe('csvFileName', () => {
  it('keeps letters and digits', () => {
    expect(csvFileName('Wohnzimmer Klima / 2026')).toBe('Wohnzimmer_Klima_2026.csv');
  });
});

describe('quiet series (#315)', () => {
  const now = Date.UTC(2026, 10, 30, 12, 0);

  it('says nothing for a series that reported recently', () => {
    expect(quietFor(undefined, now)).toBeNull();
    expect(quietFor(now - 3 * MINUTE, now)).toBeNull();
    expect(quietFor(now - 14 * MINUTE, now)).toBeNull();
  });

  it('says how long a quiet series got no value, in minutes, hours or days', () => {
    expect(quietFor(now - 20 * MINUTE, now)).toEqual({ unit: 'minutes', value: 20 });
    expect(quietFor(now - 6 * 60 * MINUTE, now)).toEqual({ unit: 'hours', value: 6 });
    expect(quietFor(now - 3 * 24 * 60 * MINUTE, now)).toEqual({ unit: 'days', value: 3 });
  });

  it('takes the time of the latest value from the server, not from a compared span', () => {
    const diagram = {
      id: 'd',
      name: 'Winterzelte',
      series: [{ address: 'A:1', datapoint: 'ACTUAL_TEMPERATURE', label: 'rechts' }],
    } as unknown as Diagram;
    const at = now - 6 * 60 * MINUTE;
    const data = [{ address: 'A:1', datapoint: 'ACTUAL_TEMPERATURE', points: [[at, 8, 8, 8]], last: [at, 8] }];
    const [series] = renderSeries({
      diagram,
      names: new Map(),
      data: data as never,
      before: undefined,
      from: now - 24 * 60 * MINUTE,
      to: now,
    });
    expect(series.lastAt).toBe(at);
    expect(quietFor(series.lastAt, now)).toEqual({ unit: 'hours', value: 6 });
  });
});
