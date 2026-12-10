import type { WarCalendarEventInput } from '@warlockcode/warui';

/** Small DOM helpers shared by the WarCalendar live examples. */

export function action(
  doc: Document,
  label: string,
  run: () => void,
): HTMLButtonElement {
  const button = doc.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.addEventListener('click', run);
  return button;
}

export function toggle(
  doc: Document,
  label: string,
  checked: boolean,
  change: (checked: boolean) => void,
): HTMLLabelElement {
  const input = doc.createElement('input');
  input.type = 'checkbox';
  input.checked = checked;
  input.addEventListener('change', () => change(input.checked));
  const wrapper = doc.createElement('label');
  wrapper.append(input, ` ${label}`);
  return wrapper;
}

export function eventLog(doc: Document): {
  element: HTMLOListElement;
  write(message: string): void;
} {
  const element = doc.createElement('ol');
  element.setAttribute('aria-label', 'Event log');
  return {
    element,
    write(message) {
      const item = doc.createElement('li');
      item.textContent = message;
      element.append(item);
      while (element.children.length > 20) element.firstElementChild?.remove();
    },
  };
}

export function slider(
  doc: Document,
  label: string,
  min: number,
  max: number,
  value: number,
  change: (value: number) => void,
  step = 1,
): HTMLLabelElement {
  const input = doc.createElement('input');
  input.type = 'range';
  input.min = String(min);
  input.max = String(max);
  input.step = String(step);
  input.value = String(value);
  const text = doc.createElement('output');
  text.textContent = String(value);
  input.addEventListener('input', () => {
    text.textContent = input.value;
    change(Number(input.value));
  });
  const wrapper = doc.createElement('label');
  wrapper.append(`${label} `, input, ' ', text);
  return wrapper;
}

export function choice(
  doc: Document,
  label: string,
  values: readonly string[],
  value: string,
  change: (value: string) => void,
): HTMLLabelElement {
  const select = doc.createElement('select');
  for (const item of values)
    select.append(new Option(item, item, false, item === value));
  select.addEventListener('change', () => change(select.value));
  const wrapper = doc.createElement('label');
  wrapper.append(`${label} `, select);
  return wrapper;
}

/** Number field; an empty field reports `null`. */
export function numberField(
  doc: Document,
  label: string,
  value: number | null,
  change: (value: number | null) => void,
): HTMLLabelElement {
  const input = doc.createElement('input');
  input.type = 'number';
  input.value = value === null ? '' : String(value);
  input.addEventListener('input', () =>
    change(input.value === '' ? null : Number(input.value)),
  );
  const wrapper = doc.createElement('label');
  wrapper.append(`${label} `, input);
  return wrapper;
}

export function readout(
  doc: Document,
  label: string,
): { element: HTMLElement; set(text: string): void } {
  const element = doc.createElement('p');
  const value = doc.createElement('output');
  element.append(`${label}: `, value);
  return {
    element,
    set(text) {
      value.textContent = text;
    },
  };
}

/** A box the user can drag to resize; the calendar inside follows it. */
export function resizableBox(
  doc: Document,
  width: number,
  height: number,
): HTMLDivElement {
  const box = doc.createElement('div');
  box.style.cssText = `resize:both;overflow:auto;border:1px dashed currentColor;box-sizing:border-box;inline-size:${width}px;block-size:${height}px;max-inline-size:100%`;
  return box;
}

/** Events placed around today so every example shows data in the current month. */
export function sampleEvents(): WarCalendarEventInput[] {
  const now = new Date();
  const day = (offset: number, time = ''): string => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    return time ? `${iso}T${time}` : iso;
  };
  return [
    { id: 'e1', title: 'Standup', start: day(0, '09:00'), end: day(0, '09:30') },
    { id: 'e2', title: 'Design review', start: day(0, '09:15'), end: day(0, '10:30') },
    { id: 'e3', title: 'Lunch', start: day(0, '12:00'), end: day(0, '13:00') },
    { id: 'e4', title: 'Offsite', start: day(1), end: day(4) },
    { id: 'e5', title: 'Holiday', start: day(2) },
    { id: 'e6', title: 'Planning', start: day(1, '14:00'), end: day(1, '15:30') },
    { id: 'e7', title: 'Release', start: day(-2, '16:00'), end: day(-2, '17:00') },
    { id: 'e8', title: 'Retro', start: day(2, '11:00'), end: day(2, '12:00') },
  ];
}

/** Creates and mounts a calendar inside `target`. */
export function mountCalendar<T extends { mount(): void }>(
  doc: Document,
  target: HTMLElement,
  create: (host: HTMLElement) => T,
): { host: HTMLElement; calendar: T } {
  const host = doc.createElement('div');
  const calendar = create(host);
  calendar.mount();
  target.append(host);
  return { host, calendar };
}

/** A text area that applies parsed JSON on a button press and reports parse errors. */
export function jsonEditor(
  doc: Document,
  label: string,
  value: unknown,
  apply: (parsed: unknown) => void,
): HTMLElement {
  const area = doc.createElement('textarea');
  area.rows = 8;
  area.cols = 60;
  area.setAttribute('aria-label', label);
  area.value = JSON.stringify(value, null, 2);
  const status = doc.createElement('p');
  status.setAttribute('aria-live', 'polite');
  const button = action(doc, 'Apply', () => {
    try {
      apply(JSON.parse(area.value));
      status.textContent = '';
    } catch (error) {
      status.textContent = `Invalid JSON: ${(error as Error).message}`;
    }
  });
  const wrapper = doc.createElement('div');
  wrapper.append(area, button, status);
  return wrapper;
}
