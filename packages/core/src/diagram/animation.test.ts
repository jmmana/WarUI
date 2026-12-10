import { describe, expect, test, vi } from 'vitest';
import {
  DiagramAnimationController,
  DiagramFrameBudget,
  ManualAnimationClock,
  cubicBezier,
  resolveAnimation,
  resolveEasing,
  runDiagramSequence,
  steps,
} from './animation.js';

function setup(config = {}) {
  const clock = new ManualAnimationClock();
  return { clock, ctl: new DiagramAnimationController(clock, config) };
}

describe('easing', () => {
  test('presets hit their end points and linear is identity', () => {
    const lin = resolveEasing('linear').fn;
    expect(lin(0.25)).toBeCloseTo(0.25, 3);
    expect(resolveEasing('ease-in-out').fn(1)).toBe(1);
    expect(cubicBezier(0.42, 0, 1, 1)(0.5)).toBeLessThan(0.5);
  });
  test('unknown easing falls back once with a warning', () => {
    const warn = vi.fn();
    expect(resolveEasing('nope-1', warn).name).toBe('standard');
    resolveEasing('nope-1', warn);
    expect(warn).toHaveBeenCalledTimes(1);
  });
  test('steps jumps', () => {
    expect(steps(4)(0.3)).toBe(0.25);
    expect(steps(4)(1)).toBe(1);
  });
  test('category overrides are isolated and bad durations fall back', () => {
    const cfg = { duration: 300, categories: { hover: { duration: 80 } } };
    expect(resolveAnimation(cfg, 'hover').duration).toBe(80);
    expect(resolveAnimation(cfg, 'layout').duration).toBe(300);
    expect(resolveAnimation({ duration: -5 }, 'layout').duration).toBe(300);
    expect(resolveAnimation({ duration: 0 }).enabled).toBe(false);
    expect(resolveAnimation({}, 'layout', true).enabled).toBe(false);
    expect(resolveAnimation({ respectReducedMotion: false }, 'layout', true).enabled).toBe(true);
  });
});

describe('controller', () => {
  test('tweens over the duration and completes', async () => {
    const { clock, ctl } = setup({ duration: 100, easing: 'linear' });
    const frames: number[] = [];
    const p = ctl.tween({ key: 'a', from: { x: 0 }, to: { x: 10 }, onFrame: (v) => frames.push(v.x!) });
    clock.advance(50);
    expect(frames.at(-1)).toBeCloseTo(5, 3);
    clock.advance(50);
    expect((await p).outcome).toBe('completed');
    expect(frames.at(-1)).toBe(10);
  });
  test('disabled animation applies the end state with no intermediate frames', async () => {
    const { ctl } = setup({ enabled: false });
    const frames: number[] = [];
    const r = await ctl.tween({ key: 'a', from: { x: 0 }, to: { x: 10 }, onFrame: (v) => frames.push(v.x!) });
    expect(frames).toEqual([10]);
    expect(r.outcome).toBe('skipped');
  });
  test('disabling mid-flight snaps and config-change fires once', async () => {
    const { clock, ctl } = setup({ duration: 100 });
    const events: unknown[] = [];
    ctl.on((e) => e.type === 'config-change' && events.push(e));
    const last: number[] = [];
    const p = ctl.tween({ key: 'a', from: { x: 0 }, to: { x: 10 }, onFrame: (v) => last.push(v.x!) });
    clock.advance(10);
    ctl.setEnabled(false);
    ctl.setEnabled(false);
    expect((await p).outcome).toBe('snapped');
    expect(last.at(-1)).toBe(10);
    expect(events).toEqual([{ type: 'config-change', previous: true, next: false }]);
    expect(ctl.isEnabled()).toBe(false);
  });
  test('retargeting continues from the current value', async () => {
    const { clock, ctl } = setup({ duration: 100, easing: 'linear' });
    let x = 0;
    const first = ctl.tween({ key: 'n', from: { x: 0 }, to: { x: 100 }, onFrame: (v) => (x = v.x!) });
    clock.advance(50);
    const second = ctl.tween({ key: 'n', from: { x: 0 }, to: { x: 0 }, onFrame: (v) => (x = v.x!) });
    expect((await first).outcome).toBe('interrupted');
    clock.advance(50);
    expect(x).toBeCloseTo(25, 3);
    clock.advance(50);
    await second;
    expect(x).toBe(0);
  });
  test('reduced motion disables and sequences run in order', async () => {
    const { clock, ctl } = setup({ duration: 10 });
    ctl.setReducedMotion(true);
    expect(ctl.isEnabled()).toBe(false);
    ctl.setReducedMotion(false);
    const order: string[] = [];
    const done = runDiagramSequence(ctl, clock, [
      { run: (c) => c.tween({ key: 'a', from: { v: 0 }, to: { v: 1 }, onFrame: () => undefined }).then(() => order.push('a')) },
      { at: 20, run: (c) => c.tween({ key: 'b', from: { v: 0 }, to: { v: 1 }, onFrame: () => undefined }).then(() => order.push('b')) },
    ]);
    for (let i = 0; i < 10; i += 1) clock.advance(10);
    await done;
    expect(order).toEqual(['a', 'b']);
  });
});

describe('frame budget', () => {
  test('degrades on slow frames and recovers', () => {
    const b = new DiagramFrameBudget(24, 3);
    [40, 40, 40].forEach((f) => b.push(f));
    expect(b.degraded).toBe(true);
    [5, 5, 5, 5, 5, 5, 5].forEach((f) => b.push(f));
    expect(b.degraded).toBe(false);
  });
});
