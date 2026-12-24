import type { WarDataView } from '@warlockcode/warui';

/** One recorded step: the page object line and what it does to the list. */
export interface ReplayStep {
  code: string;
  run(element: WarDataView): void | Promise<void>;
}

export const REPLAY_SCENARIOS: Readonly<Record<string, readonly ReplayStep[]>> =
  {
    'sort and select': [
      {
        code: "await grid.sortBy('price', 'desc')",
        run: (element) =>
          element.setSort({ field: 'price', direction: 'desc' }),
      },
      {
        code: 'await grid.selectRows([2, 3])',
        run: (element) => {
          element.selectItem(2);
          element.selectItem(3);
        },
      },
    ],
    filter: [
      {
        code: "await grid.filter('apple')",
        run: (element) => element.setSearch('apple', 'user'),
      },
      {
        code: "await grid.filter('')",
        run: (element) => element.setSearch('', 'user'),
      },
    ],
  };

/** The page object call that finds the element with a test ID. */
export function getLocatorCode(testId: string): string {
  const [, kind, key, field] = testId.split('-');
  const value = (text: string): string =>
    /^\d+$/.test(text) ? text : `'${text}'`;
  if (kind === 'row' && key) return `grid.row(${value(key)})`;
  if (kind === 'select' && key) return `grid.selectRows([${value(key)}])`;
  if (kind === 'cell' && key)
    return `grid.cell(${value(key)}, '${field ?? 'content'}')`;
  return `page.locator('[data-testid="${testId}"]')`;
}
