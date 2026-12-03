import { createGrid, createRowDetail } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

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
  controls: [
    {
      name: 'onRowClick',
      label: 'Expand detail on row click',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'single',
      label: 'Single detail expanded (accordion)',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'variant',
      label: 'Template variant',
      type: 'select',
      default: 'fields',
      options: [
        { value: 'fields', label: 'Fields' },
        { value: 'card', label: 'Card' },
        { value: 'actions', label: 'Actions' },
      ],
    },
    {
      name: 'disableCancelled',
      label: 'Disable details for cancelled orders',
      type: 'checkbox',
      default: false,
    },
  ],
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
  render(target, values) {
    const doc = target.ownerDocument;
    const grid = createGrid<Order>({
      batching: 'sync',
      rows: orders,
      columns: [
        { id: 'id', field: 'id' },
        { id: 'customer', field: 'customer' },
        { id: 'status', field: 'status' },
      ],
      getRowId: (row) => row.id,
    });
    const variant = String(values.variant);
    const detail = createRowDetail(grid, {
      expandDetailOnRowClick: values.onRowClick === true,
      singleDetailExpanded: values.single === true,
      isRowDetailExpandable: (row) =>
        !(values.disableCancelled === true && row.status === 'cancelled'),
      rowLabel: (_row, id) => `Order ${id}`,
      detailRowRenderer: ({ row, container }) => {
        if (variant === 'actions') {
          const button = doc.createElement('button');
          button.type = 'button';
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
    const table = doc.createElement('table');
    table.createCaption().textContent = 'Orders';
    const head = table.createTHead().insertRow();
    for (const label of ['Detail', 'Order', 'Customer', 'Status']) {
      const th = doc.createElement('th');
      th.scope = 'col';
      th.textContent = label;
      head.append(th);
    }
    const body = table.createTBody();
    const paint = () => {
      body.replaceChildren();
      for (const row of grid.getVisibleRows()) {
        const id = String(row.id);
        const tr = body.insertRow();
        const first = tr.insertCell();
        if (detail.isDetailExpandable(id)) {
          const aria = detail.getToggleAria(id);
          const button = doc.createElement('button');
          button.type = 'button';
          button.textContent = aria.expanded ? '−' : '+';
          button.setAttribute('aria-label', aria.label);
          button.setAttribute('aria-expanded', String(aria.expanded));
          button.setAttribute('aria-controls', aria.controls);
          button.addEventListener('click', (event) => {
            event.stopPropagation();
            detail.toggleDetail(id);
          });
          first.append(button);
        }
        tr.insertCell().textContent = String(row.id);
        tr.insertCell().textContent = row.customer;
        tr.insertCell().textContent = row.status;
        tr.addEventListener('click', (event) => {
          detail.handleRowClick(id, event.target, tr);
        });
        const region = detail.getDetailElement(id);
        if (region) {
          const dr = body.insertRow();
          const cell = dr.insertCell();
          cell.colSpan = 4;
          cell.append(region);
        }
      }
    };
    detail.onChange(paint);
    paint();
    target.append(table);
  },
} satisfies Example;
