import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { addIdleJob } from './idleQueue';

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('requestIdleCallback', undefined);
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it('does the jobs in order, a few at a time', () => {
  const done: number[] = [];
  for (let i = 0; i < 8; i++) addIdleJob(() => done.push(i));
  expect(done).toEqual([]);
  vi.advanceTimersToNextTimer();
  expect(done).toEqual([0, 1, 2, 3, 4, 5]);
  vi.runAllTimers();
  expect(done).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
});

it('leaves out a job taken back', () => {
  const job = vi.fn();
  addIdleJob(job)();
  vi.runAllTimers();
  expect(job).not.toHaveBeenCalled();
});
