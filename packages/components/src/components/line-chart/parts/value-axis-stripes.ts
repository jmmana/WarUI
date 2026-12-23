/** Alternating bands between the major ticks of a value axis. */
import { nothing, svg } from 'lit';
import type { LineScene } from '../line-chart-scene.js';
import type { DrawnAxis } from './value-axis-axes.js';

/** The tick index each chart first counted from, so colours stay with their values. */
const anchors = new WeakMap<object, Map<string, number>>();

/** The number of the band that starts at `ticks[0]`: kept while the step holds. */
function getFirstBand(scene: LineScene, axis: DrawnAxis): number {
  const { ticks, step, map } = axis.domain;
  // Uneven ticks (explicit, or of a scale) count from the first one.
  if (axis.options.tickValues || map || !ticks.length) return 0;
  const number = Math.round(ticks[0]! / step);
  const key = `${axis.isEnd}|${step}`;
  let held = anchors.get(scene.chart);
  if (!held) anchors.set(scene.chart, (held = new Map<string, number>()));
  if (!held.has(key)) held.set(key, number);
  return number - held.get(key)!;
}

/** Bands from tick to tick, the partial ones at the ends included. */
export function renderStripes(scene: LineScene, axis: DrawnAxis) {
  const { stripes } = axis.options;
  if (!stripes) return nothing;
  const look = typeof stripes === 'object' ? stripes : {};
  const colors = look.colors?.length ? look.colors : [look.color, 'none'];
  const { ticks, min, max } = axis.domain;
  const ends = [...new Set([min, ...ticks, max])].sort((a, b) => a - b);
  const shift = getFirstBand(scene, axis) + (look.startIndex ?? 0);
  const { left, pw } = scene;
  return ends.slice(1).map((to, i) => {
    const from = ends[i]!;
    // Counted from the first tick; the partial band under it is number -1.
    const band = i - (min < (ticks[0] ?? min) ? 1 : 0) + shift;
    const color =
      colors[((band % colors.length) + colors.length) % colors.length];
    if (color === 'none') return nothing;
    const a = axis.at(from);
    const b = axis.at(to);
    return svg`<rect class="axis-stripe" data-from=${from} x=${left} y=${Math.min(a, b)} width=${pw} height=${Math.abs(a - b)} fill=${color ?? nothing} style=${look.opacity === undefined ? nothing : `opacity:${look.opacity}`}></rect>`;
  });
}
