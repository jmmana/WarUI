import { vi, expect } from 'vitest';
import { WarDateTimePicker } from '../war-date-time-picker.js';

/** An inline picker of March 2024, drawn. */
export async function create(props: Record<string, unknown> = {}, host: ParentNode = document.body) {
  const el = new WarDateTimePicker();
  Object.assign(el, {
    mode: 'date',
    lang: 'en-US',
    locale: 'en-US',
    display: 'inline',
    timeZone: 'UTC',
    viewDate: Date.UTC(2024, 2, 1),
    ...props,
  });
  host.append(el);
  await el.updateComplete;
  await vi.waitFor(() => expect(el.shadowRoot!.querySelector('[data-cell]')).not.toBeNull());
  return el;
}

export const getCell = (el: WarDateTimePicker, day: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(`[data-day="${day}"]`)!;
export const getCells = (el: WarDateTimePicker) => [
  ...el.shadowRoot!.querySelectorAll<HTMLElement>('[data-cell]'),
];

export async function handleClick(el: WarDateTimePicker, target: string | number, init: MouseEventInit = {}) {
  const cell = typeof target === 'number' ? getCells(el)[target]! : getCell(el, target);
  cell.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true, detail: 1, ...init }));
  await el.updateComplete;
}

export function getEvents(el: WarDateTimePicker, name: string) {
  const seen: Record<string, unknown>[] = [];
  el.addEventListener(`war-${name}`, (e) => seen.push((e as CustomEvent<Record<string, unknown>>).detail));
  return seen;
}

export const getSelectedCells = (el: WarDateTimePicker) =>
  getCells(el).filter((c) => c.getAttribute('aria-selected') === 'true');
