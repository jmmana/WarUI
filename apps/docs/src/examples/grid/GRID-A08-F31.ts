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
const addPicker = (label: string, onChange: (id: string) => void = () => {}) =>
  addSelect(
    label,
    c.layout.all().map((column) => [column.id, column.header] as const),
    onChange,
    'name',
  );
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
let dragged = '';
c.after(() =>
  c.gridElement
    .querySelectorAll<HTMLElement>('[role="columnheader"]')
    .forEach((cell) => (cell.draggable = true)),
);
c.gridElement.addEventListener(
  'dragstart',
  (event) => (dragged = c.header(event) ?? ''),
);
const result = addOutput('Dispatched action', 'none', 'Drop targets');
const column = addPicker('Column');
for (const action of ['Group', 'Hide'] as const) {
  const run = (id: string) => {
    result.textContent = \`\${action} \${id}\`;
    if (action === 'Hide') c.layout.setVisible([id], false);
  };
  const button = addButton(\`\${action} by this column\`, () => run(column.value));
  button.addEventListener('dragover', (event) => event.preventDefault());
  button.addEventListener('drop', () => dragged && run(dragged));
}
`;

export default {
  featureId: 'GRID-A08-F31',
  title: 'Column drag action targets',
  description:
    'A toolbar appears during a header drag and presents supported actions such as sort, filter, group or hide. A valid drop dispatches the same command as its keyboard equivalent.',
  expectedBehavior:
    'Dropping on Group dispatches the command once with the dragged column ID.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'columnDropActions',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
    {
      kind: 'Option',
      name: 'canDropColumnAction',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
    {
      kind: 'Option',
      name: 'onColumnDropAction',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const c = mountColumnDemo(target);
    let dragged = '';
    c.after(() =>
      c.gridEl
        .querySelectorAll<HTMLElement>('[role="columnheader"]')
        .forEach((cell) => (cell.draggable = true)),
    );
    c.gridEl.addEventListener(
      'dragstart',
      (event) => (dragged = c.header(event) ?? ''),
    );
    const result = c.demo.output('Dispatched action', 'none', 'Drop targets');
    const column = c.picker('Column');
    for (const action of ['Group', 'Hide'] as const) {
      const run = (id: string) => {
        result.textContent = `${action} ${id}`;
        if (action === 'Hide') c.layout.setVisible([id], false);
      };
      const button = c.demo.button(`${action} by this column`, () =>
        run(column.value),
      );
      button.addEventListener('dragover', (event) => event.preventDefault());
      button.addEventListener('drop', () => dragged && run(dragged));
    }
  },
} satisfies Example;
