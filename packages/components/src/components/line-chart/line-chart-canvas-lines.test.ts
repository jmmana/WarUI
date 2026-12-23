import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-line-chart.js';
import './full.js';
import type { WarLineChart } from './war-line-chart.js';
import { getSimplifiedPoints } from './parts/simplify.js';

type Point = { x: number; y: number } | null;

/** How far a point is from the drawn polyline. */
function getDistance(p: { x: number; y: number }, line: Point[]): number {
  let best = Infinity;
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1];
    const b = line[i];
    if (!a || !b) continue;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const length = dx * dx + dy * dy;
    const t = length
      ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / length))
      : 0;
    best = Math.min(best, Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy));
  }
  return best;
}

const wave: Point[] = Array.from({ length: 2000 }, (_, i) => ({
  x: i / 4,
  y: 100 + 80 * Math.sin(i / 150) + (i % 3) * 0.1,
}));

describe('simplification', () => {
  it('LINE-A03-F26 keeps every point within the tolerance with fewer vertices', () => {
    const smooth = wave.map((p) => ({ x: p!.x, y: 100 + p!.x / 7 }));
    const kept = getSimplifiedPoints(smooth, { tolerance: 0.5 });
    expect(kept.length).toBeLessThan(10);
    const curved = getSimplifiedPoints(wave, { tolerance: 0.5 });
    expect(curved.length).toBeLessThan(wave.length);
    for (const p of wave)
      expect(getDistance(p!, curved)).toBeLessThanOrEqual(0.5);
  });

  it('LINE-A03-F26 keeps local extrema and both sides of a threshold crossing', () => {
    const pts = [0, 0.1, 0.3, 0.2, 0.4, 0.6, 0.8].map((y, x) => ({ x, y }));
    const kept = getSimplifiedPoints(pts, { tolerance: 5, thresholdY: 0.5 });
    expect(kept.map((p) => p!.x)).toEqual([0, 2, 3, 4, 5, 6]);
  });

  it('LINE-A03-F26 keeps gaps and the corners of step lines', () => {
    const pts: Point[] = [5, 5, 5, 9, 9, null, 3, 3, 3].map((y, x) =>
      y === null ? null : { x, y },
    );
    const kept = getSimplifiedPoints(pts, {
      tolerance: 0.5,
      step: 'stepAfter',
    });
    expect(kept.map((p) => p?.x ?? null)).toEqual([0, 3, 4, null, 6, 8]);
  });

  it('LINE-A03-F26 handles 200000 points without overflowing the stack', () => {
    const many = Array.from({ length: 200_000 }, (_, i) => ({
      x: i / 200,
      y: (i / 200) ** 1.5,
    }));
    expect(getSimplifiedPoints(many, { tolerance: 0.5 }).length).toBeLessThan(
      200,
    );
  });
});

/** A 2d context that records what was stroked. */
function createRecorder() {
  const strokes: { width: unknown; dash: number[]; style: unknown }[] = [];
  let dash: number[] = [];
  const state: Record<string, unknown> = {
    setLineDash: (d: number[]) => (dash = d),
    stroke: () =>
      strokes.push({
        width: state['lineWidth'],
        dash,
        style: state['strokeStyle'],
      }),
    createLinearGradient: () => ({ addColorStop: () => {} }),
  };
  const ctx = new Proxy(state, {
    get: (target, key: string) => target[key] ?? (() => {}),
  });
  return { ctx: ctx as unknown as CanvasRenderingContext2D, strokes };
}

const rows = [1, 4, 2, 6].map((v, i) => ({ category: `c${i}`, value: v }));

async function mount(props: Record<string, unknown>): Promise<WarLineChart> {
  const chart = document.createElement('war-line-chart');
  Object.assign(chart, { label: 'Sales', width: 320, data: rows, ...props });
  document.body.append(chart);
  await chart.updateComplete;
  return chart;
}

describe('canvas renderer', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    document.body.replaceChildren();
  });

  const record = () => {
    const recorder = createRecorder();
    vi.stubGlobal(
      'Path2D',
      class {
        constructor(readonly d?: string) {}
      },
    );
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
      recorder.ctx,
    );
    return recorder;
  };

  it('LINE-A03-F26 paints the lines and hides them in the drawing', async () => {
    const { strokes } = record();
    const chart = await mount({
      renderer: 'canvas',
      series: [{ yField: 'value', stroke: { width: 3, dash: [6, 2] } }],
    });
    const series = chart.shadowRoot!.querySelector('.series')!;
    expect(series.getAttribute('visibility')).toBe('hidden');
    expect(chart.shadowRoot!.querySelector('canvas')).not.toBeNull();
    expect(strokes.length).toBeGreaterThan(0);
    chart.renderer = 'svg';
    await chart.updateComplete;
    expect(series.isConnected).toBe(true);
    expect(series.getAttribute('visibility')).toBeNull();
  });

  it('LINE-A03-F26 keeps the same accessible tree with either renderer', async () => {
    record();
    const read = (c: WarLineChart) => [
      c.shadowRoot!.querySelector('svg')!.getAttribute('aria-label'),
      c.shadowRoot!.querySelector('svg')!.getAttribute('role'),
      c.shadowRoot!.querySelector('table')!.textContent.replace(/\s+/g, ' '),
    ];
    const svg = read(await mount({}));
    const canvas = read(await mount({ renderer: 'canvas' }));
    expect(canvas).toEqual(svg);
  });

  it.each(['svg', 'canvas'] as const)(
    'LINE-A03-F26 reports how long the %s render took',
    async (renderer) => {
      record();
      const chart = document.createElement('war-line-chart');
      const seen: { duration: number; renderer: string }[] = [];
      chart.addEventListener('war-render-complete', (e) =>
        seen.push((e as CustomEvent<(typeof seen)[number]>).detail),
      );
      Object.assign(chart, { label: 'S', width: 320, data: rows, renderer });
      document.body.append(chart);
      await chart.updateComplete;
      await new Promise((resolve) => setTimeout(resolve, 0));
      expect(seen).toHaveLength(1);
      expect(seen[0]!.renderer).toBe(renderer);
      expect(seen[0]!.duration).toBeGreaterThanOrEqual(0);
    },
  );

  it('LINE-A03-F26 repaints when the page theme changes', async () => {
    const { strokes } = record();
    await mount({ renderer: 'canvas' });
    const before = strokes.length;
    document.documentElement.setAttribute('data-war-theme', 'dark');
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(strokes.length).toBeGreaterThan(before);
    document.documentElement.removeAttribute('data-war-theme');
  });
});
