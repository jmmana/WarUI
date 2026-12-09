import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { GridConfigError } from './create-grid.js';
import {
  createScrollFetchDebouncer,
  type FetchSkipped,
} from './scroll-fetch-debounce.js';

let clock = 0;
beforeEach(() => {
  clock = 0;
  vi.useFakeTimers();
});
afterEach(() => vi.useRealTimers());

const make = (extra: Record<string, unknown> = {}) => {
  const requestWindow = vi.fn();
  const skipped: FetchSkipped[] = [];
  const d = createScrollFetchDebouncer<{ id: number }>(
    { requestWindow },
    {
      now: () => clock,
      blockSize: 10,
      onFetchSkipped: (e) => skipped.push(e),
      ...extra,
    },
  );
  return { d, requestWindow, skipped };
};

it('fetches only the first and final window of a fling', () => {
  const { d, requestWindow, skipped } = make();
  d.scrollTo(0, 10);
  for (let i = 1; i <= 60; i++) {
    clock += 8;
    d.scrollTo(i * 1000, i * 1000 + 10);
  }
  expect(requestWindow).toHaveBeenCalledTimes(1);
  expect(d.getPending()).toEqual({ startIndex: 60000, endIndex: 60010 });
  vi.advanceTimersByTime(119);
  expect(requestWindow).toHaveBeenCalledTimes(1);
  vi.advanceTimersByTime(1);
  expect(requestWindow).toHaveBeenCalledTimes(2);
  expect(requestWindow).toHaveBeenLastCalledWith(60000, 60010);
  expect(skipped).toHaveLength(60);
  expect(skipped[0]?.blockRanges).toEqual([
    { startIndex: 1000, endIndex: 1010 },
  ]);
  expect(d.getPending()).toBeUndefined();
});

it('fetches every scroll when debounce is 0', () => {
  const { d, requestWindow } = make({ scrollFetchDebounceMs: 0 });
  d.scrollTo(0, 10);
  for (let i = 1; i <= 30; i++) {
    clock += 8;
    d.scrollTo(i * 1000, i * 1000 + 10);
  }
  expect(requestWindow).toHaveBeenCalledTimes(31);
});

it('does not debounce slow scrolling below the threshold', () => {
  const { d, requestWindow, skipped } = make();
  d.scrollTo(0, 10);
  for (let i = 1; i <= 5; i++) {
    clock += 1000;
    expect(d.scrollTo(i * 10, i * 10 + 10)).toBe('fetched');
  }
  expect(requestWindow).toHaveBeenCalledTimes(6);
  expect(skipped).toHaveLength(0);
});

it('fetches as soon as momentum drops below the threshold', () => {
  const { d, requestWindow } = make();
  d.scrollTo(0, 10);
  clock += 10;
  expect(d.scrollTo(5000, 5010)).toBe('deferred');
  clock += 1000;
  expect(d.scrollTo(5100, 5110)).toBe('fetched');
  expect(requestWindow).toHaveBeenLastCalledWith(5100, 5110);
  expect(d.getPending()).toBeUndefined();
  vi.advanceTimersByTime(500);
  expect(requestWindow).toHaveBeenCalledTimes(2);
});

it('never delays keyboard or programmatic scrolling', () => {
  const { d, requestWindow } = make();
  d.scrollTo(0, 10);
  clock += 10;
  d.scrollTo(5000, 5010);
  expect(d.scrollTo(100, 110, 'keyboard')).toBe('fetched');
  expect(requestWindow).toHaveBeenLastCalledWith(100, 110);
  expect(d.getPending()).toBeUndefined();
  clock += 10;
  expect(d.scrollTo(90000, 90010, 'programmatic')).toBe('fetched');
  vi.advanceTimersByTime(500);
  expect(requestWindow).toHaveBeenCalledTimes(3);
});

it('validates input and cancels on dispose', () => {
  const { d, requestWindow } = make();
  expect(() => d.scrollTo(5, 5)).toThrow(GridConfigError);
  expect(() => make({ scrollFetchDebounceMs: -1 })).toThrow(GridConfigError);
  d.scrollTo(0, 10);
  clock += 10;
  d.scrollTo(5000, 5010);
  d.dispose();
  vi.advanceTimersByTime(500);
  expect(requestWindow).toHaveBeenCalledTimes(1);
  expect(() => d.scrollTo(0, 10)).toThrow(GridConfigError);
});
