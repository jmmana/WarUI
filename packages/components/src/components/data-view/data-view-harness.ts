/**
 * Unit test harness of WarDataView. It finds elements by `data-testid` only
 * (and by role and accessible name in `getRowByName`), and every method waits
 * until the list is settled. The application registers the component; the
 * harness takes an element that exists.
 *
 * Compatibility: Vitest with happy-dom, Vitest with jsdom, node:test with happy-dom.
 */
import { formatTestId } from './testids.js';
import type { WarDataView } from './war-data-view.js';
import type { WarDataViewKey } from './types.js';

/** What a list shows now. */
export interface DataViewHarnessState {
  /** `data-testid` of the rendered items, in order. */
  rows: string[];
  selectedKeys: WarDataViewKey[];
  searchText: string;
  sort: ReturnType<WarDataView['getSort']>;
  loadState: WarDataView['loadState'];
}

/** The queries and actions of one list. */
export interface DataViewHarness {
  /** The item of a key. A virtualized item outside the window is not in the tree: it throws, see `scrollToRow`. */
  getRow(key: WarDataViewKey): Promise<HTMLElement>;
  /** A cell of an item; `content` in the layouts without columns. */
  getCell(key: WarDataViewKey, field?: string): Promise<HTMLElement>;
  /** The first rendered item whose accessible name, or text, holds `name`. */
  getRowByName(name: string): Promise<HTMLElement>;
  sortBy(field: string, direction?: 'asc' | 'desc'): Promise<void>;
  /** Clicks the selection checkbox of an item, or selects it when the list draws none. */
  selectRow(key: WarDataViewKey): Promise<void>;
  /** Writes in the search field of the list, which must be `searchable`. */
  typeInFilter(text: string): Promise<void>;
  scrollToRow(key: WarDataViewKey): Promise<HTMLElement>;
  whenSettled(): Promise<{ error: boolean }>;
  getState(): Promise<DataViewHarnessState>;
}

const getPrefix = (element: WarDataView): string => element.testIdPrefix || 'wdv';

/** The element with a test ID, after the list settled. */
async function getByTestId(element: WarDataView, rest: string): Promise<HTMLElement> {
  await element.whenSettled();
  const selector = `[data-testid="${getPrefix(element)}-${rest}"]`;
  const found = element.shadowRoot?.querySelector<HTMLElement>(selector);
  if (!found) throw new Error(`createDataViewHarness: the list has no element ${selector}`);
  return found;
}

const getRows = (element: WarDataView): HTMLElement[] => [
  ...(element.shadowRoot?.querySelectorAll<HTMLElement>(`[data-testid^="${getPrefix(element)}-row-"]`) ?? []),
];

/** The first rendered item whose accessible name, or text, holds `name`. */
async function getNamedRow(element: WarDataView, name: string): Promise<HTMLElement> {
  await element.whenSettled();
  const found = getRows(element).find((row) => (row.getAttribute('aria-label') ?? row.textContent ?? '').includes(name));
  if (!found) throw new Error(`createDataViewHarness: no rendered item is named "${name}"`);
  return found;
}

/** Selects an item the way a user does, when the list shows a checkbox. */
async function setRowSelected(element: WarDataView, key: WarDataViewKey): Promise<void> {
  await getByTestId(element, `row-${formatTestId(String(key))}`);
  const box = element.shadowRoot?.querySelector<HTMLElement>(`[data-testid="${getPrefix(element)}-select-${formatTestId(String(key))}"]`);
  if (box) box.click();
  else element.selectItem(key);
  await element.whenSettled();
}

/** Writes in the search field and waits for the matches. */
async function setFilterText(element: WarDataView, text: string): Promise<void> {
  const input = (await getByTestId(element, 'search-input')) as HTMLInputElement;
  input.value = text;
  input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  await element.whenSettled();
}

/** Returns the harness of a list, with its test IDs turned on. */
export async function createDataViewHarness(element: WarDataView): Promise<DataViewHarness> {
  element.testIds = 'on';
  await element.whenSettled();
  const getRow = (key: WarDataViewKey) => getByTestId(element, `row-${formatTestId(String(key))}`);
  return {
    getRow,
    getCell: (key, field = 'content') => getByTestId(element, `cell-${formatTestId(String(key))}-${formatTestId(field)}`),
    getRowByName: (name) => getNamedRow(element, name),
    async sortBy(field, direction = 'asc') {
      element.setSort({ field, direction });
      await element.whenSettled();
    },
    selectRow: (key) => setRowSelected(element, key),
    typeInFilter: (text) => setFilterText(element, text),
    async scrollToRow(key) {
      await element.scrollToItemKey(key);
      return getRow(key);
    },
    whenSettled: () => element.whenSettled(),
    async getState() {
      await element.whenSettled();
      return {
        rows: getRows(element).map((row) => row.getAttribute('data-testid')!),
        selectedKeys: [...element.selectedKeys],
        searchText: element.searchText,
        sort: element.getSort(),
        loadState: element.loadState,
      };
    },
  };
}
