import type { Example } from '../../lib/examples.js';
import { mountTreeDemo } from './_demo/tree-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  defineWarGrid,
  type WarGridColumn,
  type WarGridElement,
} from '@warlockcode/warui-core';

defineWarGrid();

const treeColumns: WarGridColumn<any>[] = [
  { id: 'name', header: 'Name', width: 320 },
  { id: 'owner', header: 'Owner', width: 160 },
  { id: 'size', header: 'Size', width: 120, aggregate: 'sum' },
];
const panel = target.appendChild(document.createElement('div'));
const addLog = (label = 'Event log', _title?: string) => {
  const list = panel.appendChild(document.createElement('ol'));
  list.setAttribute('aria-label', label);
  return {
    element: list,
    add: (message: string) =>
      (list.appendChild(document.createElement('li')).textContent = message),
    clear: () => list.replaceChildren(),
    get size() {
      return list.children.length;
    },
  };
};
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'Organization';
warGrid.rowData = [
  {
    id: 'archive',
    name: 'Archive',
    owner: 'Ada',
    size: 0,
    folder: true,
  },
];
warGrid.columns = treeColumns;
warGrid.treeData = {
  getParentId: (row: any) => row.parentId,
  defaultExpandedLevel: 1,
  childPageSize: 25,
  isRowExpandable: (row) => row.folder === true,
  loadChildren: (_row, page) => {
    log?.add(
      \`offset \${page.offset}, limit \${page.limit}, sort \${page.sort.map((s) => s.columnId).join() || 'none'}\`,
    );
    return Promise.resolve({
      total: 10000,
      rows: Array.from({ length: page.limit }, (_, i) => ({
        id: \`f\${page.offset + i}\`,
        name: \`File \${page.offset + i + 1}\`,
        owner: 'Bruno',
        size: (page.offset + i) % 40,
      })),
    });
  },
};
target.append(warGrid, panel);
const log = addLog('Page requests');
warGrid.treeApi!.expandRow('archive');
`;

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
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
    {
      kind: 'Option',
      name: 'loadChildren(row, {offset, limit})',
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
    {
      kind: 'Option',
      name: "childPagingMode ('loadMoreRow' | 'infinite')",
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
    {
      kind: 'Option',
      name: 'childTotalCount',
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
  ],
  sources: gridSources(snippet),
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
