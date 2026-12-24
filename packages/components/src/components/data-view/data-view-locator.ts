/**
 * Page object of WarDataView for Playwright. It depends on no Playwright
 * package: it takes a locator of one `war-data-view`, which may sit in an
 * iframe or in the shadow root of another element. Locators are built from
 * `data-testid` only, and every action waits until the list is settled.
 *
 * Tested with @playwright/test 1.65.1 in Chromium, Firefox and WebKit.
 */
import { formatTestId } from './testids.js';
import type { WarDataViewKey } from './types.js';
import type { WarDataView } from './war-data-view.js';

/** The part of a Playwright `Locator` the page object uses. */
export interface DataViewRootLocator<TLocator> {
  locator(selector: string): TLocator;
  // Loose on purpose: Playwright's own generic signature has to be assignable to it.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  evaluate(run: (element: any, argument: any) => unknown, argument: unknown): Promise<unknown>;
}

/** The part of a Playwright `Locator` an action needs. */
export interface DataViewItemLocator {
  click(): Promise<unknown>;
  fill(value: string): Promise<unknown>;
}

/** The locators and actions of one list. */
export interface DataViewLocator<TLocator> {
  row(key: WarDataViewKey): TLocator;
  /** A cell of an item; `content` in the layouts without columns. */
  cell(key: WarDataViewKey, field?: string): TLocator;
  sortBy(field: string, direction?: 'asc' | 'desc'): Promise<void>;
  /** Writes in the search field of the list, which must be `searchable`. */
  filter(text: string): Promise<void>;
  /** Clicks the selection checkbox of each item. */
  selectRows(keys: readonly WarDataViewKey[]): Promise<void>;
  /** Scrolls a virtualized list to an item and returns its locator. */
  scrollToRow(key: WarDataViewKey): Promise<TLocator>;
  waitForSettled(): Promise<void>;
}

/** What `createDataViewLocator` may be told. */
export interface DataViewLocatorOptions {
  /** The `testIdPrefix` of the list; `wdv` when not set. */
  prefix?: string;
}

/** What one action asks of the element, in the page. */
type PageStep =
  | { kind: 'settle'; prefix: string }
  | { kind: 'sort'; field: string; direction: 'asc' | 'desc' }
  | { kind: 'scroll'; key: WarDataViewKey };

/** Runs in the page, so it uses nothing from outside its body. */
async function handlePageStep(node: unknown, step: PageStep): Promise<unknown> {
  await customElements.whenDefined('war-data-view');
  const element = node as WarDataView;
  if (step.kind === 'sort') element.setSort({ field: step.field, direction: step.direction });
  if (step.kind === 'scroll') await element.scrollToItemKey(step.key);
  if (step.kind === 'settle') {
    element.testIds = 'on';
    if (step.prefix !== 'wdv') element.testIdPrefix = step.prefix;
  }
  return element.whenSettled();
}

/** Returns the page object of the list `root` points to. */
export function createDataViewLocator<TLocator extends DataViewItemLocator>(
  root: DataViewRootLocator<TLocator>,
  { prefix = 'wdv' }: DataViewLocatorOptions = {},
): DataViewLocator<TLocator> {
  const getByTestId = (rest: string): TLocator => root.locator(`[data-testid="${prefix}-${rest}"]`);
  const applyStep = async (step: PageStep): Promise<void> => {
    await root.evaluate(handlePageStep, step);
  };
  const waitForSettled = (): Promise<void> => applyStep({ kind: 'settle', prefix });
  const row = (key: WarDataViewKey): TLocator => getByTestId(`row-${formatTestId(String(key))}`);
  return {
    row,
    cell: (key, field = 'content') => getByTestId(`cell-${formatTestId(String(key))}-${formatTestId(field)}`),
    async sortBy(field, direction = 'asc') {
      await waitForSettled();
      await applyStep({ kind: 'sort', field, direction });
    },
    async filter(text) {
      await waitForSettled();
      await getByTestId('search-input').fill(text);
      await waitForSettled();
    },
    async selectRows(keys) {
      await waitForSettled();
      for (const key of keys) {
        await getByTestId(`select-${formatTestId(String(key))}`).click();
        await waitForSettled();
      }
    },
    async scrollToRow(key) {
      await waitForSettled();
      await applyStep({ kind: 'scroll', key });
      return row(key);
    },
    waitForSettled,
  };
}
