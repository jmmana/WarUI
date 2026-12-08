import type { Example } from '../../lib/examples.js';
import { mountSortDemo, sortSamples, sortColumns } from './_demo/sort-demo.js';

const source =
  "const { sort, demo } = mountSortDemo(target, sortSamples, sortColumns, {\n  maxSortColumns: 3,\n});\ndemo.button('Add Priority', () => sort.sortColumn('priority', true));\ndemo.button('Add Amount', () => sort.sortColumn('amount', true));\ndemo.button('Clear sort', () => sort.clearSort());";

export default {
  featureId: 'GRID-A09-F03',
  title: 'Multi-Column Sorting with Modifier Key',
  description:
    'Holding a modifier key while clicking a header adds that column to the existing sort instead of replacing it. Rows are ordered by the first sorted column, and ties are broken by the next sorted column in priority order. The modifier key is configurable. Developers can also enable multi-sort without any modifier key.',
  expectedBehavior:
    'Shift+click adds a column to the sort and shows its priority. With Always multi-sort on, a plain click adds too. A fourth key is dropped.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'alwaysMultiSort',
      description: 'Every click adds to the sort.',
    },
    {
      kind: 'Option',
      name: 'maxSortColumns',
      description: 'Upper limit of sort keys.',
    },
    {
      kind: 'Method',
      name: 'sortColumn',
      description: 'Programmatic header activation.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const { sort, demo } = mountSortDemo(target, sortSamples, sortColumns, {
      maxSortColumns: 3,
    });
    demo.button('Add Priority', () => sort.sortColumn('priority', true));
    demo.button('Add Amount', () => sort.sortColumn('amount', true));
    demo.button('Clear sort', () => sort.clearSort());
  },
} satisfies Example;
