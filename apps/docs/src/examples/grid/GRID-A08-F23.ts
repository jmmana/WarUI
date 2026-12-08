import type { Example } from '../../lib/examples.js';
import { mountColumnDemo, layoutColumns } from './_demo/column-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  attachColumnLayout,
  defineWarGrid,
  type ColumnDef,
  type LayoutColumn,
  type WarGridElement,
} from '@warlockcode/warui-core';

defineWarGrid();

function createPeople(count = 500, firstId = 0) {
  const names = [
    'Ada Abbott',
    'Bruno Castillo',
    'Carmen Moreno',
    'Diego Pinto',
    'Elena Tanaka',
    'Farid Okafor',
  ];
  const companies = [
    'Acme Labs',
    'Brightwave',
    'Cobalt Systems',
    'Dunmore',
    'Evergreen Co',
  ];
  return Array.from({ length: count }, (_, i) => i + firstId).map((id) => ({
    id,
    name: names[id % names.length]!,
    age: 20 + ((id * 7) % 41),
    gender: id % 2 ? 'male' : 'female',
    company: companies[(id * 3) % companies.length]!,
    registered: \`20\${10 + (id % 16)}-0\${1 + (id % 9)}-1\${id % 10}\`,
    email: \`person\${id}@example.com\`,
    phone: \`+1 555 \${String(1000 + id)}\`,
    address: \`\${100 + id} Harbor Street\`,
    balance: ((id * 7919) % 400000) / 100,
    active: id % 3 !== 0,
  }));
}
const peopleColumns: ColumnDef<any>[] = [
  'id',
  'name',
  'age',
  'gender',
  'company',
  'registered',
  'email',
  'phone',
  'address',
  'balance',
  'active',
].map((id) => ({
  id,
  field: id,
  header: id[0]!.toUpperCase() + id.slice(1),
  width: id === 'address' || id === 'email' ? 240 : 130,
}));
const layoutColumns = (
  overrides: Record<string, Partial<LayoutColumn>> = {},
): LayoutColumn[] =>
  peopleColumns.map((c) => ({
    id: c.id,
    header: c.header!,
    width: c.width!,
    ...overrides[c.id],
  }));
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
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'People';
warGrid.height = 320;
target.append(warGrid, panel);
const people = createPeople(200);
const c = attachColumnLayout<any>(warGrid, {
  rows: people,
  columnDefs: peopleColumns,
  columns: layoutColumns({
    address: { priority: 5 },
    phone: { priority: 4 },
    email: { priority: 3 },
    registered: { priority: 2 },
    gender: { priority: 1 },
  }),
  getRowId: (row) => String(row.id),
});
const hidden = addOutput('Auto hidden', 'none', 'Responsive');
addSelect(
  'Container width',
  [
    ['2000', 'Wide'],
    ['1200', 'Medium'],
    ['700', 'Narrow'],
  ],
  (w) => {
    hidden.textContent =
      c.layout.applyResponsive(Number(w)).join(', ') || 'none';
  },
);
`;

export default {
  featureId: 'GRID-A08-F23',
  title: 'Responsive Column Hiding by Priority',
  description:
    'Columns declare a priority. When the grid is too narrow, the lowest-priority columns are hidden automatically and come back when space allows. Grids stay readable on tablets and narrow panels without custom resize code.',
  expectedBehavior:
    'As the width decreases, columns are hidden in descending priority order (highest number first) until the remaining columns fit their minWidths. When the overflow indicator is enabled, it opens the chooser listing the auto-hidden columns. Widening the container restores those columns.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'columnDef.responsivePriority',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
    {
      kind: 'Option',
      name: 'gridOptions.responsiveColumns',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
    {
      kind: 'Option',
      name: 'gridOptions.responsiveColumns.indicator',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const c = mountColumnDemo(target, {
      columns: layoutColumns({
        address: { priority: 5 },
        phone: { priority: 4 },
        email: { priority: 3 },
        registered: { priority: 2 },
        gender: { priority: 1 },
      }),
    });
    const hidden = c.demo.output('Auto hidden', 'none', 'Responsive');
    c.demo.select(
      'Container width',
      [
        ['2000', 'Wide'],
        ['1200', 'Medium'],
        ['700', 'Narrow'],
      ],
      (w) => {
        hidden.textContent =
          c.layout.applyResponsive(Number(w)).join(', ') || 'none';
      },
    );
  },
} satisfies Example;
