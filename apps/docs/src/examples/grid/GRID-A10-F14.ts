import { calendarDay } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountFilterDemo, filterRows } from './_demo/filter-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  calendarDay,
  defineWarGrid,
  type ColumnDef,
  type WarGridElement,
} from '@warlockcode/warui-core';

defineWarGrid();

const filterRows = Array.from({ length: 300 }, (_, i) => ({
  id: i + 1,
  product:
    [
      'Monitor',
      'Keyboard',
      'Café grinder',
      'Cable',
      'Écran',
      'Chair',
      'Desk lamp',
      '',
      null,
    ][(i * 5) % 9] ?? null,
  category: ['Office', 'Hardware', 'Kitchen'][i % 3]!,
  price: (i * 7919) % 500,
  shipped: new Date(
    Date.UTC(2024, i % 12, (i % 27) + 1, (i * 7) % 24),
  ).toISOString(),
}));
const filterColumns: ColumnDef<any>[] = [
  { id: 'id', header: 'Id', field: 'id', width: 70 },
  { id: 'product', header: 'Product', field: 'product', width: 180 },
  { id: 'category', header: 'Category', field: 'category', width: 130 },
  { id: 'price', header: 'Price', field: 'price', width: 110 },
  { id: 'shipped', header: 'Shipped (UTC)', field: 'shipped', width: 220 },
];
const panel = target.appendChild(document.createElement('div'));
const addOutput = (label: string, initial = '', _title?: string) => {
  const result = panel.appendChild(document.createElement('output'));
  result.setAttribute('aria-label', label);
  result.value = initial;
  return result;
};
const toolbar = target.appendChild(document.createElement('div'));
const addField = (label: string, control: HTMLElement) => {
  const wrapper = toolbar.appendChild(document.createElement('label'));
  wrapper.append(label + ' ', control);
  return control;
};
const addSelect = (
  label: string,
  choices: readonly (readonly [string, string])[],
  onChange: (value: string) => void,
  initial?: string,
) => {
  const list = document.createElement('select');
  for (const [value, text] of choices)
    list.appendChild(
      Object.assign(document.createElement('option'), {
        value,
        textContent: text,
      }),
    );
  if (initial !== undefined) list.value = initial;
  list.addEventListener('change', () => onChange(list.value));
  addField(label, list);
  return list;
};
const options = { timeZone: 'UTC' };
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'Products';
warGrid.rowData = filterRows;
warGrid.columns = filterColumns;
warGrid.gridOptions = {
  getRowId: (row: any) => row.id,
  defaultColDef: { sortable: true },
};
warGrid.filters = options;
target.append(warGrid, panel);
const shown = addOutput('First shipment day', '');
const show = () =>
  (shown.textContent = \`\${calendarDay(filterRows[0]!.shipped, options.timeZone)} in \${options.timeZone}\`);
warGrid.filterApi!.setColumn('shipped', {
  field: 'shipped',
  type: 'date',
  op: 'before',
  value: '2024-01-15',
});
addSelect(
  'Time zone',
  [
    ['UTC', 'UTC'],
    ['Asia/Tokyo', 'Tokyo'],
    ['America/Los_Angeles', 'Los Angeles'],
  ],
  (value) => {
    options.timeZone = value;
    // Evaluation options are read on every pass.
    warGrid.refresh();
    show();
  },
);
show();
`;

export default {
  featureId: 'GRID-A10-F14',
  title: 'Timezone and date-time semantics',
  description:
    'Defines how date-time filters interpret cell values and user input across timezones and DST transitions. Columns are classified as date-only, local date-time or instant (UTC). This prevents the classic off-by-one-day bug.',
  expectedBehavior:
    'The same day filter matches different rows in UTC, Tokyo and Los Angeles.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'timeZone',
      description: 'Zone that decides the calendar day of a date-time.',
    },
    {
      kind: 'Method',
      name: 'calendarDay',
      description: 'YYYY-MM-DD in a zone.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const options = { timeZone: 'UTC' };
    const { filters, demo, redraw } = mountFilterDemo(target, options);
    const shown = demo.output('First shipment day', '');
    const show = () =>
      (shown.textContent = `${calendarDay(filterRows[0]!.shipped, options.timeZone)} in ${options.timeZone}`);
    filters.setColumn('shipped', {
      field: 'shipped',
      type: 'date',
      op: 'before',
      value: '2024-01-15',
    });
    demo.select(
      'Time zone',
      [
        ['UTC', 'UTC'],
        ['Asia/Tokyo', 'Tokyo'],
        ['America/Los_Angeles', 'Los Angeles'],
      ],
      (value) => {
        options.timeZone = value;
        // Evaluation options are read on every pass.
        redraw();
        show();
      },
    );
    show();
  },
} satisfies Example;
