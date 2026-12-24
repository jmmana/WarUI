/** The fields of the link form, its buttons and the keys inside it. */
import { GanttFormat } from './gantt-format.js';
import { getData } from './gantt-state.js';
import type { WarGanttDependency, WarGanttLinkType } from './gantt-types.js';
import type { WarGanttChart } from './war-gantt-chart.js';

export interface EditorFields {
  type: HTMLSelectElement;
  lag: HTMLInputElement;
  unit: HTMLSelectElement;
  error: HTMLElement;
}

interface EditorActions {
  save: (fields: EditorFields) => void;
  cancel: () => void;
}

const UNITS = { hour: 'UnitHour', day: 'UnitDay', week: 'UnitWeek' };

function renderSelect(
  owner: Document,
  choices: readonly (readonly [string, string])[],
  value: string,
): HTMLSelectElement {
  const select = owner.createElement('select');
  for (const [key, text] of choices) {
    const option = owner.createElement('option');
    option.value = key;
    option.textContent = text;
    select.append(option);
  }
  select.value = value;
  return select;
}

/** The three fields, each under its name. */
function renderFields(
  host: WarGanttChart,
  link: WarGanttDependency,
  current: WarGanttLinkType,
  fmt: GanttFormat,
): EditorFields {
  const owner = host.ownerDocument;
  const kinds = [...new Set([...host.linkTypes, current])];
  const type = renderSelect(
    owner,
    kinds.map((kind) => [kind, fmt.text(kind)] as const),
    current,
  );
  const lag = owner.createElement('input');
  lag.inputMode = 'numeric';
  lag.value = String(link.lag ?? 0);
  const unit = renderSelect(
    owner,
    Object.entries(UNITS).map(([key, name]) => [key, fmt.text(name)] as const),
    link.lagUnit ?? 'day',
  );
  const error = owner.createElement('p');
  error.id = 'link-editor-error';
  error.setAttribute('role', 'alert');
  lag.setAttribute('aria-describedby', error.id);
  return { type, lag, unit, error };
}

/** Tab stays inside the form; Escape cancels it. */
function handleKey(
  box: HTMLElement,
  event: KeyboardEvent,
  cancel: () => void,
): void {
  event.stopPropagation();
  if (event.key === 'Escape') return cancel();
  if (event.key !== 'Tab') return;
  const stops = [...box.querySelectorAll<HTMLElement>('select, input, button')];
  const at = stops.indexOf(event.composedPath()[0] as HTMLElement);
  const next = at + (event.shiftKey ? -1 : 1);
  if (next >= 0 && next < stops.length) return;
  event.preventDefault();
  stops.at(event.shiftKey ? -1 : 0)!.focus();
}

/** The form of one link, ready to be put on the chart. */
export function createEditorBox(
  host: WarGanttChart,
  link: WarGanttDependency,
  current: WarGanttLinkType,
  mode: 'popover' | 'dialog',
  { save, cancel }: EditorActions,
): HTMLElement {
  const owner = host.ownerDocument;
  const fmt = new GanttFormat(host.languageTag);
  const { byId } = getData(host).model;
  const name = (id: unknown) => byId.get(String(id))?.task.name ?? '';
  const box = owner.createElement('form');
  box.className = `link-editor ${mode}`;
  box.noValidate = true;
  box.setAttribute('role', 'dialog');
  if (mode === 'dialog') box.setAttribute('aria-modal', 'true');
  const ends = { from: name(link.from), to: name(link.to) };
  box.setAttribute('aria-label', fmt.text('EditLink', ends));
  const fields = renderFields(host, link, current, fmt);
  for (const [key, field] of [
    ['EditType', fields.type],
    ['EditLag', fields.lag],
    ['EditUnit', fields.unit],
  ] as const) {
    const label = owner.createElement('label');
    label.append(fmt.text(key), field);
    box.append(label);
  }
  box.append(fields.error);
  for (const [key, kind] of [
    ['Save', 'submit'],
    ['Cancel', 'button'],
  ] as const) {
    const button = owner.createElement('button');
    button.type = kind;
    button.textContent = fmt.text(key);
    if (kind === 'button') button.addEventListener('click', cancel);
    box.append(button);
  }
  box.addEventListener('submit', (event) => {
    event.preventDefault();
    save(fields);
  });
  box.addEventListener('keydown', (event) => handleKey(box, event, cancel));
  // A press in the form is not a press on the chart.
  box.addEventListener('pointerdown', (event) => event.stopPropagation());
  return box;
}
