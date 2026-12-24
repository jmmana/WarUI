/** `Design (finish to start), …` for the links that end at a node. */
import type { GanttNode } from '@warlockcode/warui-core/gantt/tree';
import type { GanttFormat } from './gantt-format.js';
import { formatNotation } from './gantt-link-notation.js';
import type { WarGanttChart } from './war-gantt-chart.js';

/**
 * The words of a row, or of its predecessors cell: with `predecessorsColumn`
 * the cell reads as it is typed.
 */
export function formatIncoming(
  host: WarGanttChart,
  node: GanttNode,
  fmt: GanttFormat,
  isCell: boolean,
): string {
  if (isCell && host.predecessorsColumn) return formatNotation(host, node.id);
  return host
    .predecessorsOf(node)
    .map((link) =>
      fmt.text(link.lag < 0 ? 'LinkLead' : link.lag ? 'Link' : 'LinkNoLag', {
        name: link.from.task.name,
        type: fmt.text(link.type),
        lag: fmt.text(link.elapsed ? 'ElapsedDays' : 'WorkingDays', {
          count: Math.abs(link.lag),
        }),
      }),
    )
    .join(', ');
}
