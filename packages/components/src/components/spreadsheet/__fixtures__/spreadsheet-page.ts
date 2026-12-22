/** A mounted spreadsheet and the events its tests send. */
import '../full.js';
import type {
  WarSpreadsheet,
  WarSpreadsheetChangeDetail,
  WarWorkbook,
} from '../war-spreadsheet.js';

export const book = (): WarWorkbook => ({
  sheets: [
    {
      name: 'Sales',
      cells: {
        A1: 'Item',
        B1: 'Amount',
        A2: 'pear',
        B2: 2,
        A3: 'apple',
        B3: 5,
        B4: '=SUM(B2:B3)',
        C1: { v: 'locked', locked: true },
        D1: { v: '<img src=x onerror=alert(1)>', note: 'check this' },
      },
    },
    { name: 'Summary', cells: { A1: '=Sales!B4*2' } },
  ],
});

export async function mount(
  props: Partial<WarSpreadsheet> = {},
  attributes = '',
) {
  document.body.innerHTML = `<war-spreadsheet ${attributes}></war-spreadsheet>`;
  const element = document.body.querySelector('war-spreadsheet')!;
  Object.assign(element, { value: book(), ...props });
  await element.updateComplete;
  return element;
}
export const $ = <T extends HTMLElement = HTMLElement>(
  element: WarSpreadsheet,
  selector: string,
) => element.shadowRoot!.querySelector<T>(selector)!;
export const grid = (element: WarSpreadsheet) => $(element, '[role=grid]');
export const cell = (element: WarSpreadsheet, row: number, column: number) =>
  $(element, `#c-${row}-${column}`);
export const press = async (
  element: WarSpreadsheet,
  key: string,
  init: KeyboardEventInit = {},
  target: HTMLElement = grid(element),
) => {
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    composed: true,
    cancelable: true,
    ...init,
  });
  target.dispatchEvent(event);
  await element.updateComplete;
  return event;
};
export const type = async (element: WarSpreadsheet, text: string) => {
  const editor = $<HTMLTextAreaElement>(element, '.editor');
  editor.value = text;
  editor.dispatchEvent(new Event('input'));
  await press(element, 'Enter', {}, editor);
};
export const changes = (element: WarSpreadsheet) => {
  const seen: WarSpreadsheetChangeDetail[] = [];
  element.addEventListener('war-change', (e) =>
    seen.push((e as CustomEvent<WarSpreadsheetChangeDetail>).detail),
  );
  return seen;
};
export const clipboard = (element: WarSpreadsheet, name: string, data = {}) => {
  const store: Record<string, string> = { ...data };
  const event = new Event(name, { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'clipboardData', {
    value: {
      setData: (kind: string, text: string) => (store[kind] = text),
      getData: (kind: string) => store[kind] ?? '',
    },
  });
  grid(element).dispatchEvent(event);
  return store;
};
