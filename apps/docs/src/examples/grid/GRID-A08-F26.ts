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
target.append(warGrid);
const people = createPeople(200);
const c = attachColumnLayout<any>(warGrid, {
  rows: people,
  columnDefs: peopleColumns,
  columns: layoutColumns(),
  getRowId: (row) => String(row.id),
});
const setDirection = (dir: 'ltr' | 'rtl') => {
  warGrid.view!.element.dir = dir;
  c.layout.setDirection(dir);
  c.render();
};
addSelect(
  'Direction',
  [
    ['ltr', 'Left to right'],
    ['rtl', 'Right to left'],
  ],
  (d) => setDirection(d as 'rtl'),
);
addButton('Pin Name to start', () => c.layout.pin('name', 'start'));
c.headerKeys((id, event) => {
  if (
    !event.altKey ||
    (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')
  )
    return false;
  c.layout.keyboardResize(id, event.key);
  return true;
});
`;

export default {
  featureId: 'GRID-A08-F26',
  title: 'RTL-Aware Column Management',
  description:
    'All column management behaviour mirrors correctly in right-to-left layouts: resize handles, pin sides, drag indicators, keyboard arrows and menu placement. WarGrid is then usable for Arabic, Hebrew and Persian interfaces.',
  expectedBehavior:
    "In RTL, resize handles appear on the inline-end edge, and dragging toward the inline-end widens the column. 'start' pins to the right side. Keyboard reorder with ArrowLeft moves toward the inline-end. The context menu opens aligned to the inline-start.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "gridOptions.direction ('ltr'|'rtl'|'auto')",
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
    {
      kind: 'Option',
      name: "columnDef.pinned ('start'|'end' aliases)",
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const c = mountColumnDemo(target);
    const setDirection = (dir: 'ltr' | 'rtl') => {
      c.demo.view.element.dir = dir;
      c.layout.setDirection(dir);
      c.render();
    };
    c.demo.select(
      'Direction',
      [
        ['ltr', 'Left to right'],
        ['rtl', 'Right to left'],
      ],
      (d) => setDirection(d as 'rtl'),
    );
    c.demo.button('Pin Name to start', () => c.layout.pin('name', 'start'));
    c.headerKeys((id, event) => {
      if (
        !event.altKey ||
        (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')
      )
        return false;
      c.layout.keyboardResize(id, event.key);
      return true;
    });
  },
} satisfies Example;
