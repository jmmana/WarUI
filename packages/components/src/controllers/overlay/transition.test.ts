import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  resolveTransition,
  transitionKeyframes,
  TransitionController,
  type TransitionOptions,
} from './transition.js';

class FakeAnimation {
  onfinish: (() => void) | null = null;
  cancel = vi.fn();
  reverse = vi.fn();
  finish(): void {
    this.onfinish?.();
  }
}

function setup(options: TransitionOptions, reduced = false) {
  const animations: FakeAnimation[] = [];
  const keyframes: Keyframe[][] = [];
  const events: string[] = [];
  const target = {
    animate: vi.fn((frames: Keyframe[]) => {
      keyframes.push(frames);
      const animation = new FakeAnimation();
      animations.push(animation);
      return animation as unknown as Animation;
    }),
  };
  const controller = new TransitionController({
    target: () => target as unknown as HTMLElement,
    mount: () => events.push('mount'),
    unmount: () => events.push('unmount'),
    mode: () => 'sheet',
    prefersReducedMotion: () => reduced,
    options: () => ({
      ...options,
      afterOpen: () => events.push('afterOpen'),
      afterClose: () => events.push('afterClose'),
    }),
  });
  return { controller, animations, keyframes, events, target };
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('resolveTransition', () => {
  it('keeps the requested transition without reduced motion', () => {
    expect(
      resolveTransition({ transition: 'scale', transitionDuration: 160 }, false),
    ).toEqual({ kind: 'scale', duration: 160 });
  });

  it('turns slide and scale into a fade of at most 1ms under reduced motion', () => {
    expect(
      resolveTransition({ transition: 'slide', transitionDuration: 300 }, true),
    ).toEqual({ kind: 'fade', duration: 1 });
    expect(
      resolveTransition({ transition: 'scale', transitionDuration: 160 }, true),
    ).toEqual({ kind: 'fade', duration: 1 });
  });

  it('ignores reduced motion when respectReducedMotion is false', () => {
    expect(
      resolveTransition(
        { transition: 'slide', respectReducedMotion: false },
        true,
      ).kind,
    ).toBe('slide');
  });

  it('treats duration 0 like none', () => {
    expect(
      resolveTransition({ transition: 'fade', transitionDuration: 0 }, false),
    ).toEqual({ kind: 'none', duration: 0 });
  });
});

describe('TransitionController', () => {
  it('opens and closes synchronously with transition none', () => {
    const { controller, events, target } = setup({ transition: 'none' });
    controller.open();
    expect(events).toEqual(['mount', 'afterOpen']);
    controller.close();
    expect(events).toEqual(['mount', 'afterOpen', 'unmount', 'afterClose']);
    expect(controller.state).toBe('closed');
    expect(target.animate).not.toHaveBeenCalled();
  });

  it('mounts at the start of the open animation, before afterOpen', () => {
    const { controller, animations, events } = setup({ transition: 'fade' });
    controller.open();
    expect(events).toEqual(['mount']);
    expect(controller.state).toBe('opening');
    animations[0]?.finish();
    expect(events).toEqual(['mount', 'afterOpen']);
    expect(controller.state).toBe('open');
  });

  it('fires afterClose only after the exit animation ends and the node is removed', () => {
    const { controller, animations, events } = setup({ transition: 'scale' });
    controller.open();
    animations[0]?.finish();
    controller.close();
    expect(events).toEqual(['mount', 'afterOpen']);
    expect(controller.state).toBe('closing');
    animations[1]?.finish();
    expect(events.slice(2)).toEqual(['unmount', 'afterClose']);
    expect(controller.state).toBe('closed');
  });

  it('reverses the exit when reopened and does not mount twice', () => {
    const { controller, animations, events, target } = setup({
      transition: 'fade',
    });
    controller.open();
    animations[0]?.finish();
    controller.close();
    controller.open();
    expect(animations[1]?.reverse).toHaveBeenCalledTimes(1);
    expect(target.animate).toHaveBeenCalledTimes(2);
    expect(controller.state).toBe('opening');
    animations[1]?.finish();
    expect(events.filter((event) => event === 'mount')).toHaveLength(1);
    expect(events).not.toContain('unmount');
    expect(events).not.toContain('afterClose');
    expect(events.filter((event) => event === 'afterOpen')).toHaveLength(2);
  });

  it('reaches the end state through the timeout fallback', () => {
    const { controller, events } = setup({
      transition: 'fade',
      transitionDuration: 160,
    });
    controller.open();
    controller.close();
    vi.advanceTimersByTime(160 + 50);
    expect(controller.state).toBe('closed');
    expect(events).toEqual(['mount', 'unmount', 'afterClose']);
  });

  it('runs no transform animation under reduced motion', () => {
    const { controller, keyframes } = setup({ transition: 'slide' }, true);
    controller.open();
    expect(keyframes[0]?.length).toBeGreaterThan(0);
    expect(keyframes[0]?.every((frame) => !('transform' in frame))).toBe(true);
  });
});

describe('transitionKeyframes', () => {
  it('slides sheets vertically and drawers horizontally', () => {
    expect(transitionKeyframes('slide', 'enter', 'sheet')[0]?.transform).toBe(
      'translateY(100%)',
    );
    expect(transitionKeyframes('slide', 'enter', 'drawer')[0]?.transform).toBe(
      'translateX(100%)',
    );
  });

  it('reverses the frames for exit', () => {
    const enter = transitionKeyframes('fade', 'enter', 'modal');
    expect(transitionKeyframes('fade', 'exit', 'modal')).toEqual([
      ...enter,
    ].reverse());
  });
});