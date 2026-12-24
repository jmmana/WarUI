/** Editing by pointer and keyboard (loaded on the first interaction). */
import { html } from 'lit';
import type { GanttNode } from '@warlockcode/warui-core/gantt/tree';
import { EditController } from '../gantt-edit-controller.js';
import { focusCell } from '../gantt-focus.js';
import { GanttFormat } from '../gantt-format.js';
import type { WarGanttChart } from '../war-gantt-chart.js';
import { setPartMessages } from '../gantt-part-messages.js';

setPartMessages();

export type { EditController };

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

/** Enter saves the typed name and Escape gives it up. */
function handleNameKey(
  host: WarGanttChart,
  id: string,
  event: KeyboardEvent,
): void {
  event.stopPropagation();
  if (event.key !== 'Enter' && event.key !== 'Escape') return;
  event.preventDefault();
  const { value } = event.target as HTMLInputElement;
  getController(host)?.finishRename(
    id,
    event.key === 'Enter' ? value : undefined,
  );
  focusCell(host, id, 0);
}

/** The box where a task name is typed, in place of the name. */
export function render(host: WarGanttChart, node: GanttNode) {
  const fmt = new GanttFormat(host.languageTag);
  return html`<input
    class="rename"
    part="rename"
    aria-label=${fmt.text('Rename')}
    .value=${node.task.name}
    @keydown=${(e: KeyboardEvent) => handleNameKey(host, node.id, e)}
    @blur=${(e: Event) =>
      getController(host)?.finishRename(
        node.id,
        (e.target as HTMLInputElement).value,
      )}
  />`;
}
