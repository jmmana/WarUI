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
const addBox = (title: string) => {
  const section = panel.appendChild(document.createElement('section'));
  section.setAttribute('aria-label', title);
  section.appendChild(document.createElement('h3')).textContent = title;
  return section;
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
const addPicker = (label: string, onChange: (id: string) => void = () => {}) =>
  addSelect(
    label,
    c.layout.all().map((column) => [column.id, column.header] as const),
    onChange,
    'name',
  );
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
  layout: { maxPinnedRatio: 0.5, viewport: 800 },
});
let from = '';
c.after(() =>
  c.gridElement
    .querySelectorAll<HTMLElement>('[role="columnheader"]')
    .forEach((cell) => (cell.draggable = true)),
);
const zones = addBox('Pin drop zones');
c.gridElement.addEventListener(
  'dragstart',
  (event) => (from = c.header(event) ?? ''),
);
for (const [side, label] of [
  ['left', 'Pin left'],
  [null, 'Unpin'],
  ['right', 'Pin right'],
] as const) {
  const zone = target.ownerDocument.createElement('button');
  zone.type = 'button';
  zone.className = 'wgd-btn';
  zone.textContent = label;
  zone.addEventListener('dragover', (event) => event.preventDefault());
  zone.addEventListener(
    'drop',
    () => from && c.layout.pin(from, side, 'pointer'),
  );
  zone.addEventListener('click', () =>
    c.layout.pin(column.value, side, 'pointer'),
  );
  zones.append(zone);
}
const column = addPicker('Column');
`;

export default {
  featureId: 'GRID-A08-F11',
  title: 'Pin by Dragging and Pinned Overflow Guard',
  description:
    'Users can pin a column by dragging its header into a pinned region. The grid also stops pinned regions from consuming the whole viewport. This makes pinning direct to use while keeping the centre region usable.',
  expectedBehavior:
    "Dragging a header onto a pinned region's drop zone pins the column at the drop position, and dragging it out unpins it. If the pinned width would exceed the ratio, the most recently pinned columns are unpinned. A pinnedOverflow event fires and a dismissible notice appears.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'gridOptions.allowDragToPin',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
    {
      kind: 'Option',
      name: 'gridOptions.maxPinnedWidthRatio',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
    {
      kind: 'Event',
      name: 'event:columnPinned',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const c = mountColumnDemo(target, {
      layout: { maxPinnedRatio: 0.5, viewport: 800 },
    });
    let from = '';
    c.after(() =>
      c.gridEl
        .querySelectorAll<HTMLElement>('[role="columnheader"]')
        .forEach((cell) => (cell.draggable = true)),
    );
    const zones = c.demo.box('Pin drop zones');
    c.gridEl.addEventListener(
      'dragstart',
      (event) => (from = c.header(event) ?? ''),
    );
    for (const [side, label] of [
      ['left', 'Pin left'],
      [null, 'Unpin'],
      ['right', 'Pin right'],
    ] as const) {
      const zone = target.ownerDocument.createElement('button');
      zone.type = 'button';
      zone.className = 'wgd-btn';
      zone.textContent = label;
      zone.addEventListener('dragover', (event) => event.preventDefault());
      zone.addEventListener(
        'drop',
        () => from && c.layout.pin(from, side, 'pointer'),
      );
      zone.addEventListener('click', () =>
        c.layout.pin(column.value, side, 'pointer'),
      );
      zones.append(zone);
    }
    const column = c.picker('Column');
  },
} satisfies Example;
