import type { Example } from '../../lib/examples.js';
import { mountSortDemo, sortSamples, sortColumns } from './_demo/sort-demo.js';

const source =
  "let byId = false;\nconst { sort, demo } = mountSortDemo(target, sortSamples, sortColumns, {\n  sortTieBreaker: (a, b) => (byId ? b.id - a.id : 0),\n});\nsort.sortColumn('priority');\ndemo.toggle('Tie-break by id descending', false, (on) => {\n  byId = on;\n  sort.refreshSort();\n  demo.refresh();\n});";

export default {
  featureId: 'GRID-A09-F13',
  title: 'Stable Sort Guarantee and Deterministic Tie-Breaking',
  description:
    'Client-side sorting is guaranteed to be stable. Rows that compare as equal keep their previous relative order. An optional final tie-breaker, such as row ID, makes the order fully deterministic across reloads. This matters for multi-step sorts done one column at a time, and for reproducible exports.',
  expectedBehavior:
    'Rows with equal priority keep their original order, or are ordered by descending id when the tie breaker is on.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'sortTieBreaker',
      description: 'Orders rows that are equal on every key.',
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
    let byId = false;
    const { sort, demo } = mountSortDemo(target, sortSamples, sortColumns, {
      sortTieBreaker: (a, b) => (byId ? b.id - a.id : 0),
    });
    sort.sortColumn('priority');
    demo.toggle('Tie-break by id descending', false, (on) => {
      byId = on;
      sort.refreshSort();
      demo.refresh();
    });
  },
} satisfies Example;
