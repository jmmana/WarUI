/** The markers of a series line. */
import { nothing } from 'lit';
import { getExtent } from '../../base/get-extent.js';
import {
  hasRecordMarker,
  isMarkerStyled,
  type LineMarkerPos,
  type LineMarkerStyle,
  getPointKey,
  renderCircleMarker,
} from './line-chart-marker-core.js';
import type { LinePoint, ResolvedSeries } from './line-chart-core-types.js';
import { type LineChartParts, getLinePart } from './line-chart-parts.js';
import type { LineScene } from './line-chart-scene.js';

/** Draws the markers of one series and records their positions for hit testing. */
export function renderSeriesMarkers(
  scene: LineScene,
  s: ResolvedSeries,
  at: (v: number) => number,
  top1: (number | null)[] | undefined,
) {
  const mk = s.markers;
  if (!mk.visible) return nothing;
  const isStyled =
    isMarkerStyled(mk) || s.points.some((p) => hasRecordMarker(p?.datum));
  const marks = isStyled ? getLinePart(scene.chart, 'marks') : undefined;
  // Like the line: no plain marker that changes later. A failed download draws circles.
  if (isStyled && !marks && !scene.chart.failedParts.has('marks'))
    return nothing;
  const valid = s.points.filter((p): p is LinePoint => !!p && p.raw !== null);
  const rawVals = valid.map((p) => p.raw!);
  const sizeOf = marks?.createSizeResolver(mk, valid);
  const [lo, hi] = getExtent(rawVals);
  const dom = (s.axis === 'y2' && scene.domain2) || scene.domain;
  const spacing =
    s.points.length > 1 ? scene.pw / (s.points.length - 1) : scene.pw;
  return valid.map((p, vi) => {
    const hl = mk.highlight;
    const isolated =
      s.points[p.index - 1]?.raw == null && s.points[p.index + 1]?.raw == null;
    const special =
      (hl?.first && vi === 0) ||
      (hl?.last && vi === valid.length - 1) ||
      (hl?.min && p.raw === lo) ||
      (hl?.max && p.raw === hi);
    const dense = !!mk.minSpacing && spacing < mk.minSpacing;
    if (dense && !special && !isolated) return nothing;
    const kind = special
      ? 'highlight'
      : isolated && dense
        ? 'isolated'
        : 'normal';
    const value = top1 ? (top1[p.index] ?? p.raw!) : p.raw!;
    if (dom.isGap?.(value)) return nothing;
    const y = at(value);
    return renderPointMarker(
      scene,
      s,
      p,
      { sized: sizeOf?.(vi), isSpecial: !!special, kind, y },
      marks,
    );
  });
}

/** A round marker of the size and colors of its series. */
function getPlainLook(
  s: ResolvedSeries,
  p: LinePoint,
  isSpecial: boolean,
  [x, y]: [number, number],
) {
  const mk = s.markers;
  const size = isSpecial ? mk.size * (mk.highlight?.scale ?? 1.6) : mk.size;
  const pos: LineMarkerPos = {
    seriesId: s.id,
    index: p.index,
    x,
    y,
    r: size / 2,
    color: s.color,
    shape: 'circle',
    fill: mk.fill ?? s.color,
    stroke: mk.stroke,
    strokeWidth: mk.strokeWidth,
    visible: true,
  };
  const ov: LineMarkerStyle = {};
  return { ov, pos };
}

/** Resolves the look of one marker, records its position and renders it. */
function renderPointMarker(
  scene: LineScene,
  s: ResolvedSeries,
  p: LinePoint,
  look: {
    sized: number | undefined;
    isSpecial: boolean;
    kind: 'highlight' | 'isolated' | 'normal';
    y: number;
  },
  marks: LineChartParts['marks'] | undefined,
) {
  const mk = s.markers;
  const { sized, isSpecial, kind } = look;
  const at: [number, number] = [scene.xAt(p.index), look.y];
  const mctx = {
    seriesId: s.id,
    index: p.index,
    category: p.category,
    value: p.raw!,
    datum: p.datum,
  };
  const { ov, pos } = marks
    ? marks.resolveMarkerLook(s, p, sized, isSpecial, mctx, at)
    : getPlainLook(s, p, isSpecial, at);
  scene.chart.markPos.push(pos);
  if (!pos.visible || scene.isCanvas) return nothing;
  return (marks?.renderMarker ?? renderCircleMarker)({
    shape: pos.shape,
    symbols: mk.symbols,
    custom: marks && mk.render?.(mctx),
    cx: at[0],
    cy: at[1],
    size: pos.r * 2,
    fill: pos.fill,
    stroke: pos.stroke,
    strokeWidth: pos.strokeWidth,
    opacity: ov.opacity ?? mk.opacity,
    kind,
    mode: mk.mode,
    seriesId: s.id,
    index: p.index,
    selected: scene.chart.selectedKeys.has(getPointKey(s.id, p.index)),
    anim: mk.animation,
  });
}
