import { describe, expect, it, vi } from 'vitest';
import { createHiddenLayout } from './hidden-layout.js';
import { GridConfigError } from './create-grid.js';

function size(node: HTMLElement, w: number, h: number) {
  Object.defineProperty(node, 'clientWidth', { value: w, configurable: true });
  Object.defineProperty(node, 'clientHeight', { value: h, configurable: true });
}

function setup(w: number, h: number, wrap?: HTMLElement) {
  const el = document.createElement('div');
  (wrap ?? document.createElement('div')).append(el);
  size(el, w, h);
  const frames: (() => void)[] = [];
  let cb: () => void = () => undefined;
  const disconnect = vi.fn();
  return {
    el,
    frames,
    disconnect,
    trigger: () => cb(),
    flush: () => frames.splice(0).forEach((f) => f()),
    options: {
      createResizeObserver: (c: () => void) => {
        cb = c;
        return { observe: () => undefined, disconnect };
      },
      createVisibilityObserver: () => ({
        observe: () => undefined,
        disconnect,
      }),
      schedule: (run: () => void) => void frames.push(run),
    },
  };
}

describe('createHiddenLayout', () => {
  it('defers sizing at 0x0 and sizes exactly once on reveal', () => {
    const s = setup(0, 0);
    const onAutoSize = vi.fn();
    const onLayoutReady = vi.fn();
    const layout = createHiddenLayout(s.el, {
      ...s.options,
      onAutoSize,
      onLayoutReady,
    });
    expect(onAutoSize).not.toHaveBeenCalled();
    expect(layout.isHidden()).toBe(true);
    size(s.el, 400, 200);
    s.trigger();
    s.flush();
    expect(onAutoSize).toHaveBeenCalledTimes(1);
    expect(onLayoutReady).toHaveBeenCalledTimes(1);
    expect(layout.isReady()).toBe(true);
  });

  it('dispatches layoutready once on the element', () => {
    const s = setup(0, 0);
    const listener = vi.fn();
    s.el.addEventListener('layoutready', listener);
    createHiddenLayout(s.el, s.options);
    size(s.el, 100, 100);
    s.trigger();
    s.flush();
    size(s.el, 0, 0);
    s.trigger();
    s.flush();
    size(s.el, 120, 100);
    s.trigger();
    s.flush();
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('does not measure repeatedly while hidden', () => {
    const s = setup(0, 0);
    const layout = createHiddenLayout(s.el, s.options);
    const before = layout.getMeasureCount();
    for (let i = 0; i < 10; i++) {
      s.trigger();
      s.flush();
    }
    expect(layout.getMeasureCount()).toBe(before);
  });

  it('does not auto-size again after hide, resize and reveal', () => {
    const s = setup(300, 200);
    const onAutoSize = vi.fn();
    const onViewportChange = vi.fn();
    createHiddenLayout(s.el, { ...s.options, onAutoSize, onViewportChange });
    expect(onAutoSize).toHaveBeenCalledTimes(1);
    size(s.el, 0, 0);
    s.trigger();
    s.flush();
    size(s.el, 500, 250);
    s.trigger();
    s.flush();
    expect(onAutoSize).toHaveBeenCalledTimes(1);
    expect(onViewportChange).toHaveBeenCalledWith({ width: 500, height: 250 });
  });

  it('does nothing automatically when autoMeasure is off but refreshLayout works', () => {
    const s = setup(0, 0);
    const onAutoSize = vi.fn();
    const layout = createHiddenLayout(s.el, {
      ...s.options,
      autoMeasure: false,
      onAutoSize,
    });
    size(s.el, 300, 100);
    s.trigger();
    s.flush();
    expect(onAutoSize).not.toHaveBeenCalled();
    layout.refreshLayout();
    expect(onAutoSize).toHaveBeenCalledTimes(1);
  });

  it('skips onAutoSize when autoSizeColumns is false but still becomes ready', () => {
    const s = setup(100, 100);
    const onAutoSize = vi.fn();
    const onLayoutReady = vi.fn();
    createHiddenLayout(s.el, {
      ...s.options,
      autoSizeColumns: false,
      onAutoSize,
      onLayoutReady,
    });
    expect(onAutoSize).not.toHaveBeenCalled();
    expect(onLayoutReady).toHaveBeenCalledTimes(1);
  });

  it('re-measures when a nested details ancestor toggles', () => {
    const outer = document.createElement('details');
    const inner = document.createElement('details');
    outer.append(inner);
    const s = setup(0, 0, inner);
    const onLayoutReady = vi.fn();
    createHiddenLayout(s.el, { ...s.options, onLayoutReady });
    size(s.el, 200, 100);
    outer.dispatchEvent(new Event('toggle'));
    inner.dispatchEvent(new Event('toggle'));
    s.flush();
    expect(onLayoutReady).toHaveBeenCalledTimes(1);
  });

  it('coalesces triggers and disposes observers', () => {
    const s = setup(0, 0);
    const layout = createHiddenLayout(s.el, s.options);
    s.trigger();
    s.trigger();
    expect(s.frames).toHaveLength(1);
    layout.dispose();
    layout.dispose();
    expect(s.disconnect).toHaveBeenCalledTimes(2);
    s.flush();
  });

  it('validates the element', () => {
    expect(() => createHiddenLayout(null as never)).toThrow(GridConfigError);
  });
});
