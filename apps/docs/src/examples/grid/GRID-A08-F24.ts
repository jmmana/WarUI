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
  columns: layoutColumns(),
  getRowId: (row) => String(row.id),
});
const all = c.layout.all().map((x) => x.id);
const profiles: Record<string, string[]> = {
  desktop: all,
  tablet: ['id', 'name', 'company', 'email'],
  phone: ['name', 'balance'],
};
const remembered = new Map<string, ReturnType<typeof c.layout.getState>>();
let current = 'desktop';
const fired = addOutput('Breakpoint', current, 'Profiles');
addSelect(
  'Breakpoint profile',
  Object.keys(profiles).map((p) => [p, p] as const),
  (name) => {
    remembered.set(current, c.layout.getState());
    current = name;
    c.layout.applyState(
      remembered.get(name) ??
        all.map((id) => ({ id, hidden: !profiles[name]!.includes(id) })),
    );
    fired.textContent = name;
  },
);
`;

export default {
  featureId: 'GRID-A08-F24',
  title: 'Breakpoint Column Profiles',
  description:
    'Developers can declare named breakpoints, each with its own column configuration: visible columns, widths, pinning and flex. Layouts can then be designed intentionally per form factor instead of only by elimination.',
  expectedBehavior:
    "Crossing a breakpoint applies that profile's partial column state and fires columnBreakpointChanged. If preservation is on, user changes made within a profile are remembered when the user returns to that profile.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'gridOptions.columnBreakpoints',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
    {
      kind: 'Option',
      name: 'breakpoint.name',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
    {
      kind: 'Option',
      name: 'breakpoint.maxWidth',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const c = mountColumnDemo(target);
    const all = c.layout.all().map((x) => x.id);
    const profiles: Record<string, string[]> = {
      desktop: all,
      tablet: ['id', 'name', 'company', 'email'],
      phone: ['name', 'balance'],
    };
    const remembered = new Map<string, ReturnType<typeof c.layout.getState>>();
    let current = 'desktop';
    const fired = c.demo.output('Breakpoint', current, 'Profiles');
    c.demo.select(
      'Breakpoint profile',
      Object.keys(profiles).map((p) => [p, p] as const),
      (name) => {
        remembered.set(current, c.layout.getState());
        current = name;
        c.layout.applyState(
          remembered.get(name) ??
            all.map((id) => ({ id, hidden: !profiles[name]!.includes(id) })),
        );
        fired.textContent = name;
      },
    );
  },
} satisfies Example;
