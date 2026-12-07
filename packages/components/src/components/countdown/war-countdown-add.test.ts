import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { WarCountdown } from './war-countdown.js';

const T0 = Date.UTC(2026, 0, 5, 12, 0, 0);
beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(T0);
});
afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});
async function add(props: Record<string, unknown>): Promise<WarCountdown> {
  const el = new WarCountdown();
  Object.assign(el, props);
  document.body.append(el);
  await el.updateComplete;
  return el;
}

test('add(10s) one second after start lengthens the remaining time', async () => {
  const el = await add({ duration: '60s', autostart: true });
  vi.advanceTimersByTime(1000);
  expect(el.getRemaining()).toBe(59_000);
  expect(el.add(10_000)).toBe(true);
  expect(el.getRemaining()).toBe(69_000);
});

test('adding time keeps working repeatedly and while paused', async () => {
  const el = await add({ duration: '60s', autostart: true });
  vi.advanceTimersByTime(2000);
  el.add(30_000);
  el.add(30_000);
  expect(el.getRemaining()).toBe(118_000);
  el.pause();
  vi.advanceTimersByTime(10_000);
  el.add(5_000);
  expect(el.getRemaining()).toBe(123_000);
  el.resume();
  vi.advanceTimersByTime(3000);
  expect(el.getRemaining()).toBe(120_000);
});

test('removing time shortens the countdown and can finish it', async () => {
  const el = await add({ duration: '60s', autostart: true });
  vi.advanceTimersByTime(1000);
  el.add(-20_000);
  expect(el.getRemaining()).toBe(39_000);
  el.add(-60_000);
  await el.updateComplete;
  expect(el.state).toBe('finished');
});

test('a stopwatch still never goes below zero', async () => {
  const el = await add({ countDirection: 'up', autostart: true });
  vi.advanceTimersByTime(5000);
  el.add(-60_000);
  expect(el.getRemaining()).toBe(0);
  el.add(30_000);
  expect(el.getRemaining()).toBeGreaterThanOrEqual(0);
});

test('adding to a target countdown moves the deadline', async () => {
  const el = await add({ target: T0 + 100_000 });
  vi.advanceTimersByTime(1000);
  el.add(10_000);
  expect(el.getRemaining()).toBe(109_000);
});
