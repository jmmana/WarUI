import { queryToSortModel, sortModelToQuery } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountSortDemo, sortSamples, sortColumns } from './_demo/sort-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  createGrid,
  createSortController,
  defineWarGrid,
  queryToSortModel,
  sortModelToQuery,
  type ColumnDef,
  type WarGridElement,
} from '@warlockcode/warui-core';

defineWarGrid();

const sortSamples = Array.from({ length: 120 }, (_, i) => ({
  id: i + 1,
  name:
    ['Åsa', 'Zoe', 'Émile', 'adam', 'Örjan', 'Noah', '', null][(i * 3) % 8] ??
    null,
  file: \`file\${(i * 37) % 120}\`,
  amount: i % 11 === 5 ? NaN : (i * 7919) % 500,
  due: new Date(2024, (i * 5) % 12, ((i * 11) % 27) + 1),
  done: i % 3 === 0,
  priority: ['High', 'Low', 'Medium'][i % 3]!,
}));
const sortColumns: ColumnDef<any>[] = [
  { id: 'id', header: 'Id', field: 'id', width: 70 },
  { id: 'name', header: 'Name', field: 'name' },
  { id: 'file', header: 'File', field: 'file' },
  { id: 'amount', header: 'Amount', field: 'amount' },
  {
    id: 'due',
    header: 'Due',
    field: 'due',
    valueFormatter: (value: unknown) =>
      (value as Date).toLocaleDateString('en', {
        month: 'short',
        year: 'numeric',
      }),
  },
  { id: 'done', header: 'Done', field: 'done', width: 90 },
  { id: 'priority', header: 'Priority', field: 'priority' },
];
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
const sortGrid = createGrid<any>({
  manualSorting: true,
  maxSortKeys: 6,
  defaultColDef: { sortable: true },
  rows: sortSamples,
  columns: sortColumns,
  getRowId: (row: any) => row.id,
});
const sort = createSortController(sortGrid, {
  onSortChanged: () => warGrid.refresh(),
});
warGrid.label = 'Rows';
warGrid.grid = sortGrid;
warGrid.viewOptions = {
  getRows: () => sort.rows(),
};
target.append(warGrid, panel);
const result = addOutput('Restore result', 'Nothing restored');
const box = addInput(
  'Query',
  { type: 'text', value: 'priority:asc,amount:desc,ghost:up' },
  () => {},
);
addButton('Restore', () => {
  const { sort: model, rejected } = queryToSortModel(
    box.value,
    sortColumns.map((c) => c.id),
  );
  sort.setSortModel(model);
  result.textContent = \`applied \${model.length}, ignored \${rejected.join(' ') || 'none'}\`;
});
addButton(
  'Copy current',
  () => (box.value = sortModelToQuery(sort.getSortModel())),
);
`;

export default {
  featureId: 'GRID-A09-F22',
  title: 'Persisting and Restoring Sort State',
  description:
    'The sort state can be serialised and restored, for example from a URL or from local storage. Restoring ignores invalid entries and reports them, so shared links and saved views work reliably.',
  expectedBehavior:
    'Restoring a shared query applies the valid keys and lists the ignored ones.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'sortModelToQuery',
      description: 'Serialises the sort.',
    },
    {
      kind: 'Method',
      name: 'queryToSortModel',
      description: 'Restores it and reports rejected entries.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const { sort, demo } = mountSortDemo(target, sortSamples, sortColumns);
    const result = demo.output('Restore result', 'Nothing restored');
    const box = demo.input(
      'Query',
      { type: 'text', value: 'priority:asc,amount:desc,ghost:up' },
      () => {},
    );
    demo.button('Restore', () => {
      const { sort: model, rejected } = queryToSortModel(
        box.value,
        sortColumns.map((c) => c.id),
      );
      sort.setSortModel(model);
      result.textContent = `applied ${model.length}, ignored ${rejected.join(' ') || 'none'}`;
    });
    demo.button(
      'Copy current',
      () => (box.value = sortModelToQuery(sort.getSortModel())),
    );
  },
} satisfies Example;
