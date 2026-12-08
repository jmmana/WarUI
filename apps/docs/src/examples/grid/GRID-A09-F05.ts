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
const panel = target.appendChild(document.createElement('div'));
const addOutput = (label: string, initial = '', _title?: string) => {
  const result = panel.appendChild(document.createElement('output'));
  result.setAttribute('aria-label', label);
  result.value = initial;
  return result;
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
let say = (_: string) => {};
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
  announce: (message) => say(message),
  onSortChanged: () => warGrid.refresh(),
});
warGrid.label = 'Rows';
warGrid.grid = sortGrid;
warGrid.viewOptions = {
  getRows: () => sort.rows(),
};
target.append(warGrid, panel);
const status = addOutput(
  'Sort announcement',
  'Focus a header and press Enter',
  'Screen reader',
);
say = (message) => (status.textContent = message);
addButton('Clear sort', () => sort.clearSort());
`;

export default {
  featureId: 'GRID-A09-F05',
  title: 'Keyboard Sorting and Screen-Reader Announcements',
  description:
    'Sorting is fully usable from the keyboard. Enter or Space on a focused header cycles the sort, Shift+Enter adds the column to a multi-sort, and an optional shortcut clears all sorting. Every sort change is announced through a polite live region with localisable message templates.',
  expectedBehavior:
    'Enter on a focused header cycles the sort, Shift+Enter adds it, and the announcement region reads the result.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'announce',
      description: 'Receives the message of every sort change.',
    },
    { kind: 'Method', name: 'clearSort', description: 'Removes every sort.' },
  ],
  sources: gridSources(snippet),
  render(target) {
    let say = (_: string) => {};
    const { sort, demo } = mountSortDemo(target, sortSamples, sortColumns, {
      announce: (message) => say(message),
    });
    const status = demo.output(
      'Sort announcement',
      'Focus a header and press Enter',
      'Screen reader',
    );
    say = (message) => (status.textContent = message);
    demo.button('Clear sort', () => sort.clearSort());
  },
} satisfies Example;
