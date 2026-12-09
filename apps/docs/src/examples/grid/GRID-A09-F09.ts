import { createRowSorter } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountSortDemo, sortSamples, sortColumns } from './_demo/sort-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  createGrid,
  createRowSorter,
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
const panel = target.appendChild(document.createElement('div'));
const addOutput = (label: string, initial = '', _title?: string) => {
  const result = panel.appendChild(document.createElement('output'));
  result.setAttribute('aria-label', label);
  result.value = initial;
  return result;
};
const options = { sortLocale: 'en' };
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
target.append(warGrid, panel);
sort.sortColumn('name');
addSelect(
  'Locale',
  [
    ['en', 'English'],
    ['sv', 'Swedish'],
  ],
  (value) => {
    options.sortLocale = value;
    const live = createRowSorter<(typeof sortSamples)[number]>(
      (row) => row.name,
      options,
    );
    addOutput('First and last', '', 'Order').textContent = [
      ...new Set(
        live(sortSamples, [{ columnId: 'name', direction: 'asc' }])
          .map((r) => r.name)
          .filter(Boolean),
      ),
    ].join(' < ');
  },
);
`;

export default {
  featureId: 'GRID-A09-F09',
  title: 'Locale-Aware Collation with Intl.Collator',
  description:
    'String sorting uses Intl.Collator, so accented letters, language-specific letters and case are ordered correctly for the chosen locale. Developers can set the locale and the collator options (sensitivity, caseFirst, ignorePunctuation) globally or per column. The grid creates one collator per configuration and reuses it, which keeps sorting fast.',
  expectedBehavior:
    'With Swedish, Å and Ö sort after Z; with English they sort with A and O.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'sortLocale',
      description: 'BCP 47 locale of the collator.',
    },
    {
      kind: 'Option',
      name: 'collatorOptions',
      description: 'Intl.Collator options.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const options = { sortLocale: 'en' };
    const { sort, demo } = mountSortDemo(
      target,
      sortSamples,
      sortColumns,
      options,
    );
    sort.sortColumn('name');
    demo.select(
      'Locale',
      [
        ['en', 'English'],
        ['sv', 'Swedish'],
      ],
      (value) => {
        options.sortLocale = value;
        const live = createRowSorter<(typeof sortSamples)[number]>(
          (row) => row.name,
          options,
        );
        demo.output('First and last', '', 'Order').textContent = [
          ...new Set(
            live(sortSamples, [{ columnId: 'name', direction: 'asc' }])
              .map((r) => r.name)
              .filter(Boolean),
          ),
        ].join(' < ');
      },
    );
  },
} satisfies Example;
