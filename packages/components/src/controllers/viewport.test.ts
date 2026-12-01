import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  measureViewport,
  usableHeight,
  ViewportTracker,
  visibleShift,
  type ViewportChangeDetail,
  type ViewportSource,
} from './viewport.js';

function simulate(innerHeight = 800, viewportHeight: number | null = 800) {
  const viewport =
    viewportHeight === null
      ? undefined
      : Object.assign(new EventTarget(), {
          height: viewportHeight,
          offsetTop: 0,
          scale: 1,
        });
  const source = Object.assign(new EventTarget(), {
    innerHeight,
    visualViewport: viewport,
  });
  return { source: source as unknown as ViewportSource, raw: source, viewport };
}

function fakeTarget() {
  const vars = new Map<string, string>();
  const element = {
    style: {
      setProperty: (name: string, value: string) => vars.set(name, value),
      removeProperty: (name: string) => {
        vars.delete(name);
        return '';
      },
    },
  } as unknown as HTMLElement;
  return { element, vars };
}

describe('measureViewport', () => {
  it('falls back to innerHeight without the VisualViewport API', () => {
    const { source } = simulate(700, null);
    expect(measureViewport(source)).toEqual({
      layoutHeight: 700,
      visualHeight: 700,
      offsetTop: 0,
      keyboardInset: 0,
    });
  });

  it('uses the visual viewport and reports the keyboard inset', () => {
    const { source } = simulate(800, 500);
    const metrics = measureViewport(source);
    expect(metrics.keyboardInset).toBe(300);
    expect(usableHeight(metrics, 'resize')).toBe(500);
    expect(usableHeight(metrics, 'overlay')).toBe(800);
  });

  it('applies no inset for a hardware keyboard, URL bar changes or zoom', () => {
    expect(measureViewport(simulate(800, 800).source).keyboardInset).toBe(0);
    expect(measureViewport(simulate(800, 740).source).keyboardInset).toBe(0);
    const zoomed = simulate(800, 400);
    (zoomed.viewport as { scale: number }).scale = 2;
    expect(measureViewport(zoomed.source).keyboardInset).toBe(0);
  });

  it('ignores the visual viewport when respectVisualViewport is false', () => {
    const { source } = simulate(800, 500);
    expect(measureViewport(source, false).keyboardInset).toBe(0);
    expect(measureViewport(source, false).visualHeight).toBe(800);
  });
});

describe('visibleShift', () => {
  const open = measureViewport(simulate(800, 500).source);

  it('keeps the input visible above the keyboard', () => {
    const input = { top: 650, bottom: 690 };
    const shift = visibleShift(input, open);
    expect(shift).toBeGreaterThan(0);
    expect(input.bottom - shift).toBeLessThanOrEqual(500);
  });

  it('returns 0 when the element is already visible', () => {
    expect(visibleShift({ top: 100, bottom: 140 }, open)).toBe(0);
  });

  it('scrolls up when the element is above the visible area', () => {
    expect(visibleShift({ top: -20, bottom: 20 }, open)).toBe(-20);
  });

  it('uses the layout height when no keyboard is open', () => {
    const closed = measureViewport(simulate(800, 800).source);
    expect(visibleShift({ top: 700, bottom: 780 }, closed)).toBe(0);
  });
});

describe('ViewportTracker', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('updates custom properties immediately and restores them on close', () => {
    const { source, viewport, raw } = simulate(800, 800);
    const { element, vars } = fakeTarget();
    const tracker = new ViewportTracker(source, { target: () => element });
    tracker.start();
    expect(vars.get('--war-viewport-height')).toBe('800px');

    (viewport as { height: number }).height = 500;
    viewport?.dispatchEvent(new Event('resize'));
    expect(vars.get('--war-viewport-height')).toBe('500px');
    expect(vars.get('--war-keyboard-inset')).toBe('300px');

    (viewport as { height: number }).height = 800;
    viewport?.dispatchEvent(new Event('resize'));
    expect(vars.get('--war-viewport-height')).toBe('800px');
    expect(vars.get('--war-keyboard-inset')).toBe('0px');
    expect(raw).toBeDefined();
  });

  it('keeps the full height in overlay mode', () => {
    const { source, viewport } = simulate(800, 800);
    const { element, vars } = fakeTarget();
    const tracker = new ViewportTracker(source, {
      mode: 'overlay',
      target: () => element,
    });
    tracker.start();
    (viewport as { height: number }).height = 500;
    viewport?.dispatchEvent(new Event('resize'));
    expect(vars.get('--war-viewport-height')).toBe('800px');
    expect(vars.get('--war-keyboard-inset')).toBe('300px');
  });

  it('debounces onChange and reports the latest height', () => {
    const { source, viewport } = simulate(800, 800);
    const changes: ViewportChangeDetail[] = [];
    const tracker = new ViewportTracker(source, {
      debounceMs: 100,
      onChange: (detail) => changes.push(detail),
    });
    tracker.start();
    for (const height of [700, 600, 500]) {
      (viewport as { height: number }).height = height;
      viewport?.dispatchEvent(new Event('resize'));
      vi.advanceTimersByTime(40);
    }
    expect(changes).toHaveLength(0);
    vi.advanceTimersByTime(100);
    expect(changes).toEqual([
      { height: 500, keyboardInset: 300, keyboardOpen: true, mode: 'resize' },
    ]);
  });

  it('does not emit when the debounced result is unchanged', () => {
    const { source, viewport } = simulate(800, 800);
    const onChange = vi.fn();
    new ViewportTracker(source, { onChange }).start();
    (viewport as { height: number }).height = 500;
    viewport?.dispatchEvent(new Event('resize'));
    (viewport as { height: number }).height = 800;
    viewport?.dispatchEvent(new Event('resize'));
    vi.advanceTimersByTime(200);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('falls back to window resize events without the VisualViewport API', () => {
    const { source, raw } = simulate(800, null);
    const onChange = vi.fn();
    const tracker = new ViewportTracker(source, { onChange });
    tracker.start();
    (raw as { innerHeight: number }).innerHeight = 600;
    raw.dispatchEvent(new Event('resize'));
    vi.advanceTimersByTime(150);
    expect(tracker.height).toBe(600);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('stops listening and removes custom properties', () => {
    const { source, viewport } = simulate(800, 800);
    const { element, vars } = fakeTarget();
    const onChange = vi.fn();
    const tracker = new ViewportTracker(source, {
      target: () => element,
      onChange,
    });
    tracker.start();
    tracker.stop();
    expect(vars.size).toBe(0);
    (viewport as { height: number }).height = 500;
    viewport?.dispatchEvent(new Event('resize'));
    vi.advanceTimersByTime(200);
    expect(onChange).not.toHaveBeenCalled();
    expect(tracker.running).toBe(false);
  });

  it('applies a new mode immediately', () => {
    const { source, viewport } = simulate(800, 500);
    const { element, vars } = fakeTarget();
    const tracker = new ViewportTracker(source, { target: () => element });
    tracker.start();
    expect(vars.get('--war-viewport-height')).toBe('500px');
    tracker.setMode('overlay');
    expect(vars.get('--war-viewport-height')).toBe('800px');
    expect(viewport).toBeDefined();
  });
});