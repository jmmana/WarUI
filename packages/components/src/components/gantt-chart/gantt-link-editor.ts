/** The small form that gives a link another type, lag or unit. */
import { readLinkType } from '@warlockcode/warui-core/gantt/graph';
import { applyRelink } from './gantt-link-commit.js';
import { GanttFormat } from './gantt-format.js';
import { getLinkId } from './gantt-link-id.js';
import { isLinkOpen } from './gantt-link-rules.js';
import { setPartMessages } from './gantt-part-messages.js';
import { createEditorBox, type EditorFields } from './gantt-link-editor-box.js';
import type { WarGanttDependency, WarGanttLinkType } from './gantt-types.js';
import type { WarGanttChart } from './war-gantt-chart.js';

setPartMessages();

interface Open {
  link: WarGanttDependency;
  box: HTMLElement;
}

const editors = new WeakMap<WarGanttChart, Open>();

/** Takes the form away; `isDone` gives the focus back to the chart. */
export function closeLinkEditor(host: WarGanttChart, isDone = false): void {
  const open = editors.get(host);
  if (!open) return;
  editors.delete(host);
  if (isDone)
    host.renderRoot
      .querySelector<HTMLElement>('.root')!
      .focus({ preventScroll: true });
  open.box.remove();
}

/** Before each picture: a link that is gone, or locked, closes its form. */
export function syncLinkEditor(host: WarGanttChart): void {
  const open = editors.get(host);
  if (!open) return;
  const isKept =
    host.dependencies.includes(open.link) &&
    !host.readonly &&
    !host.readOnlyLinks;
  if (!isKept) closeLinkEditor(host, true);
}

/** Saves what the form says; words of what is wrong keep it open. */
function applyForm(
  host: WarGanttChart,
  old: WarGanttDependency,
  { type, lag, unit, error }: EditorFields,
): void {
  const fmt = new GanttFormat(host.languageTag);
  const days = Number(lag.value.trim() || 0);
  const isNumber = Number.isInteger(days);
  lag.setAttribute('aria-invalid', String(!isNumber));
  if (!isNumber) {
    error.textContent = fmt.text('BadLag');
    return lag.focus();
  }
  const next = {
    ...old,
    type: type.value as WarGanttLinkType,
    lag: days,
    lagUnit: unit.value as 'hour' | 'day' | 'week',
  };
  if (applyRelink(host, old, next)) return closeLinkEditor(host, true);
  error.textContent = fmt.text('LinkNotSaved');
}

/** `openLinkEditor()`: false when the link cannot be edited. */
export function applyLinkEditor(host: WarGanttChart, id: string): boolean {
  const mode = host.linkEditor ?? 'popover';
  const link = host.dependencies.find((item) => getLinkId(host, item) === id);
  if (mode === 'none' || !link || host.readonly || !isLinkOpen(host, link))
    return false;
  closeLinkEditor(host);
  const current = readLinkType(link.type) ?? 'FS';
  const box = createEditorBox(host, link, current, mode, {
    save: (fields) => applyForm(host, link, fields),
    cancel: () => closeLinkEditor(host, true),
  });
  editors.set(host, { link, box });
  host.renderRoot.querySelector('.root')!.append(box);
  box.querySelector('select')!.focus();
  return true;
}
