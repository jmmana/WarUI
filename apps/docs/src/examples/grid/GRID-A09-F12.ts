import type { Example } from '../../lib/examples.js';
import { mountSortDemo, sortSamples, sortColumns } from './_demo/sort-demo.js';

const source =
  "const { sort } = mountSortDemo(target, sortSamples, sortColumns, {\n  rules: {\n    file: { sortValueGetter: (row) => Number(row.file.slice(4)) },\n    due: { sortValueGetter: (row) => row.due.getTime() },\n  },\n});\nsort.sortColumn('file');";

export default {
  featureId: 'GRID-A09-F12',
  title: 'Sort by Accessor Different from Displayed Value',
  description:
    "A column can show formatted text while sorting by a different underlying value. For example, the column displays 'Mar 2024' but sorts by a timestamp, or displays a user's full name but sorts by surname. sortValueGetter defines the value used for sorting, independently of the display value and of valueFormatter.",
  expectedBehavior:
    'Due shows month and year but sorts by the full timestamp; File sorts by its number.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'rules.sortValueGetter',
      description: 'Value to sort by when it differs from the displayed one.',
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
    const { sort } = mountSortDemo(target, sortSamples, sortColumns, {
      rules: {
        file: { sortValueGetter: (row) => Number(row.file.slice(4)) },
        due: { sortValueGetter: (row) => row.due.getTime() },
      },
    });
    sort.sortColumn('file');
  },
} satisfies Example;
