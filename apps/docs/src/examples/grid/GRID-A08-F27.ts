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
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'People';
warGrid.height = 320;
target.append(warGrid);
const people = createPeople(200);
const c = attachColumnLayout<any>(warGrid, {
  rows: people,
  columnDefs: peopleColumns,
  columns: layoutColumns(
    Object.fromEntries(
      ['name', 'age', 'gender', 'company', 'registered', 'email'].map((id) => [
        id,
        { group: 'Profile' },
      ]),
    ),
  ),
  getRowId: (row) => String(row.id),
  groups: true,
});
let inset = 8;
const stick = () => {
  const title = c.band.querySelector<HTMLElement>('button');
  const cell = title?.parentElement;
  if (!title || !cell) return;
  const gone = c.gridElement.scrollLeft - cell.offsetLeft;
  title.style.marginInlineStart = \`\${Math.max(0, Math.min(gone + inset, cell.offsetWidth - 120))}px\`;
};
c.gridElement.addEventListener('scroll', stick);
c.after(stick);
addButton('Scroll right', () => {
  c.gridElement.scrollLeft += 200;
  c.gridElement.dispatchEvent(new Event('scroll'));
});
addInput('Label inset', { type: 'number', value: '8' }, (v) => {
  inset = Number(v);
  stick();
});
`;

export default {
  featureId: 'GRID-A08-F27',
  title: 'Sticky group titles',
  description:
    'A group header label remains within the visible portion of its own group while scrolling. The group boundary limits its travel.',
  expectedBehavior:
    "The label stays visible after the group's first column leaves the viewport.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'stickyGroupLabels',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
    {
      kind: 'Option',
      name: 'groupLabelInset',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const c = mountColumnDemo(target, {
      groups: true,
      columns: layoutColumns(
        Object.fromEntries(
          ['name', 'age', 'gender', 'company', 'registered', 'email'].map(
            (id) => [id, { group: 'Profile' }],
          ),
        ),
      ),
    });
    let inset = 8;
    const stick = () => {
      const title = c.band.querySelector<HTMLElement>('button');
      const cell = title?.parentElement;
      if (!title || !cell) return;
      const gone = c.gridEl.scrollLeft - cell.offsetLeft;
      title.style.marginInlineStart = `${Math.max(0, Math.min(gone + inset, cell.offsetWidth - 120))}px`;
    };
    c.gridEl.addEventListener('scroll', stick);
    c.after(stick);
    c.demo.button('Scroll right', () => {
      c.gridEl.scrollLeft += 200;
      c.gridEl.dispatchEvent(new Event('scroll'));
    });
    c.demo.input('Label inset', { type: 'number', value: '8' }, (v) => {
      inset = Number(v);
      stick();
    });
  },
} satisfies Example;
