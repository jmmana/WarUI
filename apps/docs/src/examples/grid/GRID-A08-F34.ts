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
const addCode = (title: string, initial = '') => {
  const pre = panel.appendChild(document.createElement('pre'));
  pre.setAttribute('aria-label', title);
  pre.textContent = initial;
  return pre;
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
warGrid.selectionMode = 'single';
target.append(warGrid, panel);
const people = createPeople(200);
const c = attachColumnLayout<any>(warGrid, {
  rows: people,
  columnDefs: peopleColumns,
  columns: layoutColumns({
    address: { priority: 3 },
    phone: { priority: 2 },
    email: { priority: 1 },
  }),
  getRowId: (row) => String(row.id),
});
const details = addCode('Hidden fields of the focused row');
let row = 0;
const show = () => {
  const data = warGrid.api!.getVisibleRows()[row];
  details.textContent =
    c.layout
      .autoHidden()
      .map((id) => \`\${id}: \${String(data?.[id as 'email'])}\`)
      .join('\\n') || 'Nothing is hidden';
};
addSelect(
  'Container width',
  [
    ['2000', 'Wide'],
    ['900', 'Narrow'],
  ],
  (w) => c.layout.applyResponsive(Number(w)),
);
c.gridElement.addEventListener('focusin', (event) => {
  const line = (event.target as HTMLElement).closest<HTMLElement>('[data-row]');
  if (line) row = Number(line.dataset.row);
  show();
});
c.after(show);
`;

export default {
  featureId: 'GRID-A08-F34',
  title: 'Responsive hidden-field details',
  description:
    'A responsive expander shows hidden fields for one record as a title-value list or editable form. This combines both adaptive-detail and responsive-collapse proposals.',
  expectedBehavior:
    'At narrow width the detail view includes the eligible hidden fields.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'responsiveDetails',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
    {
      kind: 'Option',
      name: 'detailsMode',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
    {
      kind: 'Option',
      name: 'toggleRowDetails()',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const c = mountColumnDemo(target, {
      columns: layoutColumns({
        address: { priority: 3 },
        phone: { priority: 2 },
        email: { priority: 1 },
      }),
      view: { selection: 'single' },
    });
    const details = c.demo.code('Hidden fields of the focused row');
    let row = 0;
    const show = () => {
      const data = c.demo.grid.getVisibleRows()[row];
      details.textContent =
        c.layout
          .autoHidden()
          .map((id) => `${id}: ${String(data?.[id as 'email'])}`)
          .join('\n') || 'Nothing is hidden';
    };
    c.demo.select(
      'Container width',
      [
        ['2000', 'Wide'],
        ['900', 'Narrow'],
      ],
      (w) => c.layout.applyResponsive(Number(w)),
    );
    c.gridEl.addEventListener('focusin', (event) => {
      const line = (event.target as HTMLElement).closest<HTMLElement>(
        '[data-row]',
      );
      if (line) row = Number(line.dataset.row);
      show();
    });
    c.after(show);
  },
} satisfies Example;
