/** Where the two series of a fill between them cross, told with `war-crossover`. */
import type { XY } from '../line-chart-core.js';
import type { LineChartHost } from '../line-chart-host.js';

export interface LineCrossover {
  /** Place among the categories; 1.5 is half way from the second to the third. */
  index: number;
  /** The same place in pixels of the drawing. */
  x: number;
}

/** The crossings of two edges; a gap starts again, and a touch is none unless sides change. */
export function getCrossings(
  a: readonly (XY | null)[],
  b: readonly (XY | null)[],
): LineCrossover[] {
  const out: LineCrossover[] = [];
  let side = 0;
  let previous = 0;
  for (let i = 0; i < a.length; i++) {
    const top = a[i];
    const bottom = b[i];
    if (!top || !bottom) {
      side = previous = 0;
      continue;
    }
    const gap = top.y - bottom.y;
    const sign = Math.sign(gap);
    if (sign && side && sign !== side) {
      // After a touch the crossing is the touching point itself.
      const share = previous ? previous / (previous - gap) : 0;
      const from = a[i - 1]!;
      out.push({
        index: i - 1 + share,
        x: from.x + (top.x - from.x) * share,
      });
    }
    side = sign || side;
    previous = gap;
  }
  return out;
}

interface Found {
  targetId: string;
  positions: LineCrossover[];
}

const found = new WeakMap<object, Map<string, Found>>();
const told = new WeakMap<object, Map<string, string>>();

/** Keeps the crossings of one fill until the drawing is on screen. */
export function setCrossings(
  chart: object,
  seriesId: string,
  crossings: Found,
): void {
  const all = found.get(chart) ?? new Map<string, Found>();
  found.set(chart, all.set(seriesId, crossings));
}

/** Tells the crossings of every fill that has new ones. */
export function emitCrossovers(chart: LineChartHost): void {
  const last = told.get(chart) ?? new Map<string, string>();
  told.set(chart, last);
  for (const [seriesId, crossings] of found.get(chart) ?? []) {
    const key = `${crossings.targetId} ${crossings.positions.map((p) => p.index).join()}`;
    if (last.get(seriesId) === key) continue;
    last.set(seriesId, key);
    chart.emit('crossover', { seriesId, ...crossings });
  }
}

/** One sentence of values per fill between two series that cross. */
export function getCrossoverText(chart: LineChartHost) {
  const { series, categories } = chart.resolved;
  return series.flatMap((s) => {
    const crossed = s.visible ? found.get(chart)?.get(s.id) : undefined;
    const target = series.find((t) => t.id === crossed?.targetId);
    if (!crossed?.positions.length || !target?.visible) return [];
    return [
      {
        series: s.name,
        target: target.name,
        count: crossed.positions.length,
        // Between two categories both are named.
        positions: crossed.positions
          .map(({ index }) =>
            [...new Set([Math.floor(index), Math.ceil(index)])]
              .map((at) => categories[at] ?? '')
              .join('–'),
          )
          .join(', '),
      },
    ];
  });
}
