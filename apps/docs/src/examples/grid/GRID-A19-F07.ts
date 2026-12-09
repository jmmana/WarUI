import { rowNumberOf } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountPageDemo, pageColumns } from './_demo/page-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  defineWarGrid,
  rowNumberOf,
  type ColumnDef,
  type WarGridElement,
} from '@warlockcode/warui-core';

defineWarGrid();

const pageRows = Array.from({ length: 500 }, (_, i) => ({
  id: i + 1,
  subject: \`Ticket \${i + 1}\`,
  owner: ['Ana', 'Ben', 'Cleo', 'Dev'][(i * 7) % 4]!,
  amount: (i * 7919) % 900,
}));
const pageColumns: ColumnDef<any>[] = [
  { id: 'id', header: 'Id', field: 'id', width: 80 },
  { id: 'subject', header: 'Subject', field: 'subject', width: 220 },
  { id: 'owner', header: 'Owner', field: 'owner', width: 120 },
  { id: 'amount', header: 'Amount', field: 'amount', width: 120 },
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
let mode: 'absolute' | 'display' = 'absolute';
let page: { getVisibleRows(): readonly unknown[] } | undefined;
let state = () => ({ pageIndex: 0, pageSize: 25 });
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'Tickets';
warGrid.rowData = pageRows;
warGrid.columns = [
  {
    id: 'number',
    header: '#',
    width: 70,
    valueGetter: (row) =>
      rowNumberOf(page?.getVisibleRows().indexOf(row) ?? 0, state(), mode),
  },
  ...pageColumns,
];
warGrid.gridOptions = {
  getRowId: (row: any) => row.id,
  defaultColDef: { sortable: true },
};
warGrid.pagination = { paginationPageSize: 25 };
warGrid.viewOptions = {
  pinned: () => ({ number: 'left' }),
};
target.append(warGrid);
page = warGrid.api!;
state = () => warGrid.paginationApi!.getState();
warGrid.refresh();
addSelect(
  'Numbering',
  [
    ['absolute', 'Absolute'],
    ['display', 'Per page'],
  ],
  (value) => {
    mode = value as 'absolute';
    warGrid.refresh();
  },
);
`;

export default {
  featureId: 'GRID-A19-F07',
  title: 'Row numbering column',
  description:
    'Adds an optional auto-generated row number column that can be pinned to the left. Numbers can be display-order or absolute across pages, which helps users reference rows in conversation.',
  expectedBehavior:
    'The pinned number column restarts per page or continues across pages.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'rowNumberOf',
      description: 'Absolute or per-page row number.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    let mode: 'absolute' | 'display' = 'absolute';
    let page: { getVisibleRows(): readonly unknown[] } | undefined;
    let state = () => ({ pageIndex: 0, pageSize: 25 });
    const { grid, pager, demo, update } = mountPageDemo(target, {
      paging: { paginationPageSize: 25 },
      columns: [
        {
          id: 'number',
          header: '#',
          width: 70,
          valueGetter: (row) =>
            rowNumberOf(
              page?.getVisibleRows().indexOf(row) ?? 0,
              state(),
              mode,
            ),
        },
        ...pageColumns,
      ],
      view: { pinned: () => ({ number: 'left' }) },
    });
    page = grid;
    state = () => pager.getState();
    update();
    demo.select(
      'Numbering',
      [
        ['absolute', 'Absolute'],
        ['display', 'Per page'],
      ],
      (value) => {
        mode = value as 'absolute';
        update();
      },
    );
  },
} satisfies Example;
