import type { Example } from '../../lib/examples.js';
import { mountSortDemo, sortSamples, sortColumns } from './_demo/sort-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  createGrid,
  createSortController,
  defineWarGrid,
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
const options: {
  nullsPosition: 'first' | 'last';
  emptyStringPosition: 'first' | 'last';
  nanPosition: 'first' | 'last';
} = {
  nullsPosition: 'last',
  emptyStringPosition: 'last',
  nanPosition: 'last',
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
  ...options,
  onSortChanged: () => warGrid.refresh(),
});
warGrid.label = 'Rows';
warGrid.grid = sortGrid;
warGrid.viewOptions = {
  getRows: () => sort.rows(),
};
target.append(warGrid);
sort.sortColumn('name');
addSelect(
  'Blanks',
  [
    ['last', 'Last'],
    ['first', 'First'],
  ],
  (value) => {
    options.nullsPosition =
      options.emptyStringPosition =
      options.nanPosition =
        value as 'first';
    sort.refreshSort();
    warGrid.refresh();
  },
);
`;

export default {
  featureId: 'GRID-A09-F11',
  title: 'Null, Empty and NaN Placement',
  description:
    'Developers choose where null, undefined, empty strings and NaN appear: first, last, or treated like an ordinary value. The placement can either stay fixed in both directions or reverse when the sort direction reverses. Each category can be configured separately, which removes ambiguity around missing data.',
  expectedBehavior:
    'Blank names and NaN amounts stay where the select puts them in both directions.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'nullsPosition',
      description: 'first, last or value.',
    },
    {
      kind: 'Option',
      name: 'emptyStringPosition',
      description: 'Placement of empty strings.',
    },
    { kind: 'Option', name: 'nanPosition', description: 'Placement of NaN.' },
    {
      kind: 'Option',
      name: 'placementFollowsDirection',
      description: 'Reverse placement on descending sorts.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const options: {
      nullsPosition: 'first' | 'last';
      emptyStringPosition: 'first' | 'last';
      nanPosition: 'first' | 'last';
    } = {
      nullsPosition: 'last',
      emptyStringPosition: 'last',
      nanPosition: 'last',
    };
    const { sort, demo } = mountSortDemo(
      target,
      sortSamples,
      sortColumns,
      options,
    );
    sort.sortColumn('name');
    demo.select(
      'Blanks',
      [
        ['last', 'Last'],
        ['first', 'First'],
      ],
      (value) => {
        options.nullsPosition =
          options.emptyStringPosition =
          options.nanPosition =
            value as 'first';
        sort.refreshSort();
        demo.refresh();
      },
    );
  },
} satisfies Example;
