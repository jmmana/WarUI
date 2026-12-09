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
  columns: layoutColumns(),
  getRowId: (row) => String(row.id),
});
const guide = addOutput('Resize guide', 'idle', 'Deferred resize');
let pending: number | undefined;
const slider = addInput(
  'Name width guide',
  { type: 'range', min: '80', max: '400', value: '170' },
  (v) => {
    pending = Number(v);
    guide.textContent = \`guide at \${pending}px, column still \${c.layout.get('name').width}px\`;
  },
);
addButton('Commit resize', () => {
  if (pending !== undefined) c.layout.resize('name', pending, 'pointer');
  pending = undefined;
  guide.textContent = 'committed';
});
addButton('Cancel resize', () => {
  pending = undefined;
  slider.value = String(c.layout.get('name').width);
  guide.textContent = 'cancelled';
});
`;

export default {
  featureId: 'GRID-A08-F42',
  title: 'Guide-based deferred resizing',
  description:
    'This combines the three deferred resize and guide proposals. A drag previews a constrained edge while existing geometry stays committed, then applies one resize on release.',
  expectedBehavior:
    'During drag the guide moves while committed widths and heights stay unchanged.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'resizeCommitMode',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
    {
      kind: 'Option',
      name: 'showResizeGuide',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
    {
      kind: 'Option',
      name: 'onResizeCommit',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const c = mountColumnDemo(target);
    const guide = c.demo.output('Resize guide', 'idle', 'Deferred resize');
    let pending: number | undefined;
    const slider = c.demo.input(
      'Name width guide',
      { type: 'range', min: '80', max: '400', value: '170' },
      (v) => {
        pending = Number(v);
        guide.textContent = `guide at ${pending}px, column still ${c.layout.get('name').width}px`;
      },
    );
    c.demo.button('Commit resize', () => {
      if (pending !== undefined) c.layout.resize('name', pending, 'pointer');
      pending = undefined;
      guide.textContent = 'committed';
    });
    c.demo.button('Cancel resize', () => {
      pending = undefined;
      slider.value = String(c.layout.get('name').width);
      guide.textContent = 'cancelled';
    });
  },
} satisfies Example;
