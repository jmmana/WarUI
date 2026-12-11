import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  barPoly,
  lerpPoly,
  markerPoly,
  morphing,
  polyPath,
} from './bar-chart-morph.js';
import { createManualClock } from './bar-chart-motion.js';
import { all, mount } from './bar-chart-test-kit.js';

afterEach(() => {
  vi.unstubAllGlobals();
  document.body.replaceChildren();
});

const shape = {
  key: 'a|0',
  x: 10,
  y: 20,
  width: 30,
  height: 80,
  value: 5,
  color: 'var(--war-color-danger)',
};
const ghosts = (chart: Awaited<ReturnType<typeof mount>>) =>
  all(chart, '.morph path');

describe('morph geometry', () => {
  it('bars and markers share four corners and interpolate linearly', () => {
    expect(barPoly(shape)).toHaveLength(4);
    expect(markerPoly(shape, false)).toHaveLength(4);
    const mid = lerpPoly(barPoly(shape), markerPoly(shape, false), 0.5);
    expect(mid[0]![0]).toBeCloseTo((10 + 25 - 4) / 2);
    expect(
      polyPath([
        [0, 0],
        [1, 1],
      ]),
    ).toBe('M0.00,0.00L1.00,1.00Z');
    expect(morphing(['bar', 'line'], ['line', 'area'])).toEqual([0]);
    expect(morphing(['line'], ['area'])).toEqual([]);
  });
});

describe('series type morph', () => {
  const base = (clock: ReturnType<typeof createManualClock>, type: string) => ({
    series: [{ key: 'sales', label: 'Sales', type }],
    animation: { clock, duration: 400 },
  });

  it('a non-bar type draws an overlay and hides the bars', async () => {
    const clock = createManualClock();
    const chart = await mount(base(clock, 'line'));
    await vi.dynamicImportSettled();
    await chart.updateComplete;
    clock.flush();
    expect(all(chart, '.bar')[0]!.getAttribute('style')).toContain('opacity:0');
    expect(chart.shadowRoot!.querySelector('.overlay-line')).not.toBeNull();
  });
  it('morphs each element and announces the end once', async () => {
    const clock = createManualClock();
    const chart = await mount(base(clock, 'bar'));
    const ended = vi.fn();
    chart.addEventListener('war-animation-end', () => {
      ended();
    });
    chart.series = [{ key: 'sales', label: 'Sales', type: 'scatter' }];
    await chart.updateComplete;
    await vi.dynamicImportSettled();
    expect(ghosts(chart)).toHaveLength(3);
    expect(chart.hasAttribute('data-morphing')).toBe(true);
    clock.tick(200);
    const half = ghosts(chart)[0]!.getAttribute('d');
    clock.tick(100);
    expect(ghosts(chart)[0]!.getAttribute('d')).not.toBe(half);
    expect(ended).not.toHaveBeenCalled();
    clock.flush();
    expect(ghosts(chart)).toHaveLength(0);
    expect(chart.hasAttribute('data-morphing')).toBe(false);
    expect(ended).toHaveBeenCalledTimes(1);
  });
  it('an interrupted morph retargets from its current state and fires one end', async () => {
    const clock = createManualClock();
    const chart = await mount(base(clock, 'bar'));
    const ended = vi.fn();
    chart.addEventListener('war-animation-end', () => {
      ended();
    });
    chart.series = [{ key: 'sales', label: 'Sales', type: 'line' }];
    await chart.updateComplete;
    clock.tick(200);
    const mid = ghosts(chart)[0]!.getAttribute('d');
    chart.series = [{ key: 'sales', label: 'Sales', type: 'bar' }];
    await chart.updateComplete;
    clock.tick(1);
    const start = ghosts(chart)[0]!.getAttribute('d')!;
    const close = (a: string, b: string) =>
      a
        .match(/[\d.-]+/g)!
        .every(
          (n, i) => Math.abs(Number(n) - Number(b.match(/[\d.-]+/g)![i])) < 3,
        );
    expect(close(start, mid!)).toBe(true);
    clock.flush();
    expect(ended).toHaveBeenCalledTimes(1);
  });
  it('reduced motion skips the morph and still reports the end', async () => {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query.includes('reduce'),
      addEventListener() {},
      removeEventListener() {},
    }));
    const clock = createManualClock();
    const chart = await mount(base(clock, 'bar'));
    const ended = vi.fn();
    chart.addEventListener('war-animation-end', () => {
      ended();
    });
    chart.series = [{ key: 'sales', label: 'Sales', type: 'line' }];
    await chart.updateComplete;
    expect(ghosts(chart)).toHaveLength(0);
    expect(ended).toHaveBeenCalledTimes(1);
  });
  it('morph false falls back to a crossfade and still ends', async () => {
    const chart = await mount({
      series: [{ key: 'sales', label: 'Sales', type: 'bar' }],
      animation: { morph: false, duration: 200 },
    });
    const ended = vi.fn();
    chart.addEventListener('war-animation-end', () => {
      ended();
    });
    chart.series = [{ key: 'sales', label: 'Sales', type: 'line' }];
    await chart.updateComplete;
    await vi.waitFor(() => expect(ended).toHaveBeenCalledTimes(1));
    expect(ghosts(chart)).toHaveLength(0);
  });
});
