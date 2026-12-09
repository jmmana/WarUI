import type { Example } from '../../lib/examples.js';
import { mountColumnDemo } from './_demo/column-demo.js';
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
const panel = target.appendChild(document.createElement('div'));
const addOutput = (label: string, initial = '', _title?: string) => {
  const result = panel.appendChild(document.createElement('output'));
  result.setAttribute('aria-label', label);
  result.value = initial;
  return result;
};
const addButton = (
  label: string,
  run: () => void,
  _options?: { primary?: boolean; pressed?: boolean },
) => {
  const element = toolbar.appendChild(document.createElement('button'));
  element.type = 'button';
  element.textContent = label;
  element.addEventListener('click', run);
  return element;
};
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'People';
warGrid.height = 320;
target.append(warGrid, panel);
const people = createPeople(200);
const c = attachColumnLayout<any>(warGrid, {
  rows: people,
  columnDefs: peopleColumns,
  columns: layoutColumns(),
  getRowId: (row) => String(row.id),
});
addSelect(
  'Resize mode',
  [
    ['grow', 'Grow total'],
    ['neighbour', 'Shift neighbour'],
    ['distribute', 'Distribute'],
  ],
  (mode) => c.layout.setResizeMode(mode as 'grow'),
);
const total = addOutput('Total width', String(c.layout.total()), 'Widths');
c.after(() => (total.textContent = String(c.layout.total())));
addButton('Widen Name by 40', () =>
  c.layout.resize('name', c.layout.get('name').width + 40),
);
`;

export default {
  featureId: 'GRID-A08-F25',
  title: 'Resize Modes: Shift Neighbours or Grow Total',
  description:
    'A grid option controls whether resizing a column changes the total grid width, or takes the space from the adjacent or remaining columns. Fixed-width layouts can then be resized without introducing horizontal scrolling.',
  expectedBehavior:
    "In 'grow' mode the total width changes. In 'neighbour' mode the next column absorbs the delta, within its limits. In 'distribute' mode all columns to the right absorb the delta proportionally. Holding Shift during a drag temporarily switches between 'grow' and the configured alternative.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "gridOptions.columnResizeMode ('grow'|'neighbour'|'distribute')",
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
    {
      kind: 'Event',
      name: 'event:columnResized',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const c = mountColumnDemo(target);
    c.demo.select(
      'Resize mode',
      [
        ['grow', 'Grow total'],
        ['neighbour', 'Shift neighbour'],
        ['distribute', 'Distribute'],
      ],
      (mode) => c.layout.setResizeMode(mode as 'grow'),
    );
    const total = c.demo.output(
      'Total width',
      String(c.layout.total()),
      'Widths',
    );
    c.after(() => (total.textContent = String(c.layout.total())));
    c.demo.button('Widen Name by 40', () =>
      c.layout.resize('name', c.layout.get('name').width + 40),
    );
  },
} satisfies Example;
