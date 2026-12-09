import type { Example } from '../../lib/examples.js';
import {
  createHeaderTemplates,
  type HeaderRenderer,
} from '@warlockcode/warui-core';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  createGrid,
  createHeaderTemplates,
  defineWarGrid,
  type ColumnDef,
  type HeaderRenderer,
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
const createPeopleGrid = (count = 500, options: Record<string, unknown> = {}) =>
  createGrid<any>({
    getRowId: (row) => String(row.id),
    defaultColDef: { sortable: true },
    rows: createPeople(count),
    columns: peopleColumns,
    ...options,
  });
const panel = target.appendChild(document.createElement('div'));
const addOutput = (label: string, initial = '', _title?: string) => {
  const result = panel.appendChild(document.createElement('output'));
  result.setAttribute('aria-label', label);
  result.value = initial;
  return result;
};
const grid = createPeopleGrid(200);
grid.setColumnWidth('age', 190);
grid.setColumnWidth('balance', 200);
let say = (_text: string) => {};
const header =
  (subtitle: string): HeaderRenderer =>
  (host, props) => {
    const title = document.createElement('strong');
    title.textContent =
      props.header + (props.sortState ? \` (\${props.sortState})\` : '');
    const small = document.createElement('small');
    small.textContent = \` \${subtitle} \`;
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = 'i';
    button.dataset.warNoSort = '';
    button.setAttribute('aria-label', \`About \${props.header}\`);
    button.addEventListener('click', () => say(\`\${props.header}: \${subtitle}\`));
    host.append(title, small, button);
  };
const templates = createHeaderTemplates({
  renderers: { age: header('years'), balance: header('USD') },
  getHeader: (id) => grid.getColumns().find((c) => c.id === id)?.header ?? id,
  getSort: (id) =>
    grid.getSortModel().find((s) => s.columnId === id)?.direction ?? null,
  toggleSort: (id) => grid.toggleSort(id),
});
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.grid = grid;
warGrid.selectionMode = 'multiple';
warGrid.label = 'People';
warGrid.viewOptions = {
  decorateHeader: (cell, columnId) => void templates(cell, columnId),
};
target.append(warGrid, panel);
const out = addOutput('Header info', 'Press an info button');
say = (text) => {
  out.value = text;
};
`;

export default {
  featureId: 'GRID-A07-F17',
  title: 'Custom header templates',
  description:
    '`headerRenderer` replaces header content with a framework component while still receiving the sort state, filter state and menu hooks. Built-in sort, resize and menu affordances can stay active or be fully delegated to the template. Header groups support their own templates.',
  expectedBehavior:
    'Salary and Score headers show a title, a subtitle and an info button. Clicking the header sorts; the info button does not.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'headerRenderer',
      description:
        'Specified name. In the snippet it comes from `<war-grid>` columns and the kit imported from the core package.',
    },
    {
      kind: 'Option',
      name: 'headerGroupRenderer',
      description:
        'Specified name. In the snippet it comes from `<war-grid>` columns and the kit imported from the core package.',
    },
    {
      kind: 'Option',
      name: 'HeaderRendererProps',
      description:
        'Specified name. In the snippet it comes from `<war-grid>` columns and the kit imported from the core package.',
    },
    {
      kind: 'Option',
      name: 'sortState',
      description:
        'Specified name. In the snippet it comes from `<war-grid>` columns and the kit imported from the core package.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const grid = createPeopleGrid(200);
    grid.setColumnWidth('age', 190);
    grid.setColumnWidth('balance', 200);
    let say = (_text: string) => {};
    const header =
      (subtitle: string): HeaderRenderer =>
      (host, props) => {
        const title = document.createElement('strong');
        title.textContent =
          props.header + (props.sortState ? ` (${props.sortState})` : '');
        const small = document.createElement('small');
        small.textContent = ` ${subtitle} `;
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = 'i';
        button.dataset.warNoSort = '';
        button.setAttribute('aria-label', `About ${props.header}`);
        button.addEventListener('click', () =>
          say(`${props.header}: ${subtitle}`),
        );
        host.append(title, small, button);
      };
    const templates = createHeaderTemplates({
      renderers: { age: header('years'), balance: header('USD') },
      getHeader: (id) =>
        grid.getColumns().find((c) => c.id === id)?.header ?? id,
      getSort: (id) =>
        grid.getSortModel().find((s) => s.columnId === id)?.direction ?? null,
      toggleSort: (id) => grid.toggleSort(id),
    });
    const demo = mountGridDemo(target, {
      grid,
      decorateHeader: (cell, columnId) => void templates(cell, columnId),
    });
    const out = demo.output('Header info', 'Press an info button');
    say = (text) => {
      out.value = text;
    };
  },
} satisfies Example;
