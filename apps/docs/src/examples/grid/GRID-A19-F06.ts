import { pageAfterDataChange } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountPageDemo, pageRows } from './_demo/page-demo.js';

const source =
  "let policy: 'first' | 'keep' = 'keep';\nconst { grid, pager, demo, update } = mountPageDemo(target, { paging: { paginationPageSize: 25 } });\nconst settle = () => {\n  pager.goToPage(pageAfterDataChange(policy, pager.getPageIndex(), grid.getRowCount(), pager.getPageSize()));\n  update();\n};\ngrid.on('sortChanged', settle);\ndemo.select('After a change', [['keep', 'Keep page'], ['first', 'First page']], (value) => (policy = value as 'keep'));\ndemo.button('Last page', () => {\n  pager.last();\n  update();\n});\ndemo.button('Remove 100 rows', () => {\n  grid.setRows(pageRows.slice(0, Math.max(0, grid.getRowCount() - 100)));\n  settle();\n});";

export default {
  featureId: 'GRID-A19-F06',
  title: 'Pagination with sort, filter and data updates',
  description:
    'Defines how the current page reacts when sorting, filtering or row transactions change the dataset. Users should never land on an empty or confusing page after data changes.',
  expectedBehavior:
    'Sorting returns to page 1 with the first policy; removing rows never leaves an empty page.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'pageAfterDataChange',
      description: 'Page to show after a data change.',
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
    let policy: 'first' | 'keep' = 'keep';
    const { grid, pager, demo, update } = mountPageDemo(target, {
      paging: { paginationPageSize: 25 },
    });
    const settle = () => {
      pager.goToPage(
        pageAfterDataChange(
          policy,
          pager.getPageIndex(),
          grid.getRowCount(),
          pager.getPageSize(),
        ),
      );
      update();
    };
    grid.on('sortChanged', settle);
    demo.select(
      'After a change',
      [
        ['keep', 'Keep page'],
        ['first', 'First page'],
      ],
      (value) => (policy = value as 'keep'),
    );
    demo.button('Last page', () => {
      pager.last();
      update();
    });
    demo.button('Remove 100 rows', () => {
      grid.setRows(pageRows.slice(0, Math.max(0, grid.getRowCount() - 100)));
      settle();
    });
  },
} satisfies Example;
