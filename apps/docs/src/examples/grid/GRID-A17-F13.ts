import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import { mountTreeDemo } from './_demo/tree-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  defineWarGrid,
  type WarGridElement,
} from '@warlockcode/warui-core';

defineWarGrid();

const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'Orders';
warGrid.rowData = [
  { id: 'o1', parentId: undefined, name: 'Order 1' },
  { id: 'o2', parentId: undefined, name: 'Order 2' },
];
warGrid.columns = [{ id: 'name', header: 'Order', width: 320 }];
warGrid.treeData = { getParentId: (row: any) => row.parentId };
// One child grid per open panel, with its own columns and sorting.
warGrid.detail = {
  height: 230,
  render(container, { rowId }) {
    const child = document.createElement('war-grid') as WarGridElement<any>;
    child.label = \`Lines of \${rowId}\`;
    child.height = 140;
    child.rowData = Array.from({ length: 12 }, (_, i) => ({ id: i, task: \`Task \${i + 1}\`, hours: (i * 5) % 9 }));
    child.columns = [
      { id: 'task', field: 'task', header: 'Task', width: 220, sortable: true },
      { id: 'hours', field: 'hours', header: 'Hours', width: 120, sortable: true },
    ];
    container.append(child);
    return { destroy: () => child.remove() };
  },
};
target.append(warGrid);
`;

export default {
  featureId: 'GRID-A17-F13',
  title: 'Master-detail with nested grids',
  description:
    'A detail panel can host a full child WarGrid with its own columns, sorting, filtering and selection, bound to the master row. Nesting can go several levels deep, and the parent can reach child grid APIs. This covers classic order and order-line views.',
  expectedBehavior:
    'Each detail holds its own grid with independent sorting. The child grid is destroyed when its detail closes.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'masterDetail',
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
    {
      kind: 'Option',
      name: 'detailGridOptions',
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
    {
      kind: 'Option',
      name: 'getDetailRowData(params)',
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
    {
      kind: 'Option',
      name: 'getDetailGridApi(rowId)',
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const children = new Map<string, () => number>();
    const { demo } = mountTreeDemo(target, {
      detail: {
        height: 230,
        render(container, { rowId }) {
          const child = mountGridDemo(container, {
            label: `Tasks of ${rowId}`,
            data: Array.from({ length: 12 }, (_, i) => ({
              id: i,
              task: `Task ${i + 1}`,
              hours: (i * 5) % 9,
            })),
            columns: [
              {
                id: 'task',
                field: 'task',
                header: 'Task',
                width: 220,
                sortable: true,
              },
              {
                id: 'hours',
                field: 'hours',
                header: 'Hours',
                width: 120,
                sortable: true,
              },
            ],
            height: 140,
            hideStatus: true,
          });
          children.set(rowId, () => child.grid.getRowCount());
          return {
            destroy() {
              children.delete(rowId);
              child.destroy();
            },
          };
        },
      },
    });
    const out = demo.output('Open child grids', '0');
    demo.button('Count child grids', () => (out.value = String(children.size)));
  },
} satisfies Example;
