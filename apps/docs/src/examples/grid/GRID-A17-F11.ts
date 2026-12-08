import { createGrid, createRowDetail } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import { positionOf } from './_demo/cells.js';

const source = `const detail = createRowDetail(grid, {
  detailRowTemplate: (row) => row.notes,
  singleDetailExpanded: true,
});
detail.toggleDetail('1');`;

interface Order {
  id: number;
  customer: string;
  status: string;
  address: string;
  notes: string;
}

const orders: Order[] = [
  {
    id: 1,
    customer: 'Ada',
    status: 'shipped',
    address: 'Calle 1, Bogotá',
    notes: 'Leave at reception',
  },
  {
    id: 2,
    customer: 'Lin',
    status: 'pending',
    address: 'Carrera 5, Medellín',
    notes: 'Call before delivery',
  },
  {
    id: 3,
    customer: 'Sam',
    status: 'cancelled',
    address: 'Avenida 9, Cali',
    notes: 'Customer cancelled',
  },
];

export default {
  featureId: 'GRID-A17-F11',
  title: 'Expandable row detail template',
  description: 'Expand an order row to see its shipping details.',
  expectedBehavior:
    'Clicking the toggle shows a full-width panel under the row. In accordion mode opening one panel closes the others. Cancelled orders show no toggle when the disable option is on.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'createRowDetail',
      description: 'Adds expandable row details to a grid.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },

  render(target) {
    const doc = target.ownerDocument;
    const grid = createGrid<Order>({
      batching: 'sync',
      rows: orders,
      columns: [
        { id: 'detail', header: 'Detail', width: 90 },
        { id: 'id', field: 'id', header: 'Order', width: 100 },
        { id: 'customer', field: 'customer', header: 'Customer' },
        { id: 'status', field: 'status', header: 'Status' },
      ],
      getRowId: (row) => row.id,
    });
    let onRowClick = false;
    let single = false;
    let variant = 'fields';
    let disableCancelled = false;
    let detail: ReturnType<typeof build> | undefined;
    const demo = mountGridDemo<Order>(target, {
      grid,
      label: 'Orders',
      height: 220,
      selection: 'none',
      editable: [],
      renderCell: (host, row, columnId) => {
        if (columnId !== 'detail') return false;
        const id = String(row.id);
        if (!detail?.isDetailExpandable(id)) return true;
        const aria = detail.getToggleAria(id);
        const button = doc.createElement('button');
        button.type = 'button';
        button.className = 'wgd-btn';
        button.textContent = aria.expanded ? '−' : '+';
        button.setAttribute('aria-label', aria.label);
        button.setAttribute('aria-expanded', String(aria.expanded));
        button.setAttribute('aria-controls', aria.controls);
        button.addEventListener('click', (event) => {
          event.stopPropagation();
          detail?.toggleDetail(id);
          demo.view.gridElement
            .querySelector<HTMLElement>(`[aria-controls="${aria.controls}"]`)
            ?.focus();
        });
        button.addEventListener('keydown', (event) => event.stopPropagation());
        host.append(button);
        return true;
      },
    });
    const regions = demo.box('Row detail');
    const paint = () => {
      demo.refresh();
      for (const child of [...regions.children].slice(1)) child.remove();
      for (const row of grid.getVisibleRows()) {
        const region = detail?.getDetailElement(String(row.id));
        if (region) regions.append(region);
      }
    };
    function build() {
      return createRowDetail(grid, {
        expandDetailOnRowClick: onRowClick,
        singleDetailExpanded: single,
        isRowDetailExpandable: (row) =>
          !(disableCancelled && row.status === 'cancelled'),
        rowLabel: (_row, id) => `Order ${id}`,
        detailRowRenderer: ({ row, container }) => {
          if (variant === 'actions') {
            const button = doc.createElement('button');
            button.type = 'button';
            button.className = 'wgd-btn';
            button.textContent = `Print label for order ${row.id}`;
            container.append(button);
          } else {
            container.textContent =
              variant === 'card'
                ? `${row.customer} · ${row.address} · ${row.notes}`
                : `Address: ${row.address}. Notes: ${row.notes}`;
          }
        },
      });
    }
    const rebuild = () => {
      detail?.dispose();
      detail = build();
      detail.onChange(paint);
      paint();
    };
    demo.toggle('Expand detail on row click', false, (on) => {
      onRowClick = on;
      rebuild();
    });
    demo.toggle('Single detail expanded (accordion)', false, (on) => {
      single = on;
      rebuild();
    });
    demo.select(
      'Template variant',
      [
        ['fields', 'Fields'],
        ['card', 'Card'],
        ['actions', 'Actions'],
      ],
      (value) => {
        variant = value;
        rebuild();
      },
    );
    demo.toggle('Disable details for cancelled orders', false, (on) => {
      disableCancelled = on;
      rebuild();
    });
    // Capture phase: the row element is still the one that was clicked.
    demo.view.gridElement.addEventListener(
      'click',
      (event) => {
        if ((event.target as Element).closest('button')) return;
        const at = positionOf(event.target);
        const row = at && grid.getVisibleRows()[at.rowIndex];
        const line = at?.el.parentElement;
        if (row && line)
          detail?.handleRowClick(String(row.id), event.target, line);
      },
      true,
    );
    rebuild();
  },
} satisfies Example;
