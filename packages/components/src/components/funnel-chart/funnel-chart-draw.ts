import { nothing, svg, type SVGTemplateResult } from 'lit';
import type { ChartBox } from '../chart-kit/chart-element.js';
import { field, seriesColor } from '../chart-kit/chart-element.js';
import type { WarChartMark } from '../chart-kit/chart-types.js';
import type { FunnelChartHost } from './funnel-chart-host.js';
import {
  buildFunnelShape,
  computeFunnelLayout,
  formatFunnelPoint,
  type FunnelLayout,
} from './funnel-chart-layout.js';
import { renderStageLabel } from './funnel-chart-label.js';

/** Where one stage sits: its span on the main axis, widths, box and label spots. */
interface StagePlace {
  readonly mark: WarChartMark;
  readonly index: number;
  readonly place: number;
  readonly len: number;
  readonly mid: number;
  readonly top: number;
  readonly bottom: number;
  readonly rect: { x: number; y: number; width: number; height: number };
  readonly tx: number;
  readonly ty: number;
  readonly lx: number;
  readonly ly: number;
}

/** Picks the top and bottom width of a stage for the variant and direction. */
function resolveStageWidths(
  host: FunnelChartHost,
  layout: FunnelLayout,
  index: number,
): [number, number] {
  const widths = layout.widths;
  let top = widths[index]!;
  let bottom = top;
  if (host.variant === 'funnel') bottom = widths[index + 1] ?? top;
  if (host.variant === 'pyramid') {
    top = widths[widths.length - 1 - index]!;
    bottom = top;
  }
  return host.reverse ? [bottom, top] : [top, bottom];
}

/** Computes the span, box and label spots of one stage. */
function placeStage(
  host: FunnelChartHost,
  layout: FunnelLayout,
  mark: WarChartMark,
  index: number,
  cursor: number,
): StagePlace {
  const { isFlat, isRtl, isBeside, box, centre, room, crossSize } = layout;
  const len = layout.lengths[index]! * layout.scale;
  const place = host.reverse ? layout.mainSize - cursor - len : cursor;
  const [top, bottom] = resolveStageWidths(host, layout, index);
  const wide = Math.max(top, bottom);
  const rect = isFlat
    ? {
        x: isRtl ? box.width - place - len : place,
        y: centre - wide / 2,
        width: len,
        height: wide,
      }
    : { x: centre - wide / 2, y: place, width: wide, height: len };
  const mid = place + len / 2;
  const [tx, ty] = isFlat
    ? [isRtl ? box.width - mid : mid, centre]
    : [centre, mid];
  const [lx, ly] = isBeside
    ? isFlat
      ? [tx, box.height - 8 - (index % 2) * 14]
      : [isRtl ? room - crossSize - 6 : crossSize + 6, ty]
    : [tx, ty];
  return { mark, index, place, len, mid, top, bottom, rect, tx, ty, lx, ly };
}

/** Draws the colored segments of a stage from its `segmentsField`. */
function drawSegments(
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
    return svg`<path part="segment" d="M${point(place, at)}L${point(place, at + part)}L${point(place + len, at + part)}L${point(place + len, at)}Z" fill="${seriesColor(i)}" stroke="var(--war-color-surface)"><title>${name}: ${host.formatValue(value)}</title></path>`;
  });
}

/** Draws a stage: its shape, segments, icon and label. */
function drawStageBody(
  host: FunnelChartHost,
  layout: FunnelLayout,
  stage: StagePlace,
): SVGTemplateResult {
  const { mark, index, place, len, top, bottom, rect } = stage;
  const metric = host.metric(mark.key)!;
  const slow = host.bottleneck > 0 && metric.step < host.bottleneck;
  const path = buildFunnelShape(host, layout, place, place + len, top, bottom);
  const d = host.renderStage?.({ mark, path, ...rect }) ?? path;
  const isLabelled =
    host.labels !== 'none' &&
    (!host.labelStages || host.labelStages.includes(mark.key));
  const icon = host.iconField
    ? (field(mark.raw, host.iconField) as string | undefined)
    : undefined;
  const label = isLabelled
    ? renderStageLabel(
        host,
        mark,
        slow,
        rect,
        stage.lx,
        stage.ly,
        stage.ty,
        layout.isBeside && !layout.isFlat,
        layout.box,
      )
    : '';
  return host.mark(
    mark,
    index,
    svg`<path class="shape" d=${d} fill=${host.fill(mark, index)} stroke=${slow ? 'var(--war-color-danger)' : nothing} stroke-width=${slow ? '4px' : nothing}></path>
            ${drawSegments(host, layout, stage)}
            ${icon ? svg`<image href=${icon} x=${rect.x + 4} y=${rect.y + rect.height / 2 - 8} width="16" height="16"></image>` : ''}
            ${label}`,
  );
}

/** Draws the lost part of a stage against the one before it. */
function drawDropoff(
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
function drawCompareGhost(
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

/** Draws the target markers of a stage in a vertical funnel. */
function drawTargetMarks(
  host: FunnelChartHost,
  layout: FunnelLayout,
  stage: StagePlace,
): SVGTemplateResult[] {
  const target = host.targetOf(stage.mark);
  if (target === null || layout.isFlat) return [];
  const { place, len } = stage;
  const w = (target / layout.max) * (layout.crossSize - 8);
  const { centre } = layout;
  return [
    svg`<path part="target" aria-hidden="true" d="M${centre - w / 2} ${place + 2}v${len - 4}M${centre + w / 2} ${place + 2}v${len - 4}" stroke="var(--war-color-on-surface)" stroke-width="3"></path>`,
  ];
}

/** Draws the conversion text between a stage and the next one. */
function drawConnector(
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
function drawAnnotations(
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

/** Draws every shown stage with its dropoff, ghost, target, connector and notes. */
export function drawFunnel(
  host: FunnelChartHost,
  marks: WarChartMark[],
  box: ChartBox,
): SVGTemplateResult[] {
  if (!marks.length) return [];
  const layout = computeFunnelLayout(host, marks, box);
  let cursor = 0;
  const out: SVGTemplateResult[] = [];
  marks.forEach((mark, index) => {
    const stage = placeStage(host, layout, mark, index, cursor);
    cursor += stage.len + layout.gap;
    out.push(
      ...drawDropoff(host, layout, stage),
      drawStageBody(host, layout, stage),
      ...drawCompareGhost(host, layout, stage),
      ...drawTargetMarks(host, layout, stage),
      ...drawConnector(host, layout, stage),
      ...drawAnnotations(host, layout, stage),
    );
  });
  return out;
}
