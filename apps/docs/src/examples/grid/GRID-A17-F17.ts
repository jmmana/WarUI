import type { Example } from '../../lib/examples.js';
import { mountTreeDemo } from './_demo/tree-demo.js';

const source =
  "import { mountTreeDemo } from './_demo/tree-demo.js';\n\n    const { kit, demo } = mountTreeDemo(target, {\n      tree: {\n        rows: [{ id: 'archive', name: 'Archive', owner: 'Ada', size: 0, folder: true }],\n        defaultExpandedLevel: 1,\n        childPageSize: 25,\n        isRowExpandable: (row) => row.folder === true,\n        loadChildren: (_row, page) => {\n          log?.add(`offset ${page.offset}, limit ${page.limit}, sort ${page.sort.map((s) => s.columnId).join() || 'none'}`);\n          return Promise.resolve({\n            total: 10000,\n            rows: Array.from({ length: page.limit }, (_, i) => ({ id: `f${page.offset + i}`, name: `File ${page.offset + i + 1}`, owner: 'Bruno', size: (page.offset + i) % 40 })),\n          });\n        },\n      },\n    });\n    const log = demo.log('Page requests');\n    kit.expandRow('archive');";

export default {
  featureId: 'GRID-A17-F17',
  title: 'Paged children for very large sibling sets',
  description:
    "For nodes with thousands of children, only the first page is loaded, followed by a 'Load more' row or infinite loading within the node. This keeps lazy trees responsive when one folder holds 100,000 entries.",
  expectedBehavior:
    'The archive has 10,000 files and loads 25 at a time with a Load more row, which works with Enter.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'childPageSize',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'loadChildren(row, {offset, limit})',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: "childPagingMode ('loadMoreRow' | 'infinite')",
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'childTotalCount',
      description: 'Specified surface; shown here with the headless kit.',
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
    const { kit, demo } = mountTreeDemo(target, {
      tree: {
        rows: [
          {
            id: 'archive',
            name: 'Archive',
            owner: 'Ada',
            size: 0,
            folder: true,
          },
        ],
        defaultExpandedLevel: 1,
        childPageSize: 25,
        isRowExpandable: (row) => row.folder === true,
        loadChildren: (_row, page) => {
          log?.add(
            `offset ${page.offset}, limit ${page.limit}, sort ${page.sort.map((s) => s.columnId).join() || 'none'}`,
          );
          return Promise.resolve({
            total: 10000,
            rows: Array.from({ length: page.limit }, (_, i) => ({
              id: `f${page.offset + i}`,
              name: `File ${page.offset + i + 1}`,
              owner: 'Bruno',
              size: (page.offset + i) % 40,
            })),
          });
        },
      },
    });
    const log = demo.log('Page requests');
    kit.expandRow('archive');
  },
} satisfies Example;
