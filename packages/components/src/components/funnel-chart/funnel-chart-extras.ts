import { renderSvgTitle } from '../../base/svg-title.js';
import { nothing, svg, type SVGTemplateResult } from 'lit';
import type { ChartBox } from '../chart-kit/chart-element.js';
import { field, seriesColor } from '../chart-kit/chart-element.js';
import type { FunnelChartHost } from './funnel-chart-host.js';
import { buildFunnelShape, formatFunnelPoint, type FunnelLayout } from './funnel-chart-layout.js';
import { fitLabel, type FunnelOverflow } from './funnel-label-fit.js';
import type { StagePlace } from './funnel-chart-stage.js';

/** Optional parts of a funnel stage: segments, dropoff, comparison, connectors, notes and fitted labels. */
/** Draws the colored segments of a stage from its `segmentsField`. */
export function renderSegments(
  host: FunnelChartHost,
  layout: FunnelLayout,
  stage: StagePlace,
): SVGTemplateResult[] {
  const { mark, place, len, top } = stage;
  const point = (main: number, cross: number) =>
    formatFunnelPoint(layout, main, cross);
  const segments = host.segmentsField
    ? Object.entries(
        (field(mark.raw, host.segmentsField) as Record<string, number>) ?? {},
      )
    : [];
  const whole = segments.reduce((s, [, v]) => s + v, 0) || 1;
  let offset = layout.centre - top / 2;
  return segments.map(([name, value], i) => {
    const part = (value / whole) * top;
    const at = offset;
    offset += part;
    return svg`<path part="segment" d="M${point(place, at)}L${point(place, at + part)}L${point(place + len, at + part)}L${point(place + len, at)}Z" fill="${seriesColor(i)}" stroke="var(--war-color-surface)">${renderSvgTitle(`${name}: ${host.formatValue(value)}`)}</path>`;
  });
}

/** Draws the lost part of a stage against the one before it. */
export function renderDropoff(
  host: FunnelChartHost,
  layout: FunnelLayout,
  stage: StagePlace,
): SVGTemplateResult[] {
  const { index, place, len } = stage;
  const metric = host.metric(stage.mark.key)!;
  if (!host.dropoff || !index || !metric.lost) return [];
  const before = layout.widths[index - 1]!;
  const shape = buildFunnelShape(
    host,
    layout,
    place,
    place + len,
    before,
    before,
  );
  return [
    svg`<path part="dropoff" aria-hidden="true" d=${shape} fill="var(--war-color-danger)" fill-opacity="0.12" stroke="var(--war-color-danger)" stroke-dasharray="3 3"></path>`,
  ];
}

/** Draws the `compareData` ghost of a stage: an outline or a side bar. */
export function renderCompareGhost(
  host: FunnelChartHost,
  layout: FunnelLayout,
  stage: StagePlace,
): SVGTemplateResult[] {
  const { mark, place, len, mid } = stage;
  const before = host.compareValue(mark);
  if (before === undefined) return [];
  const w = Math.max(
    host.minSize,
    (before / layout.max) * (layout.crossSize - 8),
  );
  if (host.compare === 'overlay') {
    const shape = buildFunnelShape(host, layout, place, place + len, w, w);
    return [
      svg`<path part="ghost" aria-hidden="true" d=${shape} fill="none" stroke="var(--war-color-on-surface)" stroke-dasharray="5 3"></path>`,
    ];
  }
  if (layout.isFlat) return [];
  return [
    svg`<g part="ghost" aria-hidden="true"><rect x=${layout.room * 0.76 - w / 2} y=${place} width=${w} height=${len} fill="${mark.color}" opacity="0.45"></rect>
              <text x=${layout.room * 0.76} y=${mid} text-anchor="middle" dominant-baseline="middle">${host.formatValue(before)}</text></g>`,
  ];
}

/** Draws the conversion text between a stage and the next one. */
export function renderConnector(
  host: FunnelChartHost,
  layout: FunnelLayout,
  stage: StagePlace,
): SVGTemplateResult[] {
  const { index, place, len } = stage;
  if (!host.connectors || index >= layout.count - 1) return [];
  const { gap, isFlat, isRtl, box, centre } = layout;
  const at = place + (host.reverse ? -gap / 2 : len + gap / 2);
  const next = host.metrics[index + 1];
  const [cx, cy] = isFlat ? [isRtl ? box.width - at : at, 12] : [centre, at];
  return [
    svg`<text part="connector" x=${cx} y=${cy} text-anchor="middle" dominant-baseline="middle">${isFlat ? '→' : host.reverse ? '↑' : '↓'} ${next ? host.percent(next.step) : ''}</text>`,
  ];
}

/** Draws the annotations that belong to a stage. */
export function renderAnnotations(
  host: FunnelChartHost,
  layout: FunnelLayout,
  stage: StagePlace,
): SVGTemplateResult[] {
  const { isFlat, isRtl, box } = layout;
  return (host.annotations ?? [])
    .filter((note) => note.key === stage.mark.key)
    .map(
      (note) =>
        svg`<text part="annotation" x=${isFlat ? stage.tx : box.width - 4} y=${isFlat ? 12 : stage.ty} text-anchor=${isFlat ? 'middle' : isRtl ? 'start' : 'end'} dominant-baseline="middle" font-style="italic">${note.text}</text>`,
    );
}

/** The stage label fitted into its width by `labelOverflow`, with its leader line. */
export function renderFittedLabel(
  host: FunnelChartHost,
  full: string,
  rect: { x: number; width: number },
  lx: number,
  ly: number,
  ty: number,
  box: ChartBox,
) {
  const strategies = host.labelOverflow
    .split(/\s+/)
    .filter((s): s is FunnelOverflow =>
      ['shrink', 'truncate', 'outside', 'tooltip'].includes(s),
    );
  const fit = fitLabel(full, rect.width - 8, strategies);
  if (fit.hidden) return renderSvgTitle(full);
  const rtl = host.direction === 'rtl';
  const outside = fit.outside && !host.horizontal;
  const x = outside ? (rtl ? 4 : box.width - 4) : lx;
  const y = outside ? ty : ly;
  return svg`${
    outside && host.leaderLines
      ? svg`<path part="leader" aria-hidden="true" d="M${rtl ? rect.x : rect.x + rect.width} ${ty}L${rtl ? x + 4 : x - 4} ${ty}" fill="none" stroke="var(--war-color-on-surface)" stroke-width="1" opacity="0.6"></path>`
      : nothing
  }<text part="stage-label" aria-hidden="true" x=${x} y=${y} dominant-baseline="middle"
    text-anchor=${outside ? (rtl ? 'start' : 'end') : 'middle'}
    font-size=${fit.scale === 1 ? nothing : `${fit.scale}em`}
    paint-order="stroke" stroke="var(--war-color-surface)" stroke-width="3px">${fit.text}${fit.by === 'truncate' ? renderSvgTitle(full) : nothing}</text>`;
}
