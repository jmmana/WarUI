import { createGrid, createOverlay } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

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
    const doc = target.ownerDocument;
    const grid = createGrid<Order>({
      batching: 'sync',
      rows: [],
      columns: columnIds.map((id) => ({ id, field: id })),
      getRowId: (row) => row.id,
    });
    const message = doc.createElement('input');
    message.type = 'text';
    message.value = 'No rows to show';
    const messageLabel = doc.createElement('label');
    messageLabel.append('No-rows message ', message);
    const suppress = doc.createElement('input');
    suppress.type = 'checkbox';
    const suppressLabel = doc.createElement('label');
    suppressLabel.append(suppress, ' suppressNoRowsOverlay');
    const filter = doc.createElement('input');
    filter.type = 'text';
    const filterLabel = doc.createElement('label');
    filterLabel.append('Quick filter ', filter);
    const table = doc.createElement('table');
    table.setAttribute('aria-label', 'Orders');
    const status = doc.createElement('div');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    status.setAttribute('aria-label', 'Overlay');
    status.style.cssText = 'text-align:center;overflow-wrap:anywhere';

    const show = () => {
      status.textContent = overlay.getOverlayText();
    };
    const overlay = createOverlay(grid, {
      overlayNoRowsText: message.value,
      onOverlayChanged: show,
    });
    const renderTable = () => {
      const head = doc.createElement('tr');
      for (const id of columnIds) {
        const th = doc.createElement('th');
        const button = action(doc, id, () => {
          grid.setSort([{ columnId: id, direction: 'asc' }]);
        });
        button.setAttribute('aria-label', `Sort by ${id}`);
        th.append(button);
        head.append(th);
      }
      const body = grid.getVisibleRows().map((row) => {
        const tr = doc.createElement('tr');
        for (const id of columnIds) {
          const td = doc.createElement('td');
          td.textContent = String(row[id]);
          tr.append(td);
        }
        return tr;
      });
      table.replaceChildren(head, ...body);
    };
    grid.subscribe((state) => state.version, renderTable);
    message.addEventListener('input', () => {
      overlay.setOverlayNoRowsText(message.value);
      show();
    });
    suppress.addEventListener('change', () => {
      overlay.setSuppressNoRowsOverlay(suppress.checked);
      show();
    });
    filter.addEventListener('input', () => {
      grid.setPipeline(
        filter.value
          ? { filterText: { columnId: 'name', text: filter.value } }
          : {},
      );
      show();
    });
    target.append(
      action(doc, 'Load 5 rows', () =>
        grid.setRows(
          Array.from({ length: 5 }, (_, i) => ({
            id: i + 1,
            name: `Order ${i + 1}`,
            total: 10 * (i + 1),
          })),
        ),
      ),
      action(doc, 'Clear all rows', () => grid.setRows([])),
      messageLabel,
      suppressLabel,
      filterLabel,
      table,
      status,
    );
    renderTable();
    show();
  },
} satisfies Example;
