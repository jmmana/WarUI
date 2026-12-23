import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { seriesPath, type LineCurve } from './line-chart-core.js';
import type { LineChartHost } from './line-chart-host.js';
import { renderFillMotion } from './parts/area-motion.js';

/** The x and y numbers of a path, read command by command. */
function parseAxes(d: string): { xs: number[]; ys: number[] } {
  const xs: number[] = [];
  const ys: number[] = [];
  for (const [, command, body = ''] of d.matchAll(/([MLHVC])([^MLHVCZ]*)/g)) {
    body
      .trim()
      .split(/\s+/)
      .forEach((text, i) => {
        const isY = command === 'V' || (command !== 'H' && i % 2 === 1);
        (isY ? ys : xs).push(Number(text));
      });
  }
  return { xs, ys };
}

const top = [30, 10, 50, 20].map((y, i) => ({ x: 100 + i * 40, y }));

/** A filled shape down to y = 90, as the area module writes it. */
function getFill(curve: LineCurve): string {
  const down = seriesPath(
    [top.map((p) => ({ x: p.x, y: 90 })).reverse()],
    curve,
  ).replace(/^M/, 'L');
  return `${seriesPath([top], curve)}${down}Z`;
}

/** A chart that is only its drawing: one fill. */
function createChart(d: string) {
  const root = document.createElement('div');
  root.innerHTML =
    '<svg><g class="fill-group" data-fill="a"><path class="area"></path></g></svg>';
  const path = root.querySelector('path')!;
  path.setAttribute('d', d);
  const state = {
    renderRoot: root,
    measured: { width: 1, height: 1 },
    animated: true,
    duration: 100,
    animation: { easing: 'linear' },
    hasAttribute: () => false,
    isConnected: true,
  };
  return { chart: state as unknown as LineChartHost, state, path };
}

describe('the frames of a fill', () => {
  beforeEach(() => {
    vi.useFakeTimers({
      toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'],
    });
  });
  afterEach(() => vi.useRealTimers());

  it.each([
    'linear',
    'stepBefore',
    'stepAfter',
    'stepMiddle',
    'monotoneX',
  ] as const)(
    'LINE-A04-F22 grows a %s fill from a flat shape with the same x values',
    (curve) => {
      const d = getFill(curve);
      const { chart, path } = createChart(d);
      renderFillMotion(chart);
      const first = parseAxes(path.getAttribute('d')!);
      expect(first.xs).toEqual(parseAxes(d).xs);
      expect(new Set(first.ys)).toEqual(new Set([90]));
      vi.advanceTimersByTime(200);
      expect(path.getAttribute('d')).toBe(d);
    },
  );

  it('LINE-A04-F22 grows an area of 150000 points', () => {
    const points = Array.from(
      { length: 150_000 },
      (_, i) => `L${i} ${i % 7}`,
    ).join('');
    const d = `M0 9${points}Z`;
    const { chart, path } = createChart(d);
    renderFillMotion(chart);
    expect(path.getAttribute('d')!.startsWith('M0 9L0 9L1 9')).toBe(true);
  });

  it('LINE-A04-F22 ends at its final shape when taken out mid-animation', () => {
    const d = getFill('linear');
    const { chart, state, path } = createChart(d);
    renderFillMotion(chart);
    vi.advanceTimersByTime(32);
    state.isConnected = false;
    vi.advanceTimersByTime(32);
    state.isConnected = true;
    vi.advanceTimersByTime(32);
    expect(path.getAttribute('d')).toBe(d);
  });
});
