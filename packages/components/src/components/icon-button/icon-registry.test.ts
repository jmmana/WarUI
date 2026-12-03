import { afterEach, expect, test, vi } from 'vitest';
import {
  ICON_NEGATIVE_TTL_MS,
  ICON_RESOLVE_TIMEOUT_MS,
  clearWarIconCache,
  registerWarIconSet,
  resolveWarIcon,
  unregisterWarIconSet,
} from './icon-registry.js';

const svg = (d: string): string => `<svg><path d="${d}"/></svg>`;
const flush = (): Promise<void> => new Promise((r) => setTimeout(r, 0));
const look = (name = 'a') =>
  resolveWarIcon('remote', name, false) as Promise<{
    icon?: { kind: string; markup?: string };
    failed?: boolean;
  }>;

afterEach(() => {
  vi.useRealTimers();
  unregisterWarIconSet('remote');
  clearWarIconCache();
});

test('ICON-A01-F10 a resolver that never settles fails after the timeout', async () => {
  vi.useFakeTimers();
  registerWarIconSet('remote', { resolve: () => new Promise(() => {}) });
  const result = look();
  await vi.advanceTimersByTimeAsync(ICON_RESOLVE_TIMEOUT_MS);
  expect(await result).toEqual({
    icon: undefined,
    pairMissing: false,
    failed: true,
  });
});

test('ICON-A01-F10 a late answer after the timeout is ignored', async () => {
  vi.useFakeTimers();
  let release: (v: string) => void = () => {};
  const resolve = vi.fn(() => new Promise<string>((r) => (release = r)));
  registerWarIconSet('remote', { resolve });
  const result = look();
  await vi.advanceTimersByTimeAsync(ICON_RESOLVE_TIMEOUT_MS);
  release(svg('M1 1'));
  await vi.advanceTimersByTimeAsync(0);
  expect((await result).failed).toBe(true);
  expect((await look()).failed).toBe(true);
  expect(resolve).toHaveBeenCalledTimes(1);
});

test('ICON-A01-F10 missing and failed icons are cached for the negative TTL only', async () => {
  vi.useFakeTimers();
  const resolve = vi.fn((): Promise<string | undefined> =>
    Promise.resolve(undefined),
  );
  registerWarIconSet('remote', { resolve });
  expect((await look()).icon).toBeUndefined();
  expect((await look()).icon).toBeUndefined();
  expect(resolve).toHaveBeenCalledTimes(1);
  await vi.advanceTimersByTimeAsync(ICON_NEGATIVE_TTL_MS + 1);
  await look();
  expect(resolve).toHaveBeenCalledTimes(2);
});

test('ICON-A01-F10 positive results are cached without expiry', async () => {
  vi.useFakeTimers();
  const resolve = vi.fn(() => Promise.resolve(svg('M0 0')));
  registerWarIconSet('remote', { resolve });
  await look();
  await vi.advanceTimersByTimeAsync(ICON_NEGATIVE_TTL_MS * 10);
  expect((await look()).icon?.markup).toBe(svg('M0 0'));
  expect(resolve).toHaveBeenCalledTimes(1);
});

test('ICON-A01-F01 replacing a set while a request is pending never caches the old markup', async () => {
  let release: (v: string) => void = () => {};
  registerWarIconSet('remote', {
    resolve: () => new Promise<string>((r) => (release = r)),
  });
  const old = look();
  await flush();
  registerWarIconSet('remote', { resolve: () => svg('NEW') });
  release(svg('OLD'));
  await old;
  expect((await look()).icon?.markup).toBe(svg('NEW'));
});

test('ICON-A01-F01 clearing the cache or removing the set during a request drops the stale result', async () => {
  let release: (v: string) => void = () => {};
  const resolve = vi.fn(() => new Promise<string>((r) => (release = r)));
  registerWarIconSet('remote', { resolve });
  const first = look();
  await flush();
  clearWarIconCache('remote');
  release(svg('OLD'));
  await first;
  const second = look();
  await flush();
  release(svg('NEXT'));
  expect((await second).icon?.markup).toBe(svg('NEXT'));
  expect(resolve).toHaveBeenCalledTimes(2);
});
