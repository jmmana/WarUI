import type { Example } from '../../lib/examples.js';
import { mountSortDemo, sortSamples, sortColumns } from './_demo/sort-demo.js';

const source =
  "const rank: Record<string, number> = { High: 0, Medium: 1, Low: 2 };\nconst { sort } = mountSortDemo(target, sortSamples, sortColumns, {\n  rules: {\n    priority: {\n      comparator: ({ valueA, valueB }) => (rank[String(valueA)] ?? 9) - (rank[String(valueB)] ?? 9),\n    },\n  },\n});\nsort.sortColumn('priority');";

export default {
  featureId: 'GRID-A09-F08',
  title: 'Custom Comparator per Column',
  description:
    'Developers can supply a comparator function for a column. The function receives both values, both row nodes and the sort direction, which allows domain-specific ordering. A typical example is ordering a severity column as Critical > High > Medium > Low instead of alphabetically. The comparator is always written for ascending order; the grid inverts the result for descending order.',
  expectedBehavior:
    'Priority sorts High, Medium, Low instead of alphabetically.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'rules.comparator',
      description: 'Receives both values, both rows and the direction.',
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
    const rank: Record<string, number> = { High: 0, Medium: 1, Low: 2 };
    const { sort } = mountSortDemo(target, sortSamples, sortColumns, {
      rules: {
        priority: {
          comparator: ({ valueA, valueB }) =>
            (rank[String(valueA)] ?? 9) - (rank[String(valueB)] ?? 9),
        },
      },
    });
    sort.sortColumn('priority');
  },
} satisfies Example;
