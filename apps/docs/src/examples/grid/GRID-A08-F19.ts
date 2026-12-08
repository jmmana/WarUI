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
const addToggle = (
  label: string,
  checked: boolean,
  onChange: (checked: boolean) => void,
) => {
  const box = document.createElement('input');
  box.type = 'checkbox';
  box.checked = checked;
  box.addEventListener('input', () => onChange(box.checked));
  addField(label, box);
  return box;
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
const result = addOutput('Custom action result', '', 'Menu');
let custom = true;
addToggle('Custom items', true, (on) => (custom = on));
addButton('Open header menu', () => {
  const id = column.value;
  const defaults = c.layout
    .menuItems(id)
    .filter((i) => i.id === 'hide')
    .map((i) => ({
      label: i.label,
      disabled: i.disabled,
      run: () => c.layout.setVisible([id], false, 'menu'),
    }));
  const extra = {
    label: 'Count distinct values',
    run: () =>
      (result.textContent = \`\${new Set(people.map((r) => r[id as 'name'])).size} distinct \${id}\`),
  };
  c.menu('Header menu', custom ? [extra, ...defaults] : defaults);
});
`;

export default {
  featureId: 'GRID-A08-F19',
  title: 'Customizable Header Menu Items',
  description:
    "Applications can add, remove, reorder or replace header menu items with a callback that receives the column context. Domain actions such as 'Copy column' or 'Show statistics' can then live alongside the built-in actions.",
  expectedBehavior:
    'The callback runs on each menu open with the column and the default items. The returned list is rendered exactly as returned. Custom actions receive the column and grid API.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'gridOptions.getHeaderMenuItems(params)',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
    {
      kind: 'Option',
      name: 'params.defaultItems',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
    {
      kind: 'Option',
      name: 'menuItem.id',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const c = mountColumnDemo(target);
    const column = c.picker('Column');
    const result = c.demo.output('Custom action result', '', 'Menu');
    let custom = true;
    c.demo.toggle('Custom items', true, (on) => (custom = on));
    c.demo.button('Open header menu', () => {
      const id = column.value;
      const defaults = c.layout
        .menuItems(id)
        .filter((i) => i.id === 'hide')
        .map((i) => ({
          label: i.label,
          disabled: i.disabled,
          run: () => c.layout.setVisible([id], false, 'menu'),
        }));
      const extra = {
        label: 'Count distinct values',
        run: () =>
          (result.textContent = `${new Set(c.rows.map((r) => r[id as 'name'])).size} distinct ${id}`),
      };
      c.menu('Header menu', custom ? [extra, ...defaults] : defaults);
    });
  },
} satisfies Example;
