/** Sample data for the landing page's live WarGrid preview. Invented businesses; amounts in USD. */
export interface SampleRow {
  order: string;
  customer: string;
  product: string;
  qty: number;
  total: number;
  status: 'Paid' | 'Pending' | 'Shipped' | 'Refunded';
  date: string;
}

const customers = [
  'Altamira Coffee',
  'Kestrel Labs',
  'Bosque Verde',
  'Nimbus Health',
  'Orca Marine',
  'Pampa Textiles',
  'Delta Robotics',
  'Cedro Studio',
  'Lumen Books',
  'Sierra Freight',
];
const products = [
  'Espresso grinder',
  'Lab centrifuge',
  'Seed trays (x40)',
  'Pulse oximeter',
  'Marine GPS',
  'Alpaca wool roll',
  'Servo kit',
  'Studio lamp',
  'Reading tablet',
  'Pallet scanner',
];
const prices = [129, 2140, 18, 64, 389, 92, 245, 77, 159, 310];
const statuses = ['Paid', 'Pending', 'Shipped', 'Refunded'] as const;

export const sampleRows: readonly SampleRow[] = Array.from(
  { length: 24 },
  (_, i) => {
    const qty = ((i * 7) % 9) + 1;
    return {
      order: `SO-${1040 + i}`,
      customer: customers[(i * 3) % 10] ?? '',
      product: products[i % 10] ?? '',
      qty,
      total: qty * (prices[i % 10] ?? 0),
      status: statuses[(i * 5) % 4] ?? 'Paid',
      date: `2026-11-${String(30 - (i % 28)).padStart(2, '0')}`,
    };
  },
);

export const sampleColumns = [
  { id: 'order', label: 'Order', numeric: false },
  { id: 'customer', label: 'Customer', numeric: false },
  { id: 'product', label: 'Product', numeric: false },
  { id: 'qty', label: 'Qty', numeric: true },
  { id: 'total', label: 'Total', numeric: true },
  { id: 'status', label: 'Status', numeric: false },
  { id: 'date', label: 'Date', numeric: false },
] as const;

/** Columns shown in the compact landing preview; CSV export keeps every column. */
export const heroColumns = sampleColumns.filter((column) =>
  ['order', 'customer', 'total', 'status', 'date'].includes(column.id),
);

export function formatCell(row: SampleRow, id: string): string {
  if (id === 'total') return `$${row.total.toLocaleString('en-US')}`;
  return String(row[id as keyof SampleRow]);
}
