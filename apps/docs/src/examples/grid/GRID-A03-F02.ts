import { createGrid, formatCellText } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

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
    const rows: Customer[] = Array.from({ length: 500 }, (_, i) => ({
      id: i + 1,
      name: `Customer ${i + 1}`,
      address: { city: cities[i % 4] ?? '', country: 'EU' },
      account: {
        tier: tiers[i % 3] ?? '',
        limits: { credit: 1000 * (i + 1) },
      },
      'address.city': `Literal ${i + 1}`,
    }));
    let suppress = false;
    let depth = '3';
    const build = () => {
      const set = columnSets[depth] ?? [];
      return createGrid<Customer>({
        batching: 'sync',
        rows,
        columns: set.map(({ field, label }) => ({
          id: field,
          field: field as 'name',
          header: label,
          width: 180,
        })),
        getRowId: (row) => row.id,
        defaultColDef: { sortable: true },
        suppressFieldDotNotation: suppress,
      });
    };
    const demo = mountGridDemo(target, {
      grid: build(),
      label: 'Customers',
      selection: 'none',
    });
    const status = demo.output('Path status', '', 'Path status');
    const rebuild = () => {
      demo.grid.dispose();
      demo.setGrid(build());
    };
    demo.toggle('Suppress dot notation', false, (on) => {
      suppress = on;
      rebuild();
    });
    demo.select(
      'Path depth',
      [
        ['1', '1 level'],
        ['2', '2 levels'],
        ['3', '3 levels'],
      ],
      (value) => {
        depth = value;
        rebuild();
      },
      '3',
    );
    demo.button('Remove address from a random row', () => {
      const candidates = rows.filter((row) => row.address);
      const row = candidates[Math.floor(Math.random() * candidates.length)];
      if (!row) return;
      delete row.address;
      status.value = `Removed address from ${row.name}`;
      rebuild();
    });
  },
} satisfies Example;
