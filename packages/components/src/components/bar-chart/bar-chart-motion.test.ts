import { describe, expect, it } from 'vitest';
import {
  Motion,
  countAt,
  createManualClock,
  exitFrames,
} from './bar-chart-motion.js';

const fakeEl = () => {
  const made: {
    frames: Keyframe[];
    options: KeyframeAnimationOptions;
    currentTime: number;
    paused: boolean;
    finished: boolean;
  }[] = [];
  const el = {
    animate(frames: Keyframe[], options: KeyframeAnimationOptions) {
      const a = {
        frames,
        options,
        currentTime: 0,
        paused: false,
        finished: false,
        pause() {
          a.paused = true;
        },
        finish() {
          a.finished = true;
        },
      };
      made.push(a);
      return a as unknown as Animation;
    },
  } as unknown as Element;
  return { el, made };
};

describe('manual clock', () => {
  it('drives animations by tick and flush', () => {
    const clock = createManualClock();
    const motion = new Motion({ clock: () => clock, reduced: () => false });
    const { el, made } = fakeEl();
    motion.play(el, [{ opacity: 0 }, { opacity: 1 }], {
      duration: 400,
      delay: 100,
    });
    expect(made[0]!.paused).toBe(true);
    expect(clock.pending).toBe(1);
    clock.tick(250);
    expect(made[0]!.currentTime).toBe(250);
    clock.flush();
    expect(made[0]!.finished).toBe(true);
    expect(clock.pending).toBe(0);
    expect(clock.time).toBe(500);
  });
  it('tweens in steps and ends at 1', () => {
    const clock = createManualClock();
    const motion = new Motion({ clock: () => clock, reduced: () => false });
    const seen: number[] = [];
    motion.tween(100, (p) => seen.push(p));
    clock.tick(50);
    clock.tick(50);
    expect(seen[0]).toBe(0);
    expect(seen).toContain(0.5);
    expect(seen.at(-1)).toBe(1);
  });
  it('is instant under reduced motion and plays nothing', () => {
    const motion = new Motion({ clock: () => undefined, reduced: () => true });
    const seen: number[] = [];
    motion.tween(300, (p) => seen.push(p));
    expect(seen).toEqual([1]);
    expect(motion.play(fakeEl().el, [], { duration: 10 })).toBeUndefined();
  });
});

describe('helpers', () => {
  it('exit frames per type', () => {
    expect(exitFrames('fade', false)[1]).toEqual({ opacity: 0 });
    expect(exitFrames('shrink', true)[1]).toEqual({ transform: 'scale(0, 1)' });
    expect(exitFrames('shrinkFade', false)[1]).toMatchObject({
      transform: 'scale(1, 0)',
      opacity: 0,
    });
    expect(exitFrames('slide', false, 30)[1]).toMatchObject({
      transform: 'translateX(-30px)',
    });
  });
  it('counts integers as integers', () => {
    expect(countAt(0, 10, 0.5)).toBe(5);
    expect(countAt(0, 2.5, 0.5)).toBe(1.25);
  });
});
