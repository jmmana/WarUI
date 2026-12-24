/** What `view` says, whether it is a name or options. */
import type { WarGanttView } from './gantt-types.js';
import type { WarGanttViewMode } from './gantt-view-types.js';
import type { WarGanttChart } from './war-gantt-chart.js';

/** The layout `view` names. */
export function getViewName({ view }: WarGanttChart): WarGanttView {
  return typeof view === 'string' ? view : (view?.name ?? 'split');
}

/** Changes the layout and keeps the other options. */
export function setViewName(host: WarGanttChart, name: WarGanttView): void {
  const { view } = host;
  host.view = typeof view === 'string' ? name : { ...view, name };
}

/** `table` when `view` asks for it and allows it. */
export function getViewMode({ view }: WarGanttChart): WarGanttViewMode {
  const isTable =
    typeof view === 'object' &&
    view.mode === 'table' &&
    view.allowTableMode !== false;
  return isTable ? 'table' : 'gantt';
}
