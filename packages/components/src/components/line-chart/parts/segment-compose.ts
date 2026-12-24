/** `segment()` lines with `composeStyles`: threshold, then ranges, then the callback. */
import { nothing, svg } from 'lit';
import type { LineDash, ResolvedSeries } from '../line-chart-core-types.js';
import type { LineStroke } from '../line-chart-stroke-types.js';
import { dashArray } from '../line-chart-path-text.js';
import type { LineScene } from '../line-chart-scene.js';

interface Style {
  color?: string | undefined;
  width?: number | undefined;
  dash?: LineDash | undefined;
}

interface Piece {
  from: number;
  to: number;
  /** Which threshold side the piece is on. */
  side: 'above' | 'below' | undefined;
}

/** The segment as one piece, or cut where it crosses the threshold. */
export function getPieces(
  a: number,
  b: number,
  threshold: LineStroke['threshold'],
): Piece[] {
  if (!threshold) return [{ from: 0, to: 1, side: undefined }];
  const cut = threshold.value;
  const getSide = (value: number) => (value < cut ? 'below' : 'above');
  if ((a - cut) * (b - cut) >= 0)
    return [{ from: 0, to: 1, side: getSide((a + b) / 2) }];
  const share = (cut - a) / (b - a);
  return [
    { from: 0, to: share, side: getSide(a) },
    { from: share, to: 1, side: getSide(b) },
  ];
}

/** What a later style sets, over the earlier ones. */
function applyStyle(base: Style, over: object | undefined): Style {
  const set = Object.entries(over ?? {}).filter(([, v]) => v !== undefined);
  return { ...base, ...Object.fromEntries(set) };
}

/** The lines of one series, one or two per pair of points. */
export function renderComposedSegments(
  scene: LineScene,
  s: ResolvedSeries,
  at: (v: number) => number,
  look: { width: number | undefined; paint: string },
) {
  const { threshold, ranges, segment, dash } = s.stroke;
  const domain = (s.axis === 'y2' && scene.domain2) || scene.domain;
  return s.points.flatMap((p, i) => {
    const q = s.points[i + 1];
    if (!p || !q || p.value === null || q.value === null) return [];
    if (domain.isGap?.(p.value) || domain.isGap?.(q.value)) return [];
    const own = segment!(
      { index: p.index, value: p.value },
      { index: q.index, value: q.value },
    );
    const [x0, x1] = [scene.xAt(p.index), scene.xAt(q.index)];
    const [y0, y1] = [at(p.value), at(q.value)];
    return getPieces(p.value, q.value, threshold).map(({ from, to, side }) => {
      const half = side && threshold![side];
      let style: Style = { color: look.paint, width: look.width, dash };
      // The side colours are already in the gradient.
      if (typeof half === 'object')
        style = applyStyle(style, { width: half.width, dash: half.dash });
      for (const r of ranges ?? [])
        if (p.index >= r.from && q.index <= r.to)
          style = applyStyle(style, r.stroke);
      style = applyStyle(style, own);
      return svg`<line class="line segment" part="line" x1=${x0 + (x1 - x0) * from} y1=${y0 + (y1 - y0) * from} x2=${x0 + (x1 - x0) * to} y2=${y0 + (y1 - y0) * to} stroke=${style.color} stroke-width=${style.width ?? nothing} stroke-dasharray=${dashArray(style.dash) || nothing}></line>`;
    });
  });
}
