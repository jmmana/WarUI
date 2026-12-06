import { describe, expect, it, vi } from 'vitest';
import { createFillLayout, type LayoutObserver } from './fill-layout.js';
import { GridConfigError } from './create-grid.js';

function size(node: HTMLElement, props: Record<string, number>) {
  for (const [name, value] of Object.entries(props))
    Object.defineProperty(node, name, { value, configurable: true });
}

function setup(width: number, height: number, parentHeight = height) {
  const parent = document.createElement('div');
  const el = document.createElement('div');
  parent.append(el);
  size(el, { clientWidth: width, clientHeight: height, offsetHeight: height });
  size(parent, { clientHeight: parentHeight });
  let cb: () => void = () => undefined;
  const frames: (() => void)[] = [];
  const disconnect = vi.fn();
  const createObserver = (callback: () => void): LayoutObserver => {
    cb = callback;
    return { observe: () => undefined, disconnect };
  };
  return {
    parent,
    el,
    trigger: () => cb(),
    frames,
    disconnect,
    options: {
      createObserver,
      schedule: (run: () => void) => void frames.push(run),
    },
    flush() {
      frames.splice(0).forEach((run) => run());
    },
  };
}

describe('createFillLayout', () => {
  it('measures the parent content box and fills with 100% size', () => {
    const s = setup(500, 300);
    const layout = createFillLayout(s.el, s.options);
    expect(layout.getViewport()).toEqual({ width: 500, height: 300 });
    expect(s.el.style.height).toBe('100%');
    expect(s.el.style.width).toBe('100%');
  });

  it('can leave styles to the caller', () => {
    const s = setup(500, 300);
    createFillLayout(s.el, { ...s.options, applyStyles: false });
    expect(s.el.style.height).toBe('');
  });

  it('updates after a resize without a manual call and coalesces to one measure per frame', () => {
    const s = setup(500, 300);
    const onViewportChange = vi.fn();
    const layout = createFillLayout(s.el, { ...s.options, onViewportChange });
    const before = layout.getMeasureCount();
    size(s.el, { clientHeight: 200, offsetHeight: 200 });
    for (let i = 0; i < 5; i++) s.trigger();
    expect(s.frames).toHaveLength(1);
    s.flush();
    expect(layout.getMeasureCount() - before).toBe(1);
    expect(layout.getViewport().height).toBe(200);
    expect(onViewportChange).toHaveBeenLastCalledWith({
      width: 500,
      height: 200,
    });
  });

  it('warns once for a zero-height parent with a remediation and recovers', () => {
    const s = setup(500, 0, 300);
    const onLayoutWarning = vi.fn();
    const onLayoutRecovered = vi.fn();
    const listener = vi.fn();
    s.el.addEventListener('layoutwarning', listener);
    const layout = createFillLayout(s.el, {
      ...s.options,
      onLayoutWarning,
      onLayoutRecovered,
    });
    layout.refreshLayout();
    expect(onLayoutWarning).toHaveBeenCalledTimes(1);
    const event = onLayoutWarning.mock.calls[0]?.[0] as {
      code: string;
      remediation: string;
    };
    expect(event.code).toBe('zero-height');
    expect(event.remediation).toContain('min-height: 0');
    expect(listener).toHaveBeenCalledTimes(1);
    expect(layout.getActiveWarnings()).toEqual(['zero-height']);
    size(s.el, { clientHeight: 100, offsetHeight: 100 });
    layout.refreshLayout();
    expect(onLayoutRecovered).toHaveBeenCalledWith('zero-height');
    expect(layout.getActiveWarnings()).toEqual([]);
    size(s.el, { clientHeight: 0, offsetHeight: 0 });
    layout.refreshLayout();
    expect(onLayoutWarning).toHaveBeenCalledTimes(2);
  });

  it('warns when the grid overflows its parent (flex without min-height: 0)', () => {
    const s = setup(500, 400, 200);
    const onLayoutWarning = vi.fn();
    createFillLayout(s.el, { ...s.options, onLayoutWarning });
    expect(onLayoutWarning).toHaveBeenCalledWith(
      expect.objectContaining({ code: 'overflow' }),
    );
  });

  it('refreshLayout is idempotent', () => {
    const s = setup(500, 300);
    const onViewportChange = vi.fn();
    const layout = createFillLayout(s.el, { ...s.options, onViewportChange });
    const calls = onViewportChange.mock.calls.length;
    expect(layout.refreshLayout()).toEqual(layout.refreshLayout());
    expect(onViewportChange.mock.calls.length).toBe(calls);
  });

  it('recovers from a collapse to zero and later expansion', () => {
    const s = setup(500, 300);
    const layout = createFillLayout(s.el, s.options);
    size(s.el, { clientHeight: 0, offsetHeight: 0 });
    expect(layout.refreshLayout().height).toBe(0);
    size(s.el, { clientHeight: 250, offsetHeight: 250 });
    expect(layout.refreshLayout().height).toBe(250);
    expect(layout.getActiveWarnings()).toEqual([]);
  });

  it('does not measure in fixed layout and validates the mode', () => {
    const s = setup(500, 0);
    const layout = createFillLayout(s.el, { ...s.options, layout: 'fixed' });
    expect(layout.getMeasureCount()).toBe(0);
    expect(layout.getActiveWarnings()).toEqual([]);
    layout.setLayout('fill');
    expect(layout.getMeasureCount()).toBe(1);
    expect(() => layout.setLayout('nope' as never)).toThrow(GridConfigError);
  });

  it('stops observing after dispose', () => {
    const s = setup(500, 300);
    const layout = createFillLayout(s.el, s.options);
    layout.dispose();
    layout.dispose();
    expect(s.disconnect).toHaveBeenCalledTimes(1);
    s.trigger();
    expect(s.frames).toHaveLength(0);
  });
});
