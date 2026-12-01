import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { PaletteMotion, type PaletteState } from './motion.js';

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});

function setup() {
  const element = document.createElement('div');
  document.body.append(element);
  const states: PaletteState[] = [];
  const motion = new PaletteMotion(element, (state) => states.push(state));
  motion.animation = 'fade';
  motion.animationDuration = 100;
  return { element, motion, states };
}

const state = (element: HTMLElement) => element.getAttribute('data-state');
const end = (element: HTMLElement) =>
  element.dispatchEvent(new Event('animationend'));

test('data-state cycles through opening, open, closing and closed', async () => {
  const { element, motion, states } = setup();
  expect(state(element)).toBe('closed');
  const entered = motion.enter();
  expect(state(element)).toBe('opening');
  end(element);
  await expect(entered).resolves.toBe(true);
  expect(state(element)).toBe('open');
  const exited = motion.exit();
  expect(state(element)).toBe('closing');
  end(element);
  await expect(exited).resolves.toBe(true);
  expect(state(element)).toBe('closed');
  expect(states).toEqual(['opening', 'open', 'closing', 'closed']);
});

test('falls back to a timeout when no animation event fires', async () => {
  const { element, motion } = setup();
  const entered = motion.enter();
  vi.advanceTimersByTime(149);
  expect(state(element)).toBe('opening');
  vi.advanceTimersByTime(1);
  await expect(entered).resolves.toBe(true);
  expect(state(element)).toBe('open');
});

test('ignores animation events bubbling from descendants', () => {
  const { element, motion } = setup();
  const child = document.createElement('span');
  element.append(child);
  void motion.enter();
  child.dispatchEvent(new Event('animationend', { bubbles: true }));
  expect(state(element)).toBe('opening');
});

test('reduced motion completes immediately with a 0ms duration', async () => {
  const { element, motion, states } = setup();
  motion.forceReducedMotion = true;
  const entered = motion.enter();
  expect(state(element)).toBe('open');
  expect(element.style.getPropertyValue('--war-palette-duration')).toBe('0ms');
  await expect(entered).resolves.toBe(true);
  expect(states).toEqual(['opening', 'open']);
});

test('reversing mid-animation supersedes the first transition', async () => {
  const { element, motion } = setup();
  const entering = motion.enter();
  const exiting = motion.exit();
  await expect(entering).resolves.toBe(false);
  expect(state(element)).toBe('closing');
  end(element);
  await expect(exiting).resolves.toBe(true);
  expect(state(element)).toBe('closed');
});

test('custom classes apply only while the transition runs', async () => {
  const { element, motion } = setup();
  motion.animation = 'none';
  motion.enterClass = 'a b';
  const entered = motion.enter();
  expect(element.classList.contains('a')).toBe(true);
  expect(element.classList.contains('b')).toBe(true);
  end(element);
  await entered;
  expect(element.classList.contains('a')).toBe(false);
});

test('animation none settles synchronously', () => {
  const { element, motion } = setup();
  motion.animation = 'none';
  void motion.enter();
  expect(state(element)).toBe('open');
});