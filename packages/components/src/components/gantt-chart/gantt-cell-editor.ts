/** The box typed in, over the text of one cell. */
import type { GanttNode } from '@warlockcode/warui-core/gantt/tree';
import { getHeaderText } from './gantt-cells.js';
import { applyValue, formatValue, type CellKind } from './gantt-cell-edit.js';
import { GanttFormat } from './gantt-format.js';
import type { WarGanttColumn } from './gantt-types.js';
import type { WarGanttChart } from './war-gantt-chart.js';
import { handleAnnounce } from './gantt-announce.js';

export interface CellTarget {
  cell: HTMLElement;
  node: GanttNode;
  column: WarGanttColumn;
}

/** The input of a kind of cell, holding what the cell has. */
function renderInput(
  host: WarGanttChart,
  kind: CellKind,
  typed: string,
): HTMLInputElement {
  const input = host.ownerDocument.createElement('input');
  input.className = 'cell-editor';
  const isBox = kind === 'boolean';
  input.type = isBox ? 'checkbox' : kind === 'links' ? 'text' : kind;
  if (isBox) input.checked = typed === 'true';
  else input.value = typed;
  return input;
}

/** Enter saves, Escape gives up; leaving the box saves what is valid. */
export function openInput(
  host: WarGanttChart,
  { cell, node, column }: CellTarget,
  kind: CellKind,
): void {
  const fmt = new GanttFormat(host.languageTag);
  const text = cell.querySelector<HTMLElement>('.text');
  const typed = formatValue(host, node, column.field);
  const isBox = kind === 'boolean';
  const input = renderInput(host, kind, typed);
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
  const save = () => {
    // A box left as it was writes nothing, even where there is no value.
    if (isBox && input.checked === (typed === 'true')) return '';
    const value = isBox ? String(input.checked) : input.value;
    return applyValue(host, node, column, value);
  };
  input.addEventListener('keydown', (event) => {
    event.stopPropagation();
    if (event.key !== 'Enter' && event.key !== 'Escape') return;
    event.preventDefault();
    const error = event.key === 'Enter' ? save() : '';
    if (error) {
      input.setAttribute('aria-invalid', 'true');
      handleAnnounce(host, fmt.text(error));
      return;
    }
    close();
    cell.focus({ preventScroll: true });
  });
  input.addEventListener('blur', () => {
    if (isClosed) return;
    const error = save();
    if (error) handleAnnounce(host, fmt.text(error));
    close();
  });
  if (text) text.hidden = true;
  cell.append(input);
  input.focus();
}
