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
const addBox = (title: string) => {
  const section = panel.appendChild(document.createElement('section'));
  section.setAttribute('aria-label', title);
  section.appendChild(document.createElement('h3')).textContent = title;
  return section;
};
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
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'People';
warGrid.height = 320;
target.append(warGrid, panel);
const people = createPeople(200);
const c = attachColumnLayout<any>(warGrid, {
  rows: people,
  columnDefs: peopleColumns,
  columns: layoutColumns({
    age: { hidden: true },
    gender: { hidden: true },
  }),
  getRowId: (row) => String(row.id),
});
const runs = addBox('Hidden column runs');
const list = target.ownerDocument.createElement('div');
runs.append(list);
c.after(() =>
  list.replaceChildren(
    ...c.layout.hiddenRuns().map((run) => {
      const button = target.ownerDocument.createElement('button');
      button.type = 'button';
      button.className = 'wgd-btn';
      button.textContent = \`Reveal \${run.ids.join(', ')} before \${run.before ?? 'the end'}\`;
      button.addEventListener('click', () =>
        c.layout.setVisible(run.ids, true),
      );
      return button;
    }),
  ),
);
addButton('Hide company', () => c.layout.setVisible(['company'], false));
`;

export default {
  featureId: 'GRID-A08-F37',
  title: 'Hidden-column boundary indicators',
  description:
    'Headers can display a small actionable indicator where a run of hidden columns occurs. Its actions restore eligible columns from that run.',
  expectedBehavior:
    'Hiding two adjacent columns produces one indicator at their logical boundary.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'showHiddenColumnIndicators',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
    {
      kind: 'Option',
      name: 'getHiddenRun()',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
    {
      kind: 'Option',
      name: 'revealColumns()',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const c = mountColumnDemo(target, {
      columns: layoutColumns({
        age: { hidden: true },
        gender: { hidden: true },
      }),
    });
    const runs = c.demo.box('Hidden column runs');
    const list = target.ownerDocument.createElement('div');
    runs.append(list);
    c.after(() =>
      list.replaceChildren(
        ...c.layout.hiddenRuns().map((run) => {
          const button = target.ownerDocument.createElement('button');
          button.type = 'button';
          button.className = 'wgd-btn';
          button.textContent = `Reveal ${run.ids.join(', ')} before ${run.before ?? 'the end'}`;
          button.addEventListener('click', () =>
            c.layout.setVisible(run.ids, true),
          );
          return button;
        }),
      ),
    );
    c.demo.button('Hide company', () =>
      c.layout.setVisible(['company'], false),
    );
  },
} satisfies Example;
