import type { Example } from '../../lib/examples.js';
import { createColumnSet, validateColumns } from '@warlockcode/warui-core';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  createColumnSet,
  createGrid,
  defineWarGrid,
  validateColumns,
  type ColumnDef,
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
const addCode = (title: string, initial = '') => {
  const pre = panel.appendChild(document.createElement('pre'));
  pre.setAttribute('aria-label', title);
  pre.textContent = initial;
  return pre;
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
const columns = createColumnSet({
  columns: [
    { id: 'name', field: 'name', header: 'Name', sortable: true },
    { id: 'age', field: 'age', header: 'Age', sortable: true },
    { id: 'company', field: 'company', header: 'Company', sortable: true },
  ],
});
const usable = () =>
  columns.getColumns().map(({ resizable: _r, type: _t, ...c }) => c) as never;
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.grid = createPeopleGrid(200, { columns: usable() });
warGrid.selectionMode = 'multiple';
warGrid.label = 'People';
target.append(warGrid, panel);
const editor = document.createElement('textarea');
editor.setAttribute('aria-label', 'Column definitions');
editor.rows = 6;
editor.style.width = '100%';
editor.value =
  '[\\n {"id":"company","field":"company","header":"Employer","sortable":true},\\n {"id":"name","field":"name","header":"Name","sortable":true},\\n {"id":"email","field":"email","header":"Email","widht":220}\\n]';
panel.append(editor);
const problems = addCode('Validator');
addButton('Apply definitions', () => {
  let next: { id: string }[];
  try {
    next = JSON.parse(editor.value) as { id: string }[];
  } catch (error) {
    problems.textContent = String(error);
    return;
  }
  for (const column of warGrid.api!.getColumns())
    columns.setState(column.id, { width: column.width ?? 150 });
  const sort = warGrid.api!.getSortModel();
  problems.textContent =
    validateColumns(next)
      .map((p) => p.message)
      .join('\\n') || 'No problems';
  columns.setColumns(next);
  const grid = createPeopleGrid(200, { columns: usable() });
  grid.setSort(sort.filter((s) => next.some((c) => c.id === s.columnId)));
  warGrid.grid = grid;
});
`;

export default {
  featureId: 'GRID-A07-F28',
  title: 'Runtime column definition updates and dev validation',
  description:
    'Columns can be replaced or patched at runtime via `setColumns` and `updateColumn`. Definitions are matched by id so that user state such as width, order, sort and pinning is preserved. A dev-mode validator reports unknown keys, conflicting options and a11y omissions with actionable messages, and the validator is stripped from production builds.',
  expectedBehavior:
    'Edit the column definitions as JSON and apply them: widths you dragged and the sort are kept by id, and typos are reported with a suggestion.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'setColumns',
      description:
        'Specified name. In the snippet it comes from `<war-grid>` columns and the kit imported from the core package.',
    },
    {
      kind: 'Option',
      name: 'updateColumn',
      description:
        'Specified name. In the snippet it comes from `<war-grid>` columns and the kit imported from the core package.',
    },
    {
      kind: 'Option',
      name: 'getColumns',
      description:
        'Specified name. In the snippet it comes from `<war-grid>` columns and the kit imported from the core package.',
    },
    {
      kind: 'Option',
      name: 'onColumnsChange',
      description:
        'Specified name. In the snippet it comes from `<war-grid>` columns and the kit imported from the core package.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const columns = createColumnSet({
      columns: [
        { id: 'name', field: 'name', header: 'Name', sortable: true },
        { id: 'age', field: 'age', header: 'Age', sortable: true },
        { id: 'company', field: 'company', header: 'Company', sortable: true },
      ],
    });
    const usable = () =>
      columns
        .getColumns()
        .map(({ resizable: _r, type: _t, ...c }) => c) as never;
    const demo = mountGridDemo(target, {
      grid: createPeopleGrid(200, { columns: usable() }),
    });
    const editor = document.createElement('textarea');
    editor.setAttribute('aria-label', 'Column definitions');
    editor.rows = 6;
    editor.style.width = '100%';
    editor.value =
      '[\n {"id":"company","field":"company","header":"Employer","sortable":true},\n {"id":"name","field":"name","header":"Name","sortable":true},\n {"id":"email","field":"email","header":"Email","widht":220}\n]';
    demo.panel.append(editor);
    const problems = demo.code('Validator');
    demo.button('Apply definitions', () => {
      let next: { id: string }[];
      try {
        next = JSON.parse(editor.value) as { id: string }[];
      } catch (error) {
        problems.textContent = String(error);
        return;
      }
      for (const column of demo.grid.getColumns())
        columns.setState(column.id, { width: column.width ?? 150 });
      const sort = demo.grid.getSortModel();
      problems.textContent =
        validateColumns(next)
          .map((p) => p.message)
          .join('\n') || 'No problems';
      columns.setColumns(next);
      const grid = createPeopleGrid(200, { columns: usable() });
      grid.setSort(sort.filter((s) => next.some((c) => c.id === s.columnId)));
      demo.setGrid(grid);
    });
  },
} satisfies Example;
