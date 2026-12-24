/** Value gradients, x ranges and per-segment styling of a series line. */
import { nothing, svg } from 'lit';
import type { ResolvedSeries } from '../line-chart-core-types.js';
import { dashArray } from '../line-chart-path-text.js';
import { valueStops } from '../line-chart-value-stops.js';
import type { LineScene } from '../line-chart-scene.js';
import { renderComposedSegments } from './segment-compose.js';
import { getDashedSpans, getOpenSpans, renderStripClip } from './line-clips.js';

/** Linear gradient for the line stroke, and the paint that refers to it. */
export function renderGradient(
  scene: LineScene,
  s: ResolvedSeries,
  gid: string,
) {
  const { domain, domain2, left, top, pw, ph } = scene;
  const st = s.stroke;
  const dom = s.axis === 'y2' && domain2 ? domain2 : domain;
  const vStops = valueStops(st, dom, s.color);
  const stops = vStops ?? st.gradient;
  const paint = stops ? `url(#${gid})` : s.color;
  const defs = stops
    ? svg`<defs><linearGradient id=${gid} gradientUnits="userSpaceOnUse" x1=${vStops ? 0 : left} x2=${vStops ? 0 : left + pw} y1=${vStops ? top : 0} y2=${vStops ? top + ph : 0}>${stops.map((g) => svg`<stop offset=${g.offset} stop-color=${g.color}></stop>`)}</linearGradient></defs>`
    : nothing;
  return { paint, defs };
}

/** Clipped copies of the line that restyle given x ranges. */
export function renderRangeLines(
  scene: LineScene,
  s: ResolvedSeries,
  d: string,
  clipId: string,
  width: number | undefined,
) {
  const ranges = s.stroke.ranges;
  if (!ranges?.length) return nothing;
  const st = s.stroke;
  const isPainted =
    st.composeStyles &&
    (st.threshold ?? st.bands ?? st.valueGradient ?? st.gradient);
  // The gradient of the line has the id the clips are built from.
  const base = isPainted
    ? `url(#${clipId.slice(0, -'-clip'.length)})`
    : s.color;
  return ranges.map((r, ri) => {
    const x0 = scene.xAt(r.from);
    const x1 = scene.xAt(r.to);
    const rd = dashArray(r.stroke.dash);
    const later = getDashedSpans(scene, s, ri + 1);
    return svg`${renderStripClip(scene, `${clipId}-${ri}`, getOpenSpans([x0, x1], later), true)}<path class="line range" part="line" d=${d} stroke=${r.stroke.color ?? base} stroke-width=${r.stroke.width ?? width ?? nothing} stroke-opacity=${r.stroke.opacity ?? nothing} stroke-dasharray=${rd || nothing} clip-path=${`url(#${clipId}-${ri})`} data-range=${ri}></path>`;
  });
}

/** One line element per pair of points, styled by the `segment` callback. */
export function renderSegments(
  scene: LineScene,
  s: ResolvedSeries,
  at: (v: number) => number,
  width: number | undefined,
  gid: string,
) {
  const segment = s.stroke.segment!;
  if (s.stroke.composeStyles) {
    const { paint, defs } = renderGradient(scene, s, gid);
    return [defs, renderComposedSegments(scene, s, at, { width, paint })];
  }
  return s.points.flatMap((p, i) => {
    const q = s.points[i + 1];
    if (!p || !q || p.value === null || q.value === null) return [];
    const o = segment(
      { index: p.index, value: p.value },
      { index: q.index, value: q.value },
    );
    const sd = dashArray(o?.dash ?? s.stroke.dash);
    const dom = (s.axis === 'y2' && scene.domain2) || scene.domain;
    if (dom.isGap?.(p.value) || dom.isGap?.(q.value)) return [];
    return [
      svg`<line class="line segment" part="line" x1=${scene.xAt(p.index)} y1=${at(p.value)} x2=${scene.xAt(q.index)} y2=${at(q.value)} stroke=${o?.color ?? s.color} stroke-width=${o?.width ?? width ?? nothing} stroke-dasharray=${sd || nothing}></line>`,
    ];
  });
}
