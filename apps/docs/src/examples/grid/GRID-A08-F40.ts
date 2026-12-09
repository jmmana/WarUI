import type { Example } from '../../lib/examples.js';
import { resolveTrackWidths } from '@warlockcode/warui-core';
import { mountColumnDemo, layoutColumns } from './_demo/column-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  attachColumnLayout,
  defineWarGrid,
  resolveTrackWidths,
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
const panel = target.appendChild(document.createElement('div'));
const addOutput = (label: string, initial = '', _title?: string) => {
  const result = panel.appendChild(document.createElement('output'));
  result.setAttribute('aria-label', label);
  result.value = initial;
  return result;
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
target.append(warGrid, panel);
const people = createPeople(200);
const c = attachColumnLayout<any>(warGrid, {
  rows: people,
  columnDefs: peopleColumns,
  columns: layoutColumns().slice(0, 4),
  getRowId: (row) => String(row.id),
});
const tracks = addInput(
  'Track widths',
  { value: '80px, 2fr, 1fr, minmax(120px, 20%)' },
  () => {},
);
const status = addOutput('Track status', '', 'Tracks');
addSelect(
  'Container width',
  [
    ['700', '700px'],
    ['1000', '1000px'],
  ],
  () => apply(),
);
const apply = () => {
  const select = toolbar.querySelector('select')!;
  try {
    const widths = resolveTrackWidths(
      tracks.value.split(/,(?![^(]*\\))/),
      Number(select.value),
    );
    c.layout.applyState(
      c.layout.all().map((x, i) => ({ id: x.id, width: widths[i] ?? x.width })),
    );
    status.textContent = widths.join(', ');
  } catch (error) {
    status.textContent = (error as Error).message;
  }
};
addButton('Apply tracks', apply);
`;

export default {
  featureId: 'GRID-A08-F40',
  title: 'CSS track sizing for columns',
  description:
    'A width descriptor can use supported CSS grid track syntax and resolve to measured pixels for scroll geometry. Invalid descriptors fall back to the configured default.',
  expectedBehavior:
    'Track values resolve to expected widths when the container changes.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'columnTrackWidth',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
    {
      kind: 'Option',
      name: 'validateTrackWidth()',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
    {
      kind: 'Option',
      name: 'getResolvedColumnWidth()',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const c = mountColumnDemo(target, { columns: layoutColumns().slice(0, 4) });
    const tracks = c.demo.input(
      'Track widths',
      { value: '80px, 2fr, 1fr, minmax(120px, 20%)' },
      () => {},
    );
    const status = c.demo.output('Track status', '', 'Tracks');
    c.demo.select(
      'Container width',
      [
        ['700', '700px'],
        ['1000', '1000px'],
      ],
      () => apply(),
    );
    const apply = () => {
      const select = c.demo.toolbar.querySelector('select')!;
      try {
        const widths = resolveTrackWidths(
          tracks.value.split(/,(?![^(]*\))/),
          Number(select.value),
        );
        c.layout.applyState(
          c.layout
            .all()
            .map((x, i) => ({ id: x.id, width: widths[i] ?? x.width })),
        );
        status.textContent = widths.join(', ');
      } catch (error) {
        status.textContent = (error as Error).message;
      }
    };
    c.demo.button('Apply tracks', apply);
  },
} satisfies Example;
