import { svg } from 'lit';
import type { ChartBox } from '../chart-kit/chart-element.js';
import type { WarChartMark } from '../chart-kit/chart-types.js';
import type { FunnelChartHost } from './funnel-chart-host.js';
import { funnelExtras } from './funnel-extras.js';

/** The label of a stage, fitted into its width by `labelOverflow`. */
export function renderStageLabel(
  host: FunnelChartHost,
  mark: WarChartMark,
  slow: boolean,
  rect: { x: number; width: number },
  lx: number,
  ly: number,
  ty: number,
  start: boolean,
  box: ChartBox,
) {
  const full = `${slow ? '⚠ ' : ''}${host.labelOf(mark)}`;
  const fitted =
    host.labelOverflow && !start
      ? funnelExtras.module?.renderFittedLabel(host, full, rect, lx, ly, ty, box)
      : undefined;
  return (
    fitted ??
    svg`<text part="stage-label" aria-hidden="true" x=${lx} y=${ly} dominant-baseline="middle"
    text-anchor=${start ? 'start' : 'middle'}
    paint-order="stroke" stroke="var(--war-color-surface)" stroke-width="3px">${full}</text>`
  );
}
