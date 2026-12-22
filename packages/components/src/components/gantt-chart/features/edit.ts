/** Editing by pointer and keyboard (loaded on the first interaction). */
import { EditController } from '../gantt-edit-controller.js';
import type { WarGanttChart } from '../war-gantt-chart.js';

const editors = new WeakMap<WarGanttChart, EditController>();

/** Creates the editing behaviour of one chart. */
export function createController(host: WarGanttChart): EditController {
  const editor = new EditController(host);
  editors.set(host, editor);
  return editor;
}

/** The editor of a chart. */
export function getController(host: WarGanttChart): EditController | undefined {
  return editors.get(host);
}
