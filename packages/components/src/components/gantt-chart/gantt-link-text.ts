/** The predecessors cell typed in, when `predecessorsColumn` is on. */
import { readLinkType } from '@warlockcode/warui-core/gantt/graph';
import { handleAnnounce } from './gantt-announce.js';
import { getCellKind } from './gantt-cell-edit.js';
import { GanttFormat } from './gantt-format.js';
import {
  applyBatch,
  applyLink,
  applyRelink,
  applyUnlink,
} from './gantt-link-commit.js';
import {
  formatNotation,
  getPredecessors,
  parseNotation,
} from './gantt-link-notation.js';
import { isLinkOpen } from './gantt-link-rules.js';
import { getLinkProblem, getRuleRefusal } from './gantt-link-validate.js';
import { getData } from './gantt-state.js';
import type { WarGanttDependency, WarGanttLink } from './gantt-types.js';
import { computePanes } from './gantt-viewport.js';
import type { WarGanttChart } from './war-gantt-chart.js';

/** What a link does: its type as drawn and, with a lag, how it counts. */
function formatEffect(
  host: WarGanttChart,
  { type, lag, lagUnit, lagMode }: WarGanttDependency | WarGanttLink,
): string {
  const amount = Number(lag) || 0;
  const counted = amount
    ? `${amount}${lagUnit ?? 'day'} ${lagMode ?? host.defaultLagMode}`
    : '';
  return `${readLinkType(type) ?? 'FS'} ${counted}`;
}

/** True when the link does already what was typed. */
const isSame = (
  host: WarGanttChart,
  old: WarGanttDependency,
  link: WarGanttLink,
): boolean => formatEffect(host, old) === formatEffect(host, link);

/** The refusal of one predecessor that is new, changed or taken out. */
function getChangeError(
  host: WarGanttChart,
  old: WarGanttDependency | undefined,
  link: WarGanttLink | undefined,
): string | undefined {
  if (old && link && isSame(host, old, link)) return undefined;
  if (old && !isLinkOpen(host, old, !link))
    return new GanttFormat(host.languageTag).text('LinkRejected');
  if (!link) return undefined;
  const { source, target, ...changes } = link;
  const next = { ...changes, from: source, to: target };
  return old ? getRuleRefusal(host, next) : getLinkProblem(host, next);
}

/** Why the typed text cannot be applied; nothing is changed when it cannot. */
function getTextError(
  host: WarGanttChart,
  links: readonly WarGanttLink[],
  id: string,
): string | undefined {
  const old = new Map(
    getPredecessors(host, id).map((link) => [String(link.from), link]),
  );
  const typed = new Map(links.map((link) => [link.source, link]));
  const { byId } = getData(host).model;
  for (const source of new Set([...old.keys(), ...typed.keys()])) {
    const reason = getChangeError(host, old.get(source), typed.get(source));
    if (reason) return `${byId.get(source)!.task.name}: ${reason}`;
  }
  return undefined;
}

/** Adds, changes and removes links until they are what was typed. */
export function applyNotation(
  host: WarGanttChart,
  id: string,
  text: string,
): string | undefined {
  const { links, errors } = parseNotation(host, text, id);
  const [wrong] = errors;
  if (wrong) return `${wrong.token}: ${wrong.reason}`;
  const error = getTextError(host, links, id);
  if (error) return error;
  applyBatch(host, () => {
    const typed = new Map(links.map((link) => [link.source, link]));
    for (const old of getPredecessors(host, id)) {
      const link = typed.get(String(old.from));
      typed.delete(String(old.from));
      if (!link) applyUnlink(host, old);
      else if (!isSame(host, old, link)) {
        const { source, target, ...changes } = link;
        // The lag is the typed one, also when the text gives none.
        const kept = { ...old };
        delete kept.lag;
        delete kept.lagUnit;
        delete kept.lagMode;
        const next = { ...kept, ...changes, from: source, to: target };
        applyRelink(host, old, next);
      }
    }
    for (const { source, target, ...link } of typed.values())
      applyLink(host, { ...link, from: source, to: target }, { isUser: true });
  });
  return undefined;
}

/** An input over the cell, with the error under it. */
function openText(host: WarGanttChart, cell: HTMLElement, id: string): void {
  const fmt = new GanttFormat(host.languageTag);
  const name = getData(host).model.byId.get(id)!.task.name;
  const text = cell.querySelector<HTMLElement>('.text');
  const input = host.ownerDocument.createElement('input');
  input.className = 'cell-editor';
  const written = formatNotation(host, id);
  input.value = written;
  input.setAttribute('aria-label', `${fmt.text('DependsOn')}, ${name}`);
  const note = host.ownerDocument.createElement('span');
  note.id = 'link-error';
  note.className = 'link-tip';
  note.hidden = true;
  let isClosed = false;
  const close = () => {
    isClosed = true;
    input.remove();
    note.remove();
    if (text) text.hidden = false;
  };
  const save = () => {
    // Text left as it was is not an edit.
    const isTyped = input.value.trim() !== written;
    const error = isTyped ? applyNotation(host, id, input.value) : undefined;
    note.textContent = error ?? '';
    note.hidden = !error;
    if (error) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
    if (error) input.setAttribute('aria-describedby', note.id);
    if (error) handleAnnounce(host, error);
    return !error;
  };
  input.addEventListener('keydown', (event) => {
    event.stopPropagation();
    if (event.key !== 'Enter' && event.key !== 'Escape') return;
    event.preventDefault();
    if (event.key === 'Enter' && !save()) return;
    close();
    cell.focus({ preventScroll: true });
  });
  input.addEventListener('blur', () => {
    if (isClosed) return;
    // Text that cannot be applied is dropped: the links stay as they were.
    save();
    close();
  });
  if (text) text.hidden = true;
  cell.append(input, note);
  input.focus();
}

/** Opens the text box on a predecessors cell; false for any other place. */
export function openPredecessorText(
  host: WarGanttChart,
  cell: HTMLElement,
): boolean {
  const column = computePanes(host).columns[Number(cell.dataset['col'])];
  const id = cell.closest<HTMLElement>('.row')?.dataset['id'];
  const node = getData(host).model.byId.get(id ?? '');
  if (!host.predecessorsColumn || column?.field !== 'predecessors')
    return false;
  if (!node || !getCellKind(host, node, column) || host.readOnlyLinks)
    return false;
  if (!cell.querySelector('input')) openText(host, cell, node.id);
  return true;
}

/** Enter or a double click on the cell; before the chart's own keys. */
export function createPredecessorText(host: WarGanttChart): void {
  const handle = (event: Event) => {
    const origin = event.composedPath()[0] as HTMLElement;
    const cell = origin.closest?.<HTMLElement>('[data-col]');
    if (!cell || origin.tagName === 'INPUT') return;
    const isEnter = (event as KeyboardEvent).key === 'Enter';
    if (event.type === 'keydown' && !isEnter) return;
    if (!openPredecessorText(host, cell)) return;
    event.preventDefault();
    event.stopPropagation();
  };
  host.renderRoot.addEventListener('keydown', handle, true);
  host.renderRoot.addEventListener('dblclick', handle, true);
}
