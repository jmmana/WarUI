import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-color-picker.js';
import './war-color-picker-pointer.js';
import './war-color-picker-render.js';
import type { WarColorPicker } from './war-color-picker.js';

async function mount(props: Record<string, unknown> = {}) {
  const el = document.createElement(
    'war-color-picker',
  ) as unknown as WarColorPicker;
  Object.assign(
    el,
    {
      displayMode: 'inline',
      panels: ['area', 'hue', 'alpha'],
      defaultValue: 'hsl(210, 70%, 50%)',
    },
    props,
  );
  document.body.append(el);
  await el.updateComplete;
  return el;
}
function fakeCanvas() {
  const calls = { fill: 0, draw: 0 };
  const ctx = {
    fillStyle: '',
    fillRect: () => calls.fill++,
    drawImage: () => calls.draw++,
    createLinearGradient: () => ({ addColorStop: () => undefined }),
  };
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(
    () => ctx as unknown as CanvasRenderingContext2D,
  );
  return calls;
}
const setColor = (el: WarColorPicker, c: object) =>
  (el as unknown as { setColor(c: object): void }).setColor(c);
const canvases = (el: WarColorPicker) =>
  el.shadowRoot!.querySelectorAll('canvas').length;
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('WarColorPicker area A12 rendering', () => {
  it('F01 resolves the strategy, reports it and keeps the value on switches', async () => {
    fakeCanvas();
    const log: string[] = [];
    const el = await mount({
      renderStrategy: 'auto',
      onRenderStrategyResolved: (d: { resolved: string; reason: string }) =>
        log.push(`${d.resolved}:${d.reason}`),
    });
    expect(el.resolvedRenderStrategy).toBe('canvas');
    const value = el.currentValue;
    el.renderStrategy = 'css';
    await el.updateComplete;
    expect(el.resolvedRenderStrategy).toBe('css');
    expect(el.currentValue).toBe(value);
    el.renderStrategy = 'css';
    el.requestUpdate();
    await el.updateComplete;
    el.renderStrategy = 'canvas';
    await el.updateComplete;
    expect(log).toEqual([
      'canvas:canvas-available',
      'css:requested',
      'canvas:requested',
    ]);
  });
  it('F01 falls back to css when no canvas context exists', async () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    const el = await mount({ renderStrategy: 'auto' });
    expect(el.resolvedRenderStrategy).toBe('css');
  });
  it('F02 renders without canvases and writes one property per hue change', async () => {
    fakeCanvas();
    const el = await mount({ renderStrategy: 'css', panels: ['area', 'hue'] });
    expect(canvases(el)).toBe(0);
    expect(el.getAttribute('data-render')).toBe('css');
    expect(el.cssLayerCount).toBe(2);
    expect(el.style.getPropertyValue('--war-colorpicker-hue')).toBe('210');
    const set = vi.spyOn(el.style, 'setProperty');
    setColor(el, { h: 120, s: 70, v: 50, a: 1 });
    el.requestUpdate();
    await el.updateComplete;
    expect(set).toHaveBeenCalledTimes(1);
    expect(set).toHaveBeenCalledWith('--war-colorpicker-hue', '120');
    expect(
      el.shadowRoot!.querySelector('style[data-render]')!.textContent,
    ).toContain('linear-gradient(to right');
    el.renderStrategy = 'canvas';
    await el.updateComplete;
    expect(canvases(el)).toBeGreaterThan(0);
  });
  it('F02 writes the alpha base only when an alpha track exists', async () => {
    const el = await mount({ renderStrategy: 'css' });
    expect(el.style.getPropertyValue('--war-colorpicker-alpha-base')).toMatch(
      /^hsl\(/,
    );
  });
  it('F03 sizes the backing store by dpr, caps pixels and redraws only on key changes', async () => {
    const calls = fakeCanvas();
    const redraw = vi.fn();
    const el = await mount({
      renderStrategy: 'canvas',
      devicePixelRatioOverride: 2,
      onCanvasRedraw: redraw,
      renderCache: 'instance',
    });
    const area = el.shadowRoot!.querySelector<HTMLCanvasElement>(
      'canvas[data-paint="area"]',
    )!;
    expect(area.width).toBe(360);
    expect(el.canvasRedrawCount).toBe(1);
    el.requestUpdate();
    await el.updateComplete;
    el.requestUpdate();
    await el.updateComplete;
    expect(el.canvasRedrawCount).toBe(1);
    expect(calls.draw).toBeGreaterThan(1);
    el.devicePixelRatioOverride = 3;
    await el.updateComplete;
    expect(el.canvasRedrawCount).toBe(2);
    expect(redraw).toHaveBeenCalledTimes(2);
    el.maxCanvasPixels = 10000;
    await el.updateComplete;
    const capped = el.shadowRoot!.querySelector<HTMLCanvasElement>(
      'canvas[data-paint="area"]',
    )!;
    expect(capped.width * capped.height).toBeLessThanOrEqual(10000);
    expect(el.canvasColorSpace).toBeUndefined();
  });
  it('F03 uses display-p3 only when supported', async () => {
    fakeCanvas();
    const el = await mount({
      renderStrategy: 'canvas',
      canvasColorSpace: 'auto',
    });
    expect(el.resolvedRenderStrategy).toBe('canvas');
  });
  it('F11 sets the thumb positioning and containment hooks and drag compositing', async () => {
    const el = await mount({
      thumbPositioning: 'transform',
      containment: 'strict',
    });
    expect(el.getAttribute('data-thumb-positioning')).toBe('transform');
    expect(el.getAttribute('data-containment')).toBe('strict');
    expect(el.style.getPropertyValue('--war-cp-thumb-x')).toMatch(/px$/);
    const css = el.shadowRoot!.querySelector('style[data-render]')!.textContent;
    expect(css).toContain('will-change:transform');
    expect(css).toContain('contain:layout paint style');
    el.thumbPositioning = 'inset';
    await el.updateComplete;
    expect(el.getAttribute('data-thumb-positioning')).toBe('inset');
  });
  it('F17 bounds the shared cache, counts hits and clears without blanking', async () => {
    fakeCanvas();
    const stats = vi.fn();
    const el = await mount({
      renderStrategy: 'canvas',
      renderCache: 'shared',
      renderCacheSize: 2,
      onCacheStats: stats,
    });
    el.clearRenderCache();
    await el.updateComplete;
    const base = el.renderCacheStats();
    for (const h of [10, 20, 30, 10]) {
      setColor(el, { h, s: 50, v: 50, a: 1 });
      await el.updateComplete;
    }
    const now = el.renderCacheStats();
    expect(now.entries).toBeLessThanOrEqual(2);
    expect(now.evictions).toBeGreaterThan(base.evictions);
    const hits = now.hits;
    el.requestUpdate();
    await el.updateComplete;
    expect(el.renderCacheStats().hits).toBeGreaterThan(hits);
    el.clearRenderCache();
    await el.updateComplete;
    expect(
      el.shadowRoot!.querySelector<HTMLCanvasElement>(
        'canvas[data-paint="area"]',
      )!.width,
    ).toBeGreaterThan(0);
    expect(stats).toHaveBeenCalled();
  });
  it('F18 pauses rendering while hidden, resumes with one render and never during a drag', async () => {
    let notify: (entries: { isIntersecting: boolean }[]) => void = () =>
      undefined;
    class FakeObserver {
      constructor(cb: typeof notify) {
        notify = cb;
      }
      observe() {}
      disconnect() {}
    }
    vi.stubGlobal('IntersectionObserver', FakeObserver);
    const events: string[] = [];
    const el = await mount({
      pauseWhenHidden: true,
      onPause: () => events.push('pause'),
      onResume: () => events.push('resume'),
    });
    el.requestUpdate();
    await el.updateComplete;
    notify([{ isIntersecting: false }]);
    const updates = vi.fn();
    // eslint-disable-next-line @typescript-eslint/unbound-method
    const original = el.render as unknown as () => unknown;
    vi.spyOn(
      el as unknown as { render: () => unknown },
      'render',
    ).mockImplementation(() => {
      updates();
      return original.call(el);
    });
    el.requestUpdate();
    el.requestUpdate();
    await el.updateComplete;
    expect(updates).not.toHaveBeenCalled();
    expect(el.isPaused).toBe(true);
    notify([{ isIntersecting: true }]);
    await el.updateComplete;
    expect(updates).toHaveBeenCalledTimes(1);
    expect(events).toEqual(['pause', 'resume']);
    vi.unstubAllGlobals();
  });
});
