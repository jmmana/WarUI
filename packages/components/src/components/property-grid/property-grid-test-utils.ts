import './full.js';
import type { WarPropertyGrid } from './war-property-grid.js';

/** Puts a grid in the page. */
export async function createGrid(
  props: Partial<WarPropertyGrid> = {},
  markup = '<war-property-grid></war-property-grid>',
): Promise<WarPropertyGrid> {
  document.body.innerHTML = markup;
  const grid = document.querySelector('war-property-grid')!;
  Object.assign(grid, props);
  await grid.updateComplete;
  return grid;
}

/** The shadow root of a grid. */
export const getRoot = (grid: WarPropertyGrid) => grid.shadowRoot!;

/** The visible rows. */
export const getRows = (grid: WarPropertyGrid) => [
  ...getRoot(grid).querySelectorAll<HTMLElement>('[data-row]'),
];

/** The names of the visible rows. */
export const getLabels = (grid: WarPropertyGrid) =>
  getRows(grid).map((row) =>
    row.querySelector('.label, span[dir]')!.textContent.trim(),
  );

/** The row of a path. */
export function getRow(grid: WarPropertyGrid, ...path: string[]): HTMLElement {
  const id = JSON.stringify(path);
  return getRows(grid).find((r) => r.dataset.row === id)!;
}

/** The input of a row. */
export const getEditor = (grid: WarPropertyGrid, ...path: string[]) =>
  getRow(grid, ...path).querySelector<HTMLInputElement>('[part="editor"]')!;

/** Types a value and commits it. */
export async function setEditorValue(
  grid: WarPropertyGrid,
  input: HTMLInputElement,
  value: string,
): Promise<void> {
  input.value = value;
  input.dispatchEvent(new Event('change'));
  await grid.updateComplete;
}

/** Sends a key to an element. */
export async function emitKey(
  grid: WarPropertyGrid,
  target: Element,
  key: string,
  init: KeyboardEventInit = {},
): Promise<void> {
  target.dispatchEvent(
    new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      composed: true,
      cancelable: true,
      ...init,
    }),
  );
  await grid.updateComplete;
}

/** The category headings, top to bottom. */
export const getHeadings = (grid: Parameters<typeof getRoot>[0]) =>
  [...getRoot(grid).querySelectorAll('[part="category"] .heading')].map((one) =>
    one.textContent.trim(),
  );

/** Two categories out of alphabetical order, and one row without any. */
export const groupedDescriptors = [
  { key: 'a', category: 'Zoo', order: 2 },
  { key: 'b', category: 'Art' },
  { key: 'c', category: 'Zoo', order: -1.5 },
  { key: 'd', category: '  ' },
];
