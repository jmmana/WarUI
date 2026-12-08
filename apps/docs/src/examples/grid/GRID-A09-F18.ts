import { createRowSorter, sortTreeRows } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountSortDemo } from './_demo/sort-demo.js';

const source =
  "const nodes = Array.from({ length: 40 }, (_, i) => ({\n  id: i + 1,\n  parent: i < 5 ? null : (i % 5) + 1,\n  name: `${i < 5 ? 'Folder' : 'file'} ${(i * 17) % 40}`,\n}));\nconst sorter = createRowSorter<(typeof nodes)[number]>((row, id) => row[id as 'id'], { collatorOptions: { numeric: true } });\nconst levels = new Map<number, number>();\nmountSortDemo(target, nodes, [\n  { id: 'name', header: 'Name', field: 'name', width: 260, valueFormatter: (value, row) => `${'· '.repeat(levels.get(row.id) ?? 0)}${String(value)}` },\n  { id: 'id', header: 'Id', field: 'id' },\n], {}, {\n  getRows: (g) =>\n    sortTreeRows(nodes, {\n      getId: (n) => n.id,\n      getParentId: (n) => n.parent,\n      foldersFirst: true,\n      sortSiblings: (rows) => sorter(rows, g.getSortModel()),\n    }).map(({ row, level }) => {\n      levels.set(row.id, level);\n      return row;\n    }),\n});";

export default {
  featureId: 'GRID-A09-F18',
  title: 'Sorting Tree Data Hierarchically',
  description:
    'For tree data, sorting reorders siblings within each parent and never moves a child to a different parent. Optional rules keep folders before files, or apply the sort to selected levels only.',
  expectedBehavior:
    'Children never leave their folder; folders come before files.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'sortTreeRows',
      description: 'Sorts siblings under each parent, depth first.',
    },
    {
      kind: 'Option',
      name: 'foldersFirst',
      description: 'Nodes with children come first.',
    },
    {
      kind: 'Option',
      name: 'treeSortLevels',
      description: 'Levels that are sorted.',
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
    const nodes = Array.from({ length: 40 }, (_, i) => ({
      id: i + 1,
      parent: i < 5 ? null : (i % 5) + 1,
      name: `${i < 5 ? 'Folder' : 'file'} ${(i * 17) % 40}`,
    }));
    const sorter = createRowSorter<(typeof nodes)[number]>(
      (row, id) => row[id as 'id'],
      { collatorOptions: { numeric: true } },
    );
    const levels = new Map<number, number>();
    mountSortDemo(
      target,
      nodes,
      [
        {
          id: 'name',
          header: 'Name',
          field: 'name',
          width: 260,
          valueFormatter: (value, row) =>
            `${'· '.repeat(levels.get(row.id) ?? 0)}${String(value)}`,
        },
        { id: 'id', header: 'Id', field: 'id' },
      ],
      {},
      {
        getRows: (g) =>
          sortTreeRows(nodes, {
            getId: (n) => n.id,
            getParentId: (n) => n.parent,
            foldersFirst: true,
            sortSiblings: (rows) => sorter(rows, g.getSortModel()),
          }).map(({ row, level }) => {
            levels.set(row.id, level);
            return row;
          }),
      },
    );
  },
} satisfies Example;
