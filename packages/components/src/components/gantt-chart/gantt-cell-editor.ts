/** The box typed in, over the text of one cell. */
import type { GanttNode } from '@warlockcode/warui-core/gantt/tree';
import { getHeaderText } from './gantt-cells.js';
import { applyValue, formatValue, type CellKind } from './gantt-cell-edit.js';
import { GanttFormat } from './gantt-format.js';
import type { WarGanttColumn } from './gantt-types.js';
import type { WarGanttChart } from './war-gantt-chart.js';

export interface CellTarget {
  cell: HTMLElement;
  node: GanttNode;
  column: WarGanttColumn;
}

/** Enter saves, Escape gives up; leaving the box saves what is valid. */
export function openInput(
  host: WarGanttChart,
  { cell, node, column }: CellTarget,
  kind: CellKind,
): void {
  const fmt = new GanttFormat(host.languageTag);
  const text = cell.querySelector<HTMLElement>('.text');
  const input = host.ownerDocument.createElement('input');
  input.className = 'cell-editor';
  input.type = kind === 'links' ? 'text' : kind;
  input.value = formatValue(host, node, column.field);
  input.setAttribute(
    'aria-label',
    `${getHeaderText(column, fmt)}, ${node.task.name}`,
  );
  let isClosed = false;
  const close = () => {
    isClosed = true;
    input.remove();
    if (text) text.hidden = false;
  };
  const save = () => applyValue(host, node, column, input.value);
  input.addEventListener('keydown', (event) => {
    event.stopPropagation();
    if (event.key !== 'Enter' && event.key !== 'Escape') return;
    event.preventDefault();
    const error = event.key === 'Enter' ? save() : '';
    if (error) {
      input.setAttribute('aria-invalid', 'true');
      host.announce(fmt.text(error));
      return;
    }
    close();
    cell.focus({ preventScroll: true });
  });
  input.addEventListener('blur', () => {
    if (isClosed) return;
    const error = save();
    if (error) host.announce(fmt.text(error));
    close();
  });
  if (text) text.hidden = true;
  cell.append(input);
  input.focus();
}
