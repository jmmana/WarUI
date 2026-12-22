import { nothing, svg, type SVGTemplateResult } from 'lit';
import type { ChartBox } from '../chart-kit/chart-element.js';
import { field } from '../chart-kit/chart-element.js';
import type { WarChartMark } from '../chart-kit/chart-types.js';
import type { FunnelChartHost } from './funnel-chart-host.js';
import {
  buildFunnelShape,
  computeFunnelLayout,
  type FunnelLayout,
} from './funnel-chart-layout.js';
import { renderStageLabel } from './funnel-chart-label.js';
import type { StagePlace } from './funnel-chart-stage.js';
import { funnelExtras } from './funnel-extras.js';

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

/** Draws a stage: its shape, segments, icon and label. */
function renderStageBody(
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
            ${funnelExtras.module?.renderSegments(host, layout, stage)}
            ${icon ? svg`<image href=${icon} x=${rect.x + 4} y=${rect.y + rect.height / 2 - 8} width="16" height="16"></image>` : ''}
            ${label}`,
  );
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

/** Draws every shown stage with its dropoff, ghost, target, connector and notes. */
export function renderFunnel(
  host: FunnelChartHost,
  marks: WarChartMark[],
  box: ChartBox,
): SVGTemplateResult[] {
  if (!marks.length) return [];
  const layout = computeFunnelLayout(host, marks, box);
  let cursor = 0;
  const extras = funnelExtras.module;
  const out: SVGTemplateResult[] = [];
  marks.forEach((mark, index) => {
    const stage = placeStage(host, layout, mark, index, cursor);
    cursor += stage.len + layout.gap;
    out.push(
      ...(extras?.renderDropoff(host, layout, stage) ?? []),
      renderStageBody(host, layout, stage),
      ...(extras?.renderCompareGhost(host, layout, stage) ?? []),
      ...drawTargetMarks(host, layout, stage),
      ...(extras?.renderConnector(host, layout, stage) ?? []),
      ...(extras?.renderAnnotations(host, layout, stage) ?? []),
    );
  });
  return out;
}

export { renderFunnel as drawFunnel };
