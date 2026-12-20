import { nothing, svg } from 'lit';
import type { ChartBox } from '../chart-kit/chart-element.js';
import type { WarChartMark } from '../chart-kit/chart-types.js';
import type { FunnelChartHost } from './funnel-chart-host.js';
import { fitLabel, type FunnelOverflow } from './funnel-metrics.js';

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
  const strategies = host.labelOverflow
    .split(/\s+/)
    .filter((s): s is FunnelOverflow =>
      ['shrink', 'truncate', 'outside', 'tooltip'].includes(s),
    );
  const fit =
    host.labelOverflow && !start
      ? fitLabel(full, rect.width - 8, strategies)
      : fitLabel(full, Infinity, []);
  if (fit.hidden) return svg`<title>${full}</title>`;
  const rtl = host.direction === 'rtl';
  const outside = fit.outside && !host.horizontal;
  const x = outside ? (rtl ? 4 : box.width - 4) : lx;
  const y = outside ? ty : ly;
  return svg`${
    outside && host.leaderLines
      ? svg`<path part="leader" aria-hidden="true" d="M${rtl ? rect.x : rect.x + rect.width} ${ty}L${rtl ? x + 4 : x - 4} ${ty}" fill="none" stroke="var(--war-color-on-surface)" stroke-width="1" opacity="0.6"></path>`
      : nothing
  }<text part="stage-label" aria-hidden="true" x=${x} y=${y} dominant-baseline="middle"
    text-anchor=${outside ? (rtl ? 'start' : 'end') : start ? 'start' : 'middle'}
    font-size=${fit.scale === 1 ? nothing : `${fit.scale}em`}
    paint-order="stroke" stroke="var(--war-color-surface)" stroke-width="3px">${fit.text}${fit.by === 'truncate' ? svg`<title>${full}</title>` : nothing}</text>`;
}
