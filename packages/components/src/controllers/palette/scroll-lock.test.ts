import { afterEach, expect, test } from 'vitest';
import { acquireScrollLock } from './scroll-lock.js';

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.style.removeProperty('overflow');
});

function scroller(): HTMLElement {
  const element = document.createElement('div');
  document.body.append(element);
  Object.defineProperty(element, 'offsetWidth', {
    configurable: true,
    value: 315,
  });
  Object.defineProperty(element, 'clientWidth', {
    configurable: true,
    value: 300,
  });
  return element;
}

test('locks a custom target, compensates the scrollbar gutter and restores on release', () => {
  const target = scroller();
  target.style.setProperty('overflow', 'auto');
  const release = acquireScrollLock(document, { scrollLockTarget: target });
  expect(target.style.getPropertyValue('overflow')).toBe('hidden');
  expect(target.style.getPropertyValue('padding-right')).toBe('15px');
  release();
  expect(target.style.getPropertyValue('overflow')).toBe('auto');
  expect(target.style.getPropertyValue('padding-right')).toBe('');
});

test('does not pad the target when gutter compensation is off', () => {
  const target = scroller();
  const release = acquireScrollLock(document, {
    scrollLockTarget: target,
    compensateGutter: false,
  });
  expect(target.style.getPropertyValue('overflow')).toBe('hidden');
  expect(target.style.getPropertyValue('padding-right')).toBe('');
  release();
});

test('overlapping locks are reference-counted and release is idempotent', () => {
  const target = scroller();
  const first = acquireScrollLock(document, { scrollLockTarget: target });
  const second = acquireScrollLock(document, { scrollLockTarget: target });
  first();
  first();
  expect(target.style.getPropertyValue('overflow')).toBe('hidden');
  second();
  expect(target.style.getPropertyValue('overflow')).toBe('');
});

test('keeps a pre-existing overflow:hidden on the root after the final release', () => {
  const style = document.documentElement.style;
  style.setProperty('overflow', 'hidden');
  const first = acquireScrollLock(document, { compensateGutter: false });
  const second = acquireScrollLock(document, { compensateGutter: false });
  first();
  expect(style.getPropertyValue('overflow')).toBe('hidden');
  second();
  expect(style.getPropertyValue('overflow')).toBe('hidden');
});