/** Choosing what a task waits for, or what waits for it. */
import {
  buildGanttGraph,
  readLinkType,
} from '@warlockcode/warui-core/gantt/graph';
import type { GanttNode } from '@warlockcode/warui-core/gantt/tree';
import type { CellTarget } from './gantt-cell-editor.js';
import { getHeaderText } from './gantt-cells.js';
import { applyLink, applyUnlink } from './gantt-commit.js';
import { GanttFormat } from './gantt-format.js';
import { getData } from './gantt-state.js';
import type { WarGanttDependency, WarGanttLinkType } from './gantt-types.js';
import type { WarGanttChart } from './war-gantt-chart.js';

interface Choice {
  other: GanttNode;
  old: WarGanttDependency | undefined;
  box: HTMLInputElement;
  type: HTMLSelectElement;
}

/** True when the link neither repeats one nor closes a circle. */
function canAdd(host: WarGanttChart, added: WarGanttDependency): boolean {
  const { model } = getData(host);
  const graph = buildGanttGraph(model, [...host.dependencies, added]);
  return !graph.rejected.includes(added);
}

/** Removes and adds the links the choices changed. */
function applyChoices(
  host: WarGanttChart,
  node: GanttNode,
  isBefore: boolean,
  choices: readonly Choice[],
): void {
  for (const { other, old, box, type } of choices) {
    const kind = type.value as WarGanttLinkType;
    const isSame = old && (readLinkType(old.type) ?? 'FS') === kind;
    if (box.checked ? isSame : !old) continue;
    if (old) applyUnlink(host, old);
    if (!box.checked) continue;
    const from = isBefore ? other.id : node.id;
    const to = isBefore ? node.id : other.id;
    const link = { ...old, from, to, type: kind };
    applyLink(host, link, canAdd(host, link));
  }
}

/** One task of the list: a box and the kind of link. */
function createChoice(
  host: WarGanttChart,
  other: GanttNode,
  old: WarGanttDependency | undefined,
  fmt: GanttFormat,
) {
  const make = <K extends keyof HTMLElementTagNameMap>(tag: K) =>
    host.ownerDocument.createElement(tag);
  const row = make('div');
  const label = make('label');
  const box = make('input');
  box.type = 'checkbox';
  box.checked = !!old;
  label.append(box, ` ${other.task.name}`);
  const type = make('select');
  type.setAttribute(
    'aria-label',
    fmt.text('LinkType', { name: other.task.name }),
  );
  // The kind a link already has stays offered, whatever `linkTypes` says.
  const current = old ? (readLinkType(old.type) ?? 'FS') : undefined;
  const kinds = new Set([...host.linkTypes, ...(current ? [current] : [])]);
  for (const value of kinds) {
    const option = make('option');
    option.value = value;
    option.textContent = fmt.text(value);
    type.append(option);
  }
  type.value = current ?? host.linkTypes[0] ?? 'FS';
  row.append(label, type);
  return { row, choice: { other, old, box, type } };
}

/** A dialog below the toolbar with every other task. */
export function openPicker(
  host: WarGanttChart,
  { cell, node, column }: CellTarget,
): void {
  const fmt = new GanttFormat(host.languageTag);
  const isBefore = column.field === 'predecessors';
  const dialog = host.ownerDocument.createElement('div');
  dialog.className = 'link-picker';
  dialog.setAttribute('role', 'dialog');
  const field = getHeaderText(column, fmt);
  dialog.setAttribute(
    'aria-label',
    fmt.text('LinksOf', { field, name: node.task.name }),
  );
  const [own, far] = isBefore ? ['to', 'from'] : ['from', 'to'];
  const links = host.dependencies.filter(
    (link) => String(link[own as 'to']) === node.id,
  );
  const choices: Choice[] = [];
  for (const other of getData(host).model.nodes) {
    if (other === node) continue;
    const old = links.find((link) => String(link[far as 'from']) === other.id);
    const { row, choice } = createChoice(host, other, old, fmt);
    choices.push(choice);
    dialog.append(row);
  }
  const close = () => {
    dialog.remove();
    cell.focus({ preventScroll: true });
  };
  const addButton = (key: string, run: () => void) => {
    const button = host.ownerDocument.createElement('button');
    button.type = 'button';
    button.textContent = fmt.text(key);
    button.addEventListener('click', run);
    dialog.append(button);
  };
  addButton('Save', () => {
    applyChoices(host, node, isBefore, choices);
    close();
  });
  addButton('Cancel', close);
  dialog.addEventListener('keydown', (event) => {
    event.stopPropagation();
    if (event.key === 'Escape') close();
  });
  host.renderRoot.querySelector('.root')!.append(dialog);
  dialog.querySelector('input')?.focus();
}
