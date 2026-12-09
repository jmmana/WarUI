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
  columns: layoutColumns({
    id: {
      lockPosition: 'left',
      lockVisible: true,
      lockPinned: true,
      resizable: false,
    },
  }),
  getRowId: (row) => String(row.id),
});
const column = addPicker('Column');
const result = addOutput('Lock result', '', 'Locks');
const say = (ok: boolean) =>
  (result.textContent = ok ? 'Done' : 'Refused by a lock');
addButton('Move right', () =>
  say(
    c.layout.move(
      column.value,
      c.layout.all().findIndex((x) => x.id === column.value) + 1,
      'pointer',
    ),
  ),
);
addButton('Hide', () =>
  say(c.layout.setVisible([column.value], false, 'chooser').length > 0),
);
addButton('Pin right', () => say(c.layout.pin(column.value, 'right', 'menu')));
`;

export default {
  featureId: 'GRID-A08-F20',
  title: 'Locked Columns',
  description:
    'Individual columns can be locked against moving, hiding, pinning changes or resizing. Essential columns, such as row selectors or IDs, then stay in place no matter what the user does.',
  expectedBehavior:
    'Locked columns show a lock indicator on hover. Other columns cannot be dropped past a lockPosition column. The chooser, menu and API respect the locks. Locks restrict user interactions by default. API calls bypass the locks only when force:true is passed.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "columnDef.lockPosition ('left'|'right'|true)",
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
    {
      kind: 'Option',
      name: 'columnDef.lockVisible',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
    {
      kind: 'Option',
      name: 'columnDef.lockPinned',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const c = mountColumnDemo(target, {
      columns: layoutColumns({
        id: {
          lockPosition: 'left',
          lockVisible: true,
          lockPinned: true,
          resizable: false,
        },
      }),
    });
    const column = c.picker('Column');
    const result = c.demo.output('Lock result', '', 'Locks');
    const say = (ok: boolean) =>
      (result.textContent = ok ? 'Done' : 'Refused by a lock');
    c.demo.button('Move right', () =>
      say(
        c.layout.move(
          column.value,
          c.layout.all().findIndex((x) => x.id === column.value) + 1,
          'pointer',
        ),
      ),
    );
    c.demo.button('Hide', () =>
      say(c.layout.setVisible([column.value], false, 'chooser').length > 0),
    );
    c.demo.button('Pin right', () =>
      say(c.layout.pin(column.value, 'right', 'menu')),
    );
  },
} satisfies Example;
