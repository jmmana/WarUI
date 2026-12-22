import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { createTickSubscription } from './shared-ticker.js';

let visibility: DocumentVisibilityState = 'visible';
const setVisibility = (state: DocumentVisibilityState) => {
  visibility = state;
  document.dispatchEvent(new Event('visibilitychange'));
};

beforeEach(() => {
  vi.useFakeTimers({ now: Date.parse('2026-05-04T10:00:00.400Z') });
  Object.defineProperty(document, 'visibilityState', {
    configurable: true,
    get: () => visibility,
  });
});

afterEach(() => {
  visibility = 'visible';
  vi.useRealTimers();
});

const subscriber = (unit: number, offset = 0) => ({
  unit,
  getOffset: () => offset,
  handleTick: vi.fn(),
});

it('shares one timer aligned to the finest unit', () => {
  const seconds = subscriber(1000);
  const minutes = subscriber(60_000);
  const stopSeconds = createTickSubscription(document, seconds);
  const stopMinutes = createTickSubscription(document, minutes);
  expect(vi.getTimerCount()).toBe(1);
  vi.advanceTimersByTime(599);
  expect(seconds.handleTick).not.toHaveBeenCalled();
  vi.advanceTimersByTime(1);
  expect(seconds.handleTick).toHaveBeenCalledTimes(1);
  vi.advanceTimersByTime(59_000);
  expect(seconds.handleTick).toHaveBeenCalledTimes(60);
  expect(minutes.handleTick).toHaveBeenCalledTimes(1);
  stopSeconds();
  stopMinutes();
  expect(vi.getTimerCount()).toBe(0);
});

it('aligns to the shifted boundary of an offset clock', () => {
  const shifted = subscriber(1000, 250);
  const stop = createTickSubscription(document, shifted);
  vi.advanceTimersByTime(350);
  expect(shifted.handleTick).toHaveBeenCalledTimes(1);
  stop();
});

it('stops while the page is hidden and catches up when shown', () => {
  const seconds = subscriber(1000);
  const stop = createTickSubscription(document, seconds);
  setVisibility('hidden');
  expect(vi.getTimerCount()).toBe(0);
  vi.advanceTimersByTime(5000);
  expect(seconds.handleTick).not.toHaveBeenCalled();
  setVisibility('visible');
  expect(seconds.handleTick).toHaveBeenCalledTimes(1);
  expect(vi.getTimerCount()).toBe(1);
  stop();
});

it('catches up at once when the page is shown or focused', () => {
  const minutes = subscriber(60_000);
  const stop = createTickSubscription(document, minutes);
  for (const [index, name] of ['focus', 'pageshow'].entries()) {
    vi.setSystemTime(Date.now() + 3_600_000);
    window.dispatchEvent(new Event(name));
    expect(minutes.handleTick).toHaveBeenCalledTimes(index + 1);
  }
  window.dispatchEvent(new Event('focus'));
  expect(minutes.handleTick).toHaveBeenCalledTimes(2);
  stop();
  vi.setSystemTime(Date.now() + 3_600_000);
  window.dispatchEvent(new Event('focus'));
  expect(minutes.handleTick).toHaveBeenCalledTimes(2);
});

it('notices a new device time within 10 s and is quiet otherwise', () => {
  const minutes = subscriber(60_000);
  const stop = createTickSubscription(document, minutes);
  vi.advanceTimersByTime(30_000);
  expect(minutes.handleTick).not.toHaveBeenCalled();
  vi.setSystemTime(Date.now() - 7_200_000);
  vi.advanceTimersByTime(10_000);
  expect(minutes.handleTick).toHaveBeenCalledTimes(1);
  stop();
});
