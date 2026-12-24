/** Where a line is not drawn: under dashed x ranges and, with `clip`, outside the plot. */
import { svg } from 'lit';
import type { ResolvedSeries } from '../line-chart-core-types.js';
import type { LineScene } from '../line-chart-scene.js';

type Span = [number, number];

/** What is left of a span once the holes are taken out. */
export function getOpenSpans([from, to]: Span, holes: Span[]): Span[] {
  const out: Span[] = [];
  let at = from;
  for (const [a, b] of [...holes].sort((x, y) => x[0] - y[0])) {
    if (a > at) out.push([at, Math.min(a, to)]);
    at = Math.max(at, b);
  }
  if (at < to) out.push([at, to]);
  return out;
}

/** The stretches of x the dashed ranges cover, from the given range on. */
export function getDashedSpans(
  scene: LineScene,
  s: ResolvedSeries,
  first = 0,
): Span[] {
  return (s.stroke.ranges ?? [])
    .slice(first)
    .filter((r) => r.stroke.dash && r.stroke.dash !== 'solid')
    .map((r) => [scene.xAt(r.from), scene.xAt(r.to)]);
}

/** A clip of upright stripes; `bounds` keeps the line inside the plot, caps included. */
export function renderStripClip(
  scene: LineScene,
  id: string,
  spans: Span[],
  bounds = false,
) {
  const { top, ph } = scene;
  const y = bounds ? top : top - ph;
  const height = bounds ? ph : ph * 3;
  return svg`<clipPath id=${id}>${spans.map(([a, b]) => svg`<rect x=${a} y=${y} width=${Math.max(0, b - a)} height=${height}></rect>`)}</clipPath>`;
}

/** The line of a series, hidden under its dashed ranges and, with `clip`, cut at the plot edges. */
export function renderClippedLine(
  scene: LineScene,
  s: ResolvedSeries,
  id: string,
  line: unknown,
): unknown {
  const holes = getDashedSpans(scene, s);
  const isBound = s.stroke.clip === true;
  if (!holes.length && !isBound) return line;
  const { left, pw } = scene;
  const margin = isBound ? 0 : 8;
  const spans = getOpenSpans([left - margin, left + pw + margin], holes);
  const clip = `${id}-line`;
  return svg`${renderStripClip(scene, clip, spans, isBound)}<g clip-path=${`url(#${clip})`}>${line}</g>`;
}
