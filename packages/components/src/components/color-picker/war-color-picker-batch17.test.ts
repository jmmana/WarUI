import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-color-picker.js';
import './war-color-picker-pointer.js';
import './war-color-picker-render.js';
import './war-color-picker-perf.js';
import './war-color-picker-popover.js';
import {
  resources,
  panels,
  registerColorSpace,
  defineColorSpace,
  registeredColorSpaces,
  registerPreloader,
  preloads,
} from './war-color-picker-perf.js';
import type { WarColorPicker } from './war-color-picker.js';

async function mount(props: Record<string, unknown> = {}) {
  const el = document.createElement(
    'war-color-picker',
  ) as unknown as WarColorPicker;
  Object.assign(
    el,
    {
      displayMode: 'inline',
      panels: ['area', 'hue'],
      defaultValue: 'hsl(210, 70%, 50%)',
    },
    props,
  );
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const slider = (el: WarColorPicker, panel = 'area') =>
  el.shadowRoot!.querySelector<HTMLElement>(
    `[data-panel="${panel}"] [role="slider"]`,
  )!;
function rect(node: HTMLElement, w = 200, h = 100) {
  vi.spyOn(node, 'getBoundingClientRect').mockReturnValue({
    x: 0,
    y: 0,
    left: 0,
    top: 0,
    width: w,
    height: h,
    right: w,
    bottom: h,
    toJSON: () => ({}),
  });
}
function ptr(target: EventTarget, type: string, x: number, y: number) {
  target.dispatchEvent(
    new PointerEvent(type, {
      pointerId: 1,
      clientX: x,
      clientY: y,
      bubbles: true,
      composed: true,
      cancelable: true,
    }),
  );
}
const setColor = (el: WarColorPicker, c: object) =>
  (el as unknown as { setColor(c: object): void }).setColor(c);
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('WarColorPicker area A12 lifecycle and performance', () => {
  it('F04 coalesces pointer moves into one update per frame and applies the last position', async () => {
    const frames: FrameRequestCallback[] = [];
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) =>
      frames.push(cb),
    );
    const el = await mount({ updateScheduling: 'raf' });
    const a = slider(el);
    rect(a);
    const inputs = vi.fn();
    el.addEventListener('valueInput', inputs);
    ptr(a, 'pointerdown', 20, 50);
    const base = inputs.mock.calls.length;
    for (let x = 30; x <= 100; x += 10) ptr(document, 'pointermove', x, 50);
    expect(inputs.mock.calls.length).toBe(base);
    expect(frames).toHaveLength(1);
    frames[0]!(0);
    expect(inputs.mock.calls.length).toBe(base + 1);
    expect(el.pointerStats).toEqual({ events: 8, frames: 1 });
    ptr(document, 'pointermove', 150, 50);
    ptr(document, 'pointerup', 180, 50);
    expect((el as unknown as { color: { s: number } }).color.s).toBeCloseTo(90);
  });
  it('F04 applies every move immediately in sync mode', async () => {
    const el = await mount({ updateScheduling: 'sync' });
    const a = slider(el);
    rect(a);
    const inputs = vi.fn();
    el.addEventListener('valueInput', inputs);
    ptr(a, 'pointerdown', 20, 50);
    ptr(document, 'pointermove', 40, 50);
    ptr(document, 'pointermove', 60, 50);
    expect(inputs).toHaveBeenCalledTimes(3);
    ptr(document, 'pointerup', 60, 50);
  });
  it('F05 separates input and change, debounces and flushes on close and blur', async () => {
    vi.useFakeTimers();
    const el = await mount({
      changeCommitOn: 'both',
      changeDebounceMs: 150,
    });
    const changes: string[] = [];
    el.onChange = (d) => changes.push(d.value);
    setColor(el, { h: 10, s: 50, v: 50, a: 1 });
    expect(changes).toHaveLength(1);
    const input = new CustomEvent('valueInput', { bubbles: true });
    el.dispatchEvent(input);
    expect(el.hasPendingChange).toBe(true);
    expect(changes).toHaveLength(1);
    (el as unknown as { color: object }).color = { h: 99, s: 50, v: 50, a: 1 };
    vi.advanceTimersByTime(150);
    expect(changes).toHaveLength(2);
    el.dispatchEvent(input);
    el.flushChange();
    expect(el.hasPendingChange).toBe(false);
    expect(changes).toHaveLength(2);
    el.dispatchEvent(input);
    el.dispatchEvent(
      new FocusEvent('focusout', { relatedTarget: document.body }),
    );
    expect(el.hasPendingChange).toBe(false);
    expect(resources.timers).toBe(0);
  });
  it('F05 never repeats the committed value', async () => {
    const el = await mount({ changeDebounceMs: 0 });
    const onChange = vi.fn();
    el.onChange = onChange;
    setColor(el, { h: 40, s: 50, v: 50, a: 1 });
    setColor(el, { h: 40, s: 50, v: 50, a: 1 });
    expect(onChange).toHaveBeenCalledTimes(1);
  });
  it('F06 reports panel mount and unmount and keeps the value', async () => {
    const log: string[] = [];
    const el = await mount({
      displayMode: 'popover',
      lazyMount: true,
      keepMounted: 'never',
      onPanelMount: () => log.push('mount'),
      onPanelUnmount: () => log.push('unmount'),
    });
    expect(el.panelMounted).toBe(false);
    const before = panels.mounted;
    const value = el.currentValue;
    el.show();
    await el.updateComplete;
    await el.updateComplete;
    expect(el.panelMounted).toBe(true);
    expect(panels.mounted).toBe(before + 1);
    el.hide();
    await el.updateComplete;
    await el.updateComplete;
    expect(log).toEqual(['mount', 'unmount']);
    expect(el.currentValue).toBe(value);
    expect(panels.mounted).toBe(before);
  });
  it('F07 loads the chunk once and prewarms after the hover delay', async () => {
    vi.useFakeTimers();
    const load = vi.fn(() => Promise.resolve({}));
    registerPreloader(load);
    const a = await mount({ prewarm: 'hover', prewarmDelayMs: 300 });
    const b = await mount({ prewarm: 'hover', prewarmDelayMs: 0 });
    const seen = vi.fn();
    a.onPrewarm = seen;
    a.dispatchEvent(new PointerEvent('pointerenter'));
    vi.advanceTimersByTime(200);
    a.dispatchEvent(new PointerEvent('pointerleave'));
    vi.advanceTimersByTime(500);
    expect(load).not.toHaveBeenCalled();
    a.dispatchEvent(new PointerEvent('pointerenter'));
    vi.advanceTimersByTime(300);
    b.dispatchEvent(new PointerEvent('pointerenter'));
    vi.advanceTimersByTime(1);
    expect(load).toHaveBeenCalledTimes(1);
    expect(seen).toHaveBeenCalledTimes(1);
    await a.preload();
    expect(preloads.calls).toBeGreaterThan(0);
    expect(a.shadowRoot!.querySelector('.overlay')).toBeNull();
    registerPreloader(undefined);
  });
  it('F08 rejects unsupported color spaces without throwing and registers modules once', async () => {
    const unsupported = vi.fn();
    const el = await mount({
      colorSpaces: ['hex', 'hsv'],
      onUnsupportedColorSpace: unsupported,
      showHexField: true,
    });
    const input = document.createElement('input');
    el.shadowRoot!.append(input);
    input.value = 'oklch(0.7 0.1 200)';
    expect(() =>
      input.dispatchEvent(new Event('change', { bubbles: true })),
    ).not.toThrow();
    expect(unsupported).toHaveBeenCalledWith({
      raw: 'oklch(0.7 0.1 200)',
      space: 'oklch',
    });
    input.value = '#336699';
    input.dispatchEvent(new Event('change', { bubbles: true }));
    expect(unsupported).toHaveBeenCalledTimes(1);
    const mod = defineColorSpace({ name: 'OKLCH' });
    expect(Object.isFrozen(mod)).toBe(true);
    expect(registerColorSpace(mod)).toBe(true);
    expect(registerColorSpace(mod)).toBe(false);
    expect(registeredColorSpaces()).toContain('oklch');
  });
  it('F10 reads the geometry once per gesture and re-reads after a scroll', async () => {
    const el = await mount({ geometryCache: 'auto' });
    const a = slider(el);
    const real = vi.fn(() => ({
      x: 0,
      y: 0,
      left: 0,
      top: 0,
      width: 200,
      height: 100,
      right: 200,
      bottom: 100,
      toJSON: () => ({}),
    }));
    (a as unknown as { getBoundingClientRect: unknown }).getBoundingClientRect =
      real;
    ptr(a, 'pointerdown', 20, 50);
    for (let i = 0; i < 10; i++) ptr(document, 'pointermove', 20 + i, 50);
    expect(real).toHaveBeenCalledTimes(1);
    document.dispatchEvent(new Event('scroll'));
    ptr(document, 'pointermove', 90, 50);
    expect(real).toHaveBeenCalledTimes(2);
    el.invalidateGeometry();
    ptr(document, 'pointerup', 90, 50);
    expect(el.geometryReads).toBeGreaterThanOrEqual(2);
    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(a.getBoundingClientRect).toBe(real);
  });
  it('F19 stays silent when off and reports library versus consumer time when on', async () => {
    const mark = vi.spyOn(performance, 'mark');
    const el = await mount();
    setColor(el, { h: 12, s: 50, v: 50, a: 1 });
    await el.updateComplete;
    expect(mark).not.toHaveBeenCalled();
    const metrics: Record<string, unknown>[] = [];
    el.instrumentation = 'marks';
    el.onRenderMetrics = (d) => metrics.push(d);
    el.addEventListener('valueInput', () => {
      const end = performance.now() + 5;
      while (performance.now() < end);
    });
    setColor(el, { h: 90, s: 50, v: 50, a: 1 });
    await el.updateComplete;
    const input = metrics.find((m) => m.kind === 'input-to-paint')!;
    expect(input.consumerMs as number).toBeGreaterThanOrEqual(4);
    expect(input.inputToPaintMs as number).toBeGreaterThanOrEqual(
      input.consumerMs as number,
    );
    expect(
      mark.mock.calls.every(([n]) => String(n).startsWith('war-colorpicker:')),
    ).toBe(true);
    el.metricsSampleRate = 0;
    metrics.length = 0;
    setColor(el, { h: 33, s: 50, v: 50, a: 1 });
    await el.updateComplete;
    expect(metrics).toHaveLength(0);
  });
  it('F20 leaves no listeners, timers or observers behind after mass mount and destroy', async () => {
    const added = new Map<string, number>();
    const bump = (t: string, d: number) =>
      added.set(t, (added.get(t) ?? 0) + d);
    const add = document.addEventListener.bind(document);
    const rem = document.removeEventListener.bind(document);
    vi.spyOn(document, 'addEventListener').mockImplementation((t, ...r) => {
      bump(t, 1);
      return add(t, ...(r as [EventListener]));
    });
    vi.spyOn(document, 'removeEventListener').mockImplementation((t, ...r) => {
      bump(t, -1);
      return rem(t, ...(r as [EventListener]));
    });
    for (let i = 0; i < 25; i++) {
      const el = await mount({
        displayMode: 'popover',
        changeDebounceMs: 50,
        changeCommitOn: 'debounce',
      });
      el.show();
      await el.updateComplete;
      el.dispatchEvent(new CustomEvent('valueInput'));
      const onDestroy = vi.fn();
      el.onDestroy = onDestroy;
      const onChange = vi.fn();
      el.onChange = onChange;
      el.destroy();
      expect(onDestroy).toHaveBeenCalled();
      expect(el.isConnected).toBe(false);
    }
    expect([...added.entries()].filter(([, n]) => n !== 0)).toEqual([]);
    expect(resources.timers).toBe(0);
  });
});
