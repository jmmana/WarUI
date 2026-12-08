import { createGrid, createOverlay } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

interface Order {
  id: number;
  name: string;
  total: number;
}

const source = `const api = createGrid({ rows: [], columns });
const overlay = createOverlay(api, {
  overlayNoRowsText: 'No orders yet',
  onOverlayChanged: ({ type }) => render(type),
});
api.setRows(orders);`;

const columnIds = ['name', 'total'] as const;

export default {
  featureId: 'GRID-A03-F03',
  title: 'Empty state overlay',
  description:
    'Show a no-rows or no-match overlay when the grid has nothing to display.',
  expectedBehavior:
    'The overlay appears whenever the displayed row count is zero and disappears when rows exist. Filtering out every row shows the no-match text. Headers stay focusable.',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createOverlay',
      description: 'Derives the overlay type from a grid.',
    },
    {
      kind: 'Option',
      name: 'suppressNoRowsOverlay',
      description: 'Never show the empty overlays.',
    },
    {
      kind: 'Callback',
      name: 'onOverlayChanged',
      description: 'Fires with the new and previous overlay type.',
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
    const grid = createGrid<Order>({
      batching: 'sync',
      rows: [],
      columns: columnIds.map((id) => ({
        id,
        field: id,
        header: id,
        width: 200,
      })),
      getRowId: (row) => row.id,
      defaultColDef: { sortable: true },
    });
    const demo = mountGridDemo(target, {
      grid,
      label: 'Orders',
      selection: 'none',
      height: 260,
    });
    const status = demo.output('Overlay', '', 'Overlay');
    const show = () => {
      status.value = overlay.getOverlayText();
    };
    const overlay = createOverlay(grid, {
      overlayNoRowsText: 'No rows to show',
      onOverlayChanged: show,
    });
    demo.button('Load 5 rows', () =>
      grid.setRows(
        Array.from({ length: 5 }, (_, i) => ({
          id: i + 1,
          name: `Order ${i + 1}`,
          total: 10 * (i + 1),
        })),
      ),
    );
    demo.button('Clear all rows', () => grid.setRows([]));
    const message = demo.input(
      'No-rows message',
      { type: 'text', value: 'No rows to show' },
      (text) => {
        overlay.setOverlayNoRowsText(text);
        show();
      },
    );
    message.value = 'No rows to show';
    demo.toggle('suppressNoRowsOverlay', false, (on) => {
      overlay.setSuppressNoRowsOverlay(on);
      show();
    });
    demo.input('Quick filter', { type: 'text' }, (text) => {
      grid.setPipeline(text ? { filterText: { columnId: 'name', text } } : {});
      show();
    });
    show();
  },
} satisfies Example;
