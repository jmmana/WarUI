/** Line styles and shared line drawing of the `war-bar-chart` annotation layer. */
import { svg } from 'lit';

import type {
  WarBarChartLineStyle,
  WarBarChartSeverity,
} from './bar-chart-annotation-types.js';
import type { Geometry } from './bar-chart-annotations.js';

export const severityColors: Record<WarBarChartSeverity, string> = {
  info: 'var(--war-color-info)',
  warning: 'var(--war-color-warning)',
  critical: 'var(--war-color-danger)',
};

/** Gets the of. */
export function getOf(dash: string | undefined): string {
  if (!dash || dash === 'solid') return '';
  return dash === 'dashed' ? '6 4' : dash === 'dotted' ? '1 3' : dash;
}

/** Gets the line style. */
export const getLineStyle = (
  line: WarBarChartLineStyle | undefined,
  color = '',
) =>
  [
    line?.color || color ? `stroke:${line?.color ?? color}` : '',
    line?.width === undefined ? '' : `stroke-width:${line.width}`,
    getOf(line?.dash) ? `stroke-dasharray:${getOf(line?.dash)}` : '',
  ]
    .filter(Boolean)
    .join(';');

/** A line across the plot at a pixel position of the value axis. */
export function computeAcross(
  g: Geometry,
  at: number,
  name: string,
  style = '',
) {
  const { plot } = g;
  return svg`<line class=${name} style=${style}
    x1=${g.horizontal ? at : plot.x} x2=${g.horizontal ? at : plot.x + plot.width}
    y1=${g.horizontal ? plot.y : at} y2=${g.horizontal ? plot.y + plot.height : at}></line>`;
}
