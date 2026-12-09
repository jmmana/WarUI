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
const addInput = (
  label: string,
  attributes: Record<string, string>,
  onInput: (value: string, box: HTMLInputElement) => void,
) => {
  const box = document.createElement('input');
  for (const [name, value] of Object.entries(attributes))
    box.setAttribute(name, value);
  box.addEventListener('input', () => onInput(box.value, box));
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
  columns: layoutColumns({
    id: { pinned: 'left' },
    name: { pinned: 'left', minWidth: 80, maxWidth: 320 },
  }),
  getRowId: (row) => String(row.id),
});
const width = addOutput('Pinned region width', '', 'Splitter');
c.after(
  () =>
    (width.textContent = String(
      c.layout
        .visible()
        .filter((x) => x.pinned === 'left')
        .reduce((a, x) => a + x.width, 0),
    )),
);
addInput(
  'Pinned region splitter',
  { type: 'range', min: '100', max: '500', value: '242' },
  (v) => {
    c.layout.resize('name', Number(v) - c.layout.get('id').width);
  },
);
let collapsed = false;
addButton('Collapse region', () => {
  collapsed = !collapsed;
  c.layout.setVisible(['name'], !collapsed);
});
`;

export default {
  featureId: 'GRID-A08-F30',
  title: 'Resizable pinned-region splitter',
  description:
    'A separator adjusts the available width of a pinned region and can collapse or restore it. The region retains its columns and previous width while collapsed.',
  expectedBehavior:
    'Dragging clamps the pinned width to the configured bounds.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'pinnedRegionSplitter',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
    {
      kind: 'Option',
      name: 'regionCollapsed',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
    {
      kind: 'Option',
      name: 'setPinnedRegionWidth()',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const c = mountColumnDemo(target, {
      columns: layoutColumns({
        id: { pinned: 'left' },
        name: { pinned: 'left', minWidth: 80, maxWidth: 320 },
      }),
    });
    const width = c.demo.output('Pinned region width', '', 'Splitter');
    c.after(
      () =>
        (width.textContent = String(
          c.layout
            .visible()
            .filter((x) => x.pinned === 'left')
            .reduce((a, x) => a + x.width, 0),
        )),
    );
    c.demo.input(
      'Pinned region splitter',
      { type: 'range', min: '100', max: '500', value: '242' },
      (v) => {
        c.layout.resize('name', Number(v) - c.layout.get('id').width);
      },
    );
    let collapsed = false;
    c.demo.button('Collapse region', () => {
      collapsed = !collapsed;
      c.layout.setVisible(['name'], !collapsed);
    });
  },
} satisfies Example;
