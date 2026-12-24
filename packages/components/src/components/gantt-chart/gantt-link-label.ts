/** The `+3d` written on a connector with a lag or a lead. */
import { nothing, svg } from 'lit';
import type { WarGanttDependency } from './gantt-types.js';
import type { GanttView } from './gantt-view.js';

const UNITS = { hour: 'h', day: 'd', week: 'w' };

/** The lag as written: the callback's text, or signed with its unit. */
function formatLagText(view: GanttView, link: WarGanttDependency): string {
  const lag = Number(link.lag);
  if (view.host.formatLag) return view.host.formatLag(lag, link);
  const sign = lag > 0 ? '+' : '';
  return `${sign}${view.fmt.number(lag)}${UNITS[link.lagUnit ?? 'day']}`;
}

/** Beside the longest upright or level stretch in the middle of the line. */
export function renderLagLabel(
  view: GanttView,
  link: WarGanttDependency,
  points: readonly { x: number; y: number }[],
) {
  if (!view.host.showLagLabels || !Number(link.lag)) return nothing;
  const at = Math.floor((points.length - 1) / 2);
  const [a, b] = [points[at]!, points[at + 1]!];
  return svg`<text class="lag" x=${(a.x + b.x) / 2} y=${(a.y + b.y) / 2}
  >${formatLagText(view, link)}</text>`;
}
