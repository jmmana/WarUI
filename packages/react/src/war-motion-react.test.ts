// @vitest-environment happy-dom
import { act, createElement, StrictMode, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, expect, test } from 'vitest';
import {
  fakeMotion,
  type FakeMotion,
} from '../../core/src/__fixtures__/fake-motion.js';
import { useReducedMotion } from './use-reduced-motion.js';
import { WarAnimatedBeam } from './war-animated-beam.js';
import { WarAnimatedNumber } from './war-animated-number.js';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let motion: FakeMotion;
beforeEach(() => {
  motion = fakeMotion();
});
afterEach(() => {
  motion.restore();
  document.body.replaceChildren();
});

function mount(node: ReactNode) {
  const container = document.body.appendChild(document.createElement('div'));
  const root = createRoot(container);
  const render = (next: ReactNode) =>
    act(() => root.render(createElement(StrictMode, null, next)));
  render(node);
  return { container, render, unmount: () => act(() => root.unmount()) };
}

const texts = (container: HTMLElement) => {
  const spans = container.querySelectorAll('span > span');
  return { shown: spans[0]?.textContent, spoken: spans[3]?.textContent };
};

test('useReducedMotion follows the system setting live', () => {
  const Probe = () => createElement('b', null, String(useReducedMotion()));
  const { container, unmount } = mount(createElement(Probe));
  expect(container.textContent).toBe('false');
  act(() => motion.setReduced(true));
  expect(container.textContent).toBe('true');
  unmount();
  expect(motion.listeners()).toBe(0);
});

test('WarAnimatedNumber counts and speaks only the final value', () => {
  const number = (value: number) =>
    createElement(WarAnimatedNumber, {
      value,
      from: 0,
      locale: 'es',
      duration: 100,
      easing: 'linear',
    });
  const { container, render, unmount } = mount(number(20000));
  expect(texts(container)).toEqual({ shown: '0', spoken: '20.000' });
  act(() => motion.frames(0, 50));
  expect(texts(container)).toEqual({ shown: '10.000', spoken: '20.000' });
  act(() => motion.frames(100));
  expect(texts(container).shown).toBe('20.000');
  render(number(30000));
  act(() => motion.frames(200, 250));
  expect(texts(container).shown).toBe('25.000');
  unmount();
  expect(motion.pending()).toBe(0);
});

test('WarAnimatedNumber is instant under reduced motion', () => {
  motion.setReduced(true);
  const { container } = mount(
    createElement(WarAnimatedNumber, { value: 42, from: 0 }),
  );
  expect(texts(container)).toEqual({ shown: '42', spoken: '42' });
  expect(motion.pending()).toBe(0);
});

test('WarAnimatedBeam runs, pauses and is not mounted under reduced motion', () => {
  const beam = (playing: boolean) =>
    createElement(
      'svg',
      null,
      createElement(WarAnimatedBeam, {
        d: 'M0 0L100 0',
        from: { x: 0, y: 0 },
        to: { x: 100, y: 0 },
        duration: 100,
        easing: 'linear',
        playing,
      }),
    );
  const { container, render, unmount } = mount(beam(true));
  const head = () =>
    container.querySelector('linearGradient')?.getAttribute('x2');
  act(() => motion.frames(0, 50));
  expect(head()).toBe('66.0');
  render(beam(false));
  expect(motion.pending()).toBe(0);
  act(() => motion.setReduced(true));
  expect(container.querySelector('g')).toBeNull();
  unmount();
  expect(motion.pending()).toBe(0);
  expect(motion.listeners()).toBe(0);
});
