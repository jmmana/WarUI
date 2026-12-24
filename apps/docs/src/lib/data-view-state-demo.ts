/** What the DATA-A12 examples share: the rows, the columns and the small controls. */
import type { WarDataView } from '@warlockcode/warui';

const TEAMS = ['Design', 'Sales', 'Support', 'Platform'];

export function getEmployees(count: number) {
  return Array.from({ length: count }, (_, id) => ({
    id,
    name: `Employee ${String(id + 1).padStart(3, '0')}`,
    team: TEAMS[id % TEAMS.length]!,
    salary: 40000 + ((id * 977) % 60000),
  }));
}

export function setTable(view: WarDataView, rows: Record<string, unknown>[]): void {
  view.keyField = 'id';
  view.selectionMode = 'multiple';
  view.rowColumns = Object.keys(rows[0]!).map((field) => ({
    field,
    header: field[0]!.toUpperCase() + field.slice(1),
  }));
  view.sortOptions = view.rowColumns.map(({ field }) => ({ field }));
  view.data = rows;
}

/** A labelled control placed before the list. */
export function createField(view: WarDataView, label: string, control: HTMLElement): void {
  const wrapper = view.ownerDocument.createElement('label');
  wrapper.append(`${label} `, control);
  view.before(wrapper);
}

export function createSelect(view: WarDataView, label: string, values: string[]): HTMLSelectElement {
  const select = view.ownerDocument.createElement('select');
  for (const value of values) select.add(new Option(value, value));
  createField(view, label, select);
  return select;
}

export function createToggle(view: WarDataView, label: string, checked = false): HTMLInputElement {
  const input = view.ownerDocument.createElement('input');
  input.type = 'checkbox';
  input.checked = checked;
  createField(view, label, input);
  return input;
}

/** A group of radios under a legend; `value` reads the checked one. */
export function createRadios(view: WarDataView, legend: string, values: string[], change: () => void) {
  const doc = view.ownerDocument;
  const set = doc.createElement('fieldset');
  const title = doc.createElement('legend');
  title.textContent = legend;
  set.append(title);
  const name = `${legend}-${Math.random().toString(36).slice(2)}`;
  for (const value of values) {
    const label = doc.createElement('label');
    const input = doc.createElement('input');
    Object.assign(input, { type: 'radio', name, value, checked: value === values[0] });
    input.addEventListener('change', change);
    label.append(input, ` ${value} `);
    set.append(label);
  }
  view.before(set);
  return () => set.querySelector<HTMLInputElement>('input:checked')!.value;
}

/** A read-only, labelled area of text under the list. */
export function createPreview(view: WarDataView, label: string): HTMLPreElement {
  const area = view.ownerDocument.createElement('pre');
  area.setAttribute('role', 'region');
  area.setAttribute('aria-label', label);
  area.tabIndex = 0;
  area.style.cssText = 'max-height:14rem;overflow:auto;white-space:pre-wrap';
  view.after(area);
  return area;
}
