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
const addPicker = (label: string, onChange: (id: string) => void = () => {}) =>
  addSelect(
    label,
    c.layout.all().map((column) => [column.id, column.header] as const),
    onChange,
    'name',
  );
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
const column = addPicker('Column');
const source = addOutput('Width source', '', 'Provenance');
c.after(
  () =>
    (source.textContent = c.layout
      .all()
      .slice(0, 5)
      .map((x) => \`\${x.id}: \${x.widthSource ?? 'definition'}\`)
      .join(', ')),
);
addButton('Set width by user', () =>
  c.layout.resize(column.value, 240, 'pointer'),
);
addButton('Remeasure columns', () => c.layout.remeasure(c.textWidth));
addButton('Reset column width', () => c.layout.resetWidth(column.value));
`;

export default {
  featureId: 'GRID-A08-F41',
  title: 'Width provenance and selective remeasurement',
  description:
    'Controlled width state records whether each value is user-resized or automatically measured. Automatic measurement can refresh just its own widths.',
  expectedBehavior:
    'Updating values remeasures auto widths and preserves user widths.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'columnWidths',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
    {
      kind: 'Option',
      name: 'widthSource',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
    {
      kind: 'Option',
      name: 'remeasureColumns()',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const c = mountColumnDemo(target);
    const column = c.picker('Column');
    const source = c.demo.output('Width source', '', 'Provenance');
    c.after(
      () =>
        (source.textContent = c.layout
          .all()
          .slice(0, 5)
          .map((x) => `${x.id}: ${x.widthSource ?? 'definition'}`)
          .join(', ')),
    );
    c.demo.button('Set width by user', () =>
      c.layout.resize(column.value, 240, 'pointer'),
    );
    c.demo.button('Remeasure columns', () => c.layout.remeasure(c.textWidth));
    c.demo.button('Reset column width', () =>
      c.layout.resetWidth(column.value),
    );
  },
} satisfies Example;
