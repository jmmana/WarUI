import {
  getActiveGridCount,
  mountGrid,
  type MountedGrid,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

type Row = { id: number; name: string; price: number; stock: number };

const source = `import { mountGrid } from '@warlockcode/warui-core';
const mounted = mountGrid(document.getElementById('grid'), { columns, rowData });
mounted.updateConfig({ columns: columns.slice(0, 3) });
mounted.destroy(); // idempotent
mounted.getGrid(); // throws GRID_DESTROYED`;

const columns = [
  { id: 'id', field: 'id' as const },
  { id: 'name', field: 'name' as const },
  { id: 'price', field: 'price' as const },
  { id: 'stock', field: 'stock' as const },
];

export default {
  featureId: 'GRID-A02-F02',
  title: 'Vanilla ES module mount and destroy',
  description:
    'Mount a grid into a container with no framework and destroy it without leaks.',
  expectedBehavior:
    'Mount renders the grid. Destroy removes its DOM and listeners and the counter returns to 0. API calls after destroy report GRID_DESTROYED.',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'mountGrid',
      description: 'Mounts a grid into a container and returns a MountedGrid.',
    },
    {
      kind: 'Method',
      name: 'destroy',
      description: 'Releases DOM and listeners. Safe to call twice.',
    },
    {
      kind: 'Method',
      name: 'isDestroyed',
      description: 'Reports the destroyed state without throwing.',
    },
    {
      kind: 'Method',
      name: 'updateConfig',
      description: 'Merges columns or rowData and re-renders.',
    },
    {
      kind: 'Error',
      name: 'GridDestroyedError',
      description: 'Has code GRID_DESTROYED.',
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
    const doc = target.ownerDocument;
    const container = doc.createElement('div');
    const counter = doc.createElement('output');
    counter.setAttribute('role', 'status');
    counter.setAttribute('aria-label', 'Instance counter');
    const alert = doc.createElement('p');
    alert.setAttribute('role', 'alert');
    const rowData: Row[] = Array.from({ length: 100 }, (_, i) => ({
      id: i + 1,
      name: `Product ${i + 1}`,
      price: 5 + (i % 25),
      stock: i % 10,
    }));
    let mounted: MountedGrid<Row> | undefined;
    let withStock = true;
    const count = () => {
      counter.value = `Active grids: ${getActiveGridCount()}`;
    };
    const guard = (run: () => void) => {
      try {
        alert.textContent = '';
        run();
      } catch (error) {
        alert.textContent = error instanceof Error ? error.message : 'Failed';
      }
      count();
    };
    const mount = () => {
      mounted = mountGrid<Row>(container, {
        columns: withStock ? columns : columns.slice(0, 3),
        rowData,
      });
      mounted.getRoot().setAttribute('aria-label', 'Mounted grid');
    };
    target.append(
      action(doc, 'Mount', () => guard(mount)),
      action(doc, 'Destroy', () => guard(() => mounted?.destroy())),
      action(doc, 'Remount 10x', () =>
        guard(() => {
          for (let i = 0; i < 10; i++) {
            mounted?.destroy();
            mount();
          }
        }),
      ),
      action(doc, 'Update config (toggle a column)', () =>
        guard(() => {
          withStock = !withStock;
          mounted?.updateConfig({
            columns: withStock ? columns : columns.slice(0, 3),
          });
        }),
      ),
      counter,
      alert,
      container,
    );
    guard(mount);
  },
} satisfies Example;
