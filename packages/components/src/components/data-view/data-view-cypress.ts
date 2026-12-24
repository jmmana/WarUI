/**
 * Cypress commands of WarDataView, with no dependency on Cypress: pass it its
 * own `Cypress` and `cy`. The queries stay retryable (`cy.get().shadow().find()`)
 * and each command first waits until the list is settled. Every command takes
 * `{ root, prefix }` for a page with several lists.
 *
 * | Cypress command | Playwright page object |
 * | --- | --- |
 * | `cy.dataViewRow(key)` | `grid.row(key)` |
 * | `cy.dataViewCell(key, field)` | `grid.cell(key, field)` |
 * | `cy.dataViewRowByName(name)` | `page.getByRole('row', { name })` |
 * | `cy.dataViewSortBy(field, direction)` | `grid.sortBy(field, direction)` |
 * | `cy.dataViewFilter(text)` | `grid.filter(text)` |
 * | `cy.dataViewSelectRows(keys)` | `grid.selectRows(keys)` |
 * | `cy.dataViewScrollToRow(key)` | `grid.scrollToRow(key)` |
 * | `cy.dataViewWaitForSettled()` | `grid.waitForSettled()` |
 *
 * For TypeScript, add to a declaration file of the test project:
 * `declare global { namespace Cypress { interface Chainable extends DataViewCypressCommands<Chainable> {} } }`
 */
import { formatTestId } from './testids.js';
import type { WarDataViewKey } from './types.js';
import type { WarDataView } from './war-data-view.js';

/** Which list a command talks to. */
export interface DataViewCommandOptions {
  /** Selector of the list; `war-data-view` when not set. */
  root?: string;
  /** Its `testIdPrefix`; `wdv` when not set. */
  prefix?: string;
}

/** The commands, as `cy` has them once registered. */
export interface DataViewCypressCommands<TChain> {
  dataViewRow(key: WarDataViewKey, options?: DataViewCommandOptions): TChain;
  dataViewCell(key: WarDataViewKey, field?: string, options?: DataViewCommandOptions): TChain;
  dataViewRowByName(name: string, options?: DataViewCommandOptions): TChain;
  dataViewSortBy(field: string, direction?: 'asc' | 'desc', options?: DataViewCommandOptions): TChain;
  dataViewFilter(text: string, options?: DataViewCommandOptions): TChain;
  dataViewSelectRows(keys: readonly WarDataViewKey[], options?: DataViewCommandOptions): TChain;
  dataViewScrollToRow(key: WarDataViewKey, options?: DataViewCommandOptions): TChain;
  dataViewWaitForSettled(options?: DataViewCommandOptions): TChain;
}

/** The part of a Cypress chain the commands use. */
export interface DataViewCypressChain {
  get(selector: string): DataViewCypressChain;
  shadow(): DataViewCypressChain;
  find(selector: string): DataViewCypressChain;
  contains(selector: string, text: string): DataViewCypressChain;
  then(run: (subject: ArrayLike<Element>) => unknown): DataViewCypressChain;
  click(): DataViewCypressChain;
  clear(): DataViewCypressChain;
  type(text: string): DataViewCypressChain;
}

/** The `Cypress` and `cy` of the test runner. */
export interface DataViewCypress {
  Cypress: {
    // Loose on purpose: each command has its own arguments.
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    Commands: { add(name: string, run: (...parameters: any[]) => unknown): void };
  };
  cy: Pick<DataViewCypressChain, 'get'>;
}

/** Turns the test IDs on, waits until the list is settled and yields the list. */
function getSettled(cy: DataViewCypress['cy'], { root = 'war-data-view', prefix = 'wdv' }: DataViewCommandOptions, act?: (element: WarDataView) => unknown): DataViewCypressChain {
  return cy.get(root).then(async (subject) => {
    const element = subject[0] as WarDataView;
    element.testIds = 'on';
    if (prefix !== 'wdv') element.testIdPrefix = prefix;
    await element.whenSettled();
    if (act) {
      await act(element);
      await element.whenSettled();
    }
    return subject;
  });
}

const getSelector = (rest: string, { prefix = 'wdv' }: DataViewCommandOptions): string => `[data-testid="${prefix}-${rest}"]`;

/** Registers the commands of the data view. */
export function createDataViewCommands({ Cypress, cy }: DataViewCypress): void {
  const getByTestId = (rest: string, options: DataViewCommandOptions) => getSettled(cy, options).shadow().find(getSelector(rest, options));
  const getSegment = (value: WarDataViewKey): string => formatTestId(String(value));
  const commands: DataViewCypressCommands<unknown> = {
    dataViewRow: (key, options = {}) => getByTestId(`row-${getSegment(key)}`, options),
    dataViewCell: (key, field = 'content', options = {}) => getByTestId(`cell-${getSegment(key)}-${getSegment(field)}`, options),
    dataViewRowByName: (name, options = {}) => getSettled(cy, options).shadow().contains('[role="row"]', name),
    dataViewSortBy: (field, direction = 'asc', options = {}) => getSettled(cy, options, (element) => element.setSort({ field, direction })),
    dataViewFilter(text, options = {}) {
      const input = getByTestId('search-input', options).clear();
      if (text) input.type(text);
      return getSettled(cy, options);
    },
    dataViewSelectRows(keys, options = {}) {
      for (const key of keys) getByTestId(`select-${getSegment(key)}`, options).click();
      return getSettled(cy, options);
    },
    dataViewScrollToRow(key, options = {}) {
      getSettled(cy, options, (element) => element.scrollToItemKey(key));
      return getByTestId(`row-${getSegment(key)}`, options);
    },
    dataViewWaitForSettled: (options = {}) => getSettled(cy, options),
  };
  for (const [name, run] of Object.entries(commands)) Cypress.Commands.add(name, run as (...parameters: unknown[]) => unknown);
}
