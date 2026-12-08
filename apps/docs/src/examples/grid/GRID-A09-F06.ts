import { initialSortModel } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountSortDemo, sortSamples, sortColumns } from './_demo/sort-demo.js';

const source =
  "const initial = initialSortModel([\n  { id: 'amount', initialSort: 'desc', initialSortIndex: 1 },\n  { id: 'priority', initialSort: 'asc', initialSortIndex: 0 },\n]);\nconst { sort, demo } = mountSortDemo(target, sortSamples, sortColumns);\nsort.setSortModel(initial);\ndemo.button('Restore initial sort', () => sort.setSortModel(initial));\ndemo.button('Clear sort', () => sort.clearSort());";

export default {
  featureId: 'GRID-A09-F06',
  title: 'Initial Sort State from Configuration',
  description:
    'A grid can render already sorted by declaring the sort in the configuration. The sort can be set per column with a direction and priority, or through a top-level sortModel. The initial sort is applied before the first paint, so the user never sees the unsorted order flash on screen.',
  expectedBehavior:
    'The grid opens sorted by Priority and then Amount descending.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'initialSortModel',
      description:
        'Builds the first model from initialSort and initialSortIndex.',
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
    const initial = initialSortModel([
      { id: 'amount', initialSort: 'desc', initialSortIndex: 1 },
      { id: 'priority', initialSort: 'asc', initialSortIndex: 0 },
    ]);
    const { sort, demo } = mountSortDemo(target, sortSamples, sortColumns);
    sort.setSortModel(initial);
    demo.button('Restore initial sort', () => sort.setSortModel(initial));
    demo.button('Clear sort', () => sort.clearSort());
  },
} satisfies Example;
