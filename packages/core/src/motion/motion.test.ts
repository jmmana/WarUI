// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  animate,
  animateBeam,
  animateNumber,
  createNumberFormatter,
  onReducedMotionChange,
  resolveMotionDuration,
  resolveMotionEasing,
} from '../motion.js';
import { fakeMotion, type FakeMotion } from '../__fixtures__/fake-motion.js';

let motion: FakeMotion;
beforeEach(() => {
  motion = fakeMotion();
});
afterEach(() => {
  motion.restore();
  document.documentElement.removeAttribute('style');
});

describe('animate', () => {
  const run = (extra = {}) => {
    const values: number[] = [];
    const handle = animate({
      from: 0,
      to: 100,
      duration: 100,
      easing: 'linear',
      onUpdate: (value) => values.push(value),
      ...extra,
    });
    return { values, handle };
  };

  it('tweens to the end value and resolves true', async () => {
    const { values, handle } = run();
    motion.frames(0, 50, 100);
    await expect(handle.finished).resolves.toBe(true);
    expect(values).toEqual([0, 50, 100]);
    expect(motion.pending()).toBe(0);
    expect(motion.listeners()).toBe(0);
  });

  it('resolves false on cancel and on abort, leaving nothing running', async () => {
    const first = run();
    first.handle.cancel();
    const controller = new AbortController();
    const second = run({ signal: controller.signal });
    controller.abort();
    const third = run({ signal: controller.signal });
    await expect(first.handle.finished).resolves.toBe(false);
    await expect(second.handle.finished).resolves.toBe(false);
    await expect(third.handle.finished).resolves.toBe(false);
    expect([...second.values, ...third.values]).toEqual([]);
    expect(motion.pending()).toBe(0);
    expect(motion.listeners()).toBe(0);
  });

  it('jumps to the end under reduced motion', async () => {
    motion.setReduced(true);
    const { values, handle } = run({ delay: 500, repeat: true });
    await expect(handle.finished).resolves.toBe(true);
    expect(values).toEqual([100]);
  });

  it('finishes when the setting turns on mid-run', async () => {
    const { values, handle } = run();
    motion.frames(0, 25);
    motion.setReduced(true);
    await expect(handle.finished).resolves.toBe(true);
    expect(values).toEqual([0, 25, 100]);
  });

  it('waits for the delay, pauses, resumes and changes speed', () => {
    const { values, handle } = run({ delay: 20 });
    motion.frames(0, 10, 30);
    handle.pause();
    expect(motion.pending()).toBe(0);
    handle.play();
    handle.speed = 2;
    motion.frames(500, 520);
    expect(values).toEqual([10, 10, 50]);
  });

  it('repeats until cancelled and rejects when the callback throws', async () => {
    const { values, handle } = run({ repeat: true });
    motion.frames(0, 150);
    expect(values).toEqual([0, 50]);
    handle.cancel();
    const failing = animate({
      from: 0,
      to: 1,
      duration: 100,
      onUpdate: () => {
        throw new Error('boom');
      },
    });
    motion.frames(0);
    await expect(failing.finished).rejects.toThrow('boom');
    expect(motion.pending()).toBe(0);
  });
});

describe('motion tokens and signal', () => {
  it('reads durations and easings from the CSS tokens', () => {
    const style = document.documentElement.style;
    expect(resolveMotionDuration('fast')).toBe(120);
    style.setProperty('--war-duration-fast', '0.5s');
    style.setProperty('--war-easing-standard', 'linear');
    expect(resolveMotionDuration('fast')).toBe(500);
    expect(resolveMotionEasing()(0.25)).toBeCloseTo(0.25);
    expect(resolveMotionEasing('enter')(0.5)).toBeGreaterThan(0.5);
  });

  it('follows live changes of the system setting', () => {
    const seen: boolean[] = [];
    const stop = onReducedMotionChange((reduced) => seen.push(reduced));
    motion.setReduced(true);
    motion.setReduced(false);
    stop();
    expect(seen).toEqual([true, false]);
    expect(motion.listeners()).toBe(0);
  });
});

describe('numbers and beam', () => {
  it('formats per locale with steady decimals', () => {
    expect(createNumberFormatter([0, 1234.5], { locale: 'en' })(2)).toBe('2.0');
    expect(createNumberFormatter([0, 12345.5], { locale: 'es' })(12345.5)).toBe(
      '12.345,5',
    );
    const texts: string[] = [];
    animateNumber({
      from: 0,
      to: 10,
      duration: 100,
      easing: 'linear',
      onUpdate: (text) => texts.push(text),
    });
    motion.frames(0, 33, 100);
    expect(texts).toEqual(['0', '3', '10']);
  });

  it('moves the gradient past the path', async () => {
    const gradient = document.createElement('linearGradient');
    const beam = animateBeam(gradient, {
      from: { x: 0, y: 0 },
      to: { x: 100, y: 0 },
      duration: 100,
    });
    expect(gradient.getAttribute('x2')).toBe('0.0');
    motion.frames(0, 100);
    await expect(beam.finished).resolves.toBe(true);
    expect(gradient.getAttribute('x1')).toBe('100.0');
    expect(gradient.getAttribute('x2')).toBe('132.0');
  });
});
