import type { Example } from '../../lib/examples.js';
import { mountSortDemo, sortSamples, sortColumns } from './_demo/sort-demo.js';

const source =
  "let stale = (_: unknown) => false;\nconst { grid, sort, demo } = mountSortDemo(target, sortSamples, sortColumns, { resortOnChange: 'defer' }, {\n  cellClass: (row) => (stale(row) ? 'changed' : undefined),\n});\nstale = (row) => sort.getStaleRows().has(row as (typeof sortSamples)[number]);\nsort.sortColumn('amount');\ndemo.button('Change first row amount', () => {\n  const [first] = sort.rows();\n  if (first) grid.setRows(grid.getVisibleRows().map((r) => (r === first ? { ...r, amount: 999 } : r)));\n  demo.refresh();\n});\ndemo.button('Re-sort', () => {\n  sort.refreshSort();\n  demo.refresh();\n});";

export default {
  featureId: 'GRID-A09-F20',
  title: 'Re-Sorting on Data Changes and Edits',
  description:
    'When data changes, the grid can re-sort immediately, defer the re-sort, or never re-sort, so that rows do not jump away while the user is editing them. A changed row whose position is stale is highlighted.',
  expectedBehavior:
    'With defer, a changed amount is highlighted but the row does not move until Re-sort.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'resortOnChange',
      description: 'immediate, defer or never.',
    },
    { kind: 'Method', name: 'refreshSort', description: 'Re-sorts now.' },
    {
      kind: 'Method',
      name: 'getStaleRows',
      description: 'Rows that may be out of place.',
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
    let stale = (_: unknown) => false;
    const { grid, sort, demo } = mountSortDemo(
      target,
      sortSamples,
      sortColumns,
      { resortOnChange: 'defer' },
      {
        cellClass: (row) => (stale(row) ? 'changed' : undefined),
      },
    );
    stale = (row) =>
      sort.getStaleRows().has(row as (typeof sortSamples)[number]);
    sort.sortColumn('amount');
    demo.button('Change first row amount', () => {
      const [first] = sort.rows();
      if (first)
        grid.setRows(
          grid
            .getVisibleRows()
            .map((r) => (r === first ? { ...r, amount: 999 } : r)),
        );
      demo.refresh();
    });
    demo.button('Re-sort', () => {
      sort.refreshSort();
      demo.refresh();
    });
  },
} satisfies Example;
