import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import { mountTreeDemo } from './_demo/tree-demo.js';

const source =
  "import { mountGridDemo } from './_demo/index.js';\nimport { mountTreeDemo } from './_demo/tree-demo.js';\n\n    const children = new Map<string, () => number>();\n    const { demo } = mountTreeDemo(target, {\n      detail: {\n        height: 230,\n        render(container, { rowId }) {\n          const child = mountGridDemo(container, {\n            label: `Tasks of ${rowId}`,\n            data: Array.from({ length: 12 }, (_, i) => ({ id: i, task: `Task ${i + 1}`, hours: (i * 5) % 9 })),\n            columns: [\n              { id: 'task', field: 'task', header: 'Task', width: 220, sortable: true },\n              { id: 'hours', field: 'hours', header: 'Hours', width: 120, sortable: true },\n            ],\n            height: 140,\n            hideStatus: true,\n          });\n          children.set(rowId, () => child.grid.getRowCount());\n          return {\n            destroy() {\n              children.delete(rowId);\n              child.destroy();\n            },\n          };\n        },\n      },\n    });\n    const out = demo.output('Open child grids', '0');\n    demo.button('Count child grids', () => (out.value = String(children.size)));";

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
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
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
