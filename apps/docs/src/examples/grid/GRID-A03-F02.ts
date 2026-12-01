import { createGrid, formatCellText } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

interface Customer {
  id: number;
  name: string;
  address?: { city: string; country: string };
  account: { tier: string; limits: { credit: number } };
  'address.city': string;
}

const source = `const api = createGrid({
  rows: customers,
  columns: [
    { id: 'city', field: 'address.city' },
    { id: 'tier', field: 'account.tier' },
    { id: 'credit', field: 'account.limits.credit' },
  ],
  suppressFieldDotNotation: false,
});
api.getCellValue(row, 'city'); // undefined when address is missing`;

const cities = ['Madrid', 'Lyon', 'Turin', 'Porto'];
const tiers = ['Gold', 'Silver', 'Bronze'];

const columnSets: Record<string, { label: string; field: string }[]> = {
  '1': [
    { label: 'Name', field: 'name' },
    { label: 'Address', field: 'address' },
    { label: 'Account', field: 'account' },
  ],
  '2': [
    { label: 'Name', field: 'name' },
    { label: 'City', field: 'address.city' },
    { label: 'Tier', field: 'account.tier' },
  ],
  '3': [
    { label: 'Name', field: 'name' },
    { label: 'City', field: 'address.city' },
    { label: 'Tier', field: 'account.tier' },
    { label: 'Credit limit', field: 'account.limits.credit' },
  ],
};

export default {
  featureId: 'GRID-A03-F02',
  title: 'Nested field paths',
  description:
    'Bind columns to nested properties with dot-notation paths, without flattening the data.',
  expectedBehavior:
    "Nested values display correctly. Removing an intermediate object shows an empty cell and does not throw. With suppression on, a key literally named 'address.city' is read instead of the nested path.",
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'columnDef.field',
      description: 'A top-level key or a dot path such as address.city.',
    },
    {
      kind: 'Option',
      name: 'suppressFieldDotNotation',
      description: 'Treats the whole field string as one key.',
    },
    {
      kind: 'Method',
      name: 'getCellValue',
      description: 'Returns the resolved nested value.',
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
    const rows: Customer[] = Array.from({ length: 12 }, (_, i) => ({
      id: i + 1,
      name: `Customer ${i + 1}`,
      address: { city: cities[i % 4] ?? '', country: 'EU' },
      account: {
        tier: tiers[i % 3] ?? '',
        limits: { credit: 1000 * (i + 1) },
      },
      'address.city': `Literal ${i + 1}`,
    }));

    const suppress = doc.createElement('input');
    suppress.type = 'checkbox';
    const suppressLabel = doc.createElement('label');
    suppressLabel.append(suppress, ' Suppress dot notation');
    const depth = doc.createElement('select');
    depth.add(new Option('1 level', '1'));
    depth.add(new Option('2 levels', '2'));
    depth.add(new Option('3 levels', '3'));
    depth.value = '3';
    const depthLabel = doc.createElement('label');
    depthLabel.append('Path depth ', depth);
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-label', 'Path status');
    const table = doc.createElement('table');
    table.setAttribute('aria-label', 'Customers');

    const render = () => {
      const set = columnSets[depth.value] ?? [];
      const grid = createGrid<Customer>({
        batching: 'sync',
        rows,
        columns: set.map(({ field }) => ({
          id: field,
          field: field as 'name',
        })),
        getRowId: (row) => row.id,
        suppressFieldDotNotation: suppress.checked,
      });
      const head = doc.createElement('tr');
      for (const { label } of set) {
        const th = doc.createElement('th');
        th.textContent = label;
        head.append(th);
      }
      const body = grid.getVisibleRows().map((row) => {
        const tr = doc.createElement('tr');
        for (const { field } of set) {
          const td = doc.createElement('td');
          td.textContent = formatCellText(grid.getCellValue(row, field));
          tr.append(td);
        }
        return tr;
      });
      table.replaceChildren(head, ...body);
      grid.dispose();
    };
    suppress.addEventListener('change', render);
    depth.addEventListener('change', render);
    target.append(
      suppressLabel,
      depthLabel,
      action(doc, 'Remove address from a random row', () => {
        const candidates = rows.filter((row) => row.address);
        const row = candidates[Math.floor(Math.random() * candidates.length)];
        if (!row) return;
        delete row.address;
        status.textContent = `Removed address from ${row.name}`;
        render();
      }),
      status,
      table,
    );
    render();
  },
} satisfies Example;
