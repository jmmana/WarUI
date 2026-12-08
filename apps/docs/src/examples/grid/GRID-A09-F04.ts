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
let glyphs = ['▲', '▼'];
let controller: { priority(id: string): number } | undefined;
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
  decorateHeader: (cell, columnId) => {
    const rank = controller?.priority(columnId) ?? 0;
    const mark = cell.querySelector('.wg-sort');
    if (!mark || !rank) return;
    const key = sortGrid.getSortModel()[rank - 1];
    mark.textContent = \`\${glyphs[key?.direction === 'desc' ? 1 : 0]}\${rank}\`;
  },
};
target.append(warGrid);
controller = sort;
sort.setSortModel([{ columnId: 'priority', direction: 'asc' }]);
addSelect(
  'Icons',
  [
    ['tri', 'Triangles'],
    ['arrow', 'Arrows'],
  ],
  (value) => {
    glyphs = value === 'arrow' ? ['↑', '↓'] : ['▲', '▼'];
    warGrid.refresh();
  },
);
`;

export default {
  featureId: 'GRID-A09-F04',
  title: 'Sort Direction and Priority Indicators',
  description:
    'Sorted headers show a direction glyph and a priority badge, including when only one column is sorted. Glyphs are replaceable.',
  expectedBehavior:
    'Sorted headers show the chosen glyph and a priority number.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'priority',
      description: 'One-based position of a column in the sort.',
    },
    {
      kind: 'Option',
      name: 'decorateHeader',
      description: 'Replaces the default indicator.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    let glyphs = ['▲', '▼'];
    let controller: { priority(id: string): number } | undefined;
    const { grid, sort, demo } = mountSortDemo(
      target,
      sortSamples,
      sortColumns,
      {},
      {
        decorateHeader: (cell, columnId) => {
          const rank = controller?.priority(columnId) ?? 0;
          const mark = cell.querySelector('.wg-sort');
          if (!mark || !rank) return;
          const key = sortGrid.getSortModel()[rank - 1];
          mark.textContent = `${glyphs[key?.direction === 'desc' ? 1 : 0]}${rank}`;
        },
      },
    );
    controller = sort;
    sort.setSortModel([{ columnId: 'priority', direction: 'asc' }]);
    demo.select(
      'Icons',
      [
        ['tri', 'Triangles'],
        ['arrow', 'Arrows'],
      ],
      (value) => {
        glyphs = value === 'arrow' ? ['↑', '↓'] : ['▲', '▼'];
        demo.refresh();
      },
    );
  },
} satisfies Example;
