import { pageAfterDataChange } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountPageDemo, pageRows } from './_demo/page-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  defineWarGrid,
  pageAfterDataChange,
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
let policy: 'first' | 'keep' = 'keep';
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'Tickets';
warGrid.rowData = pageRows;
warGrid.columns = pageColumns;
warGrid.gridOptions = {
  getRowId: (row: any) => row.id,
  defaultColDef: { sortable: true },
};
warGrid.pagination = { paginationPageSize: 25 };
target.append(warGrid);
const settle = () => {
  warGrid.paginationApi!.goToPage(
    pageAfterDataChange(
      policy,
      warGrid.paginationApi!.getPageIndex(),
      warGrid.api!.getRowCount(),
      warGrid.paginationApi!.getPageSize(),
    ),
  );
  warGrid.refresh();
};
warGrid.api!.on('sortChanged', settle);
addSelect(
  'After a change',
  [
    ['keep', 'Keep page'],
    ['first', 'First page'],
  ],
  (value) => (policy = value as 'keep'),
);
addButton('Last page', () => {
  warGrid.paginationApi!.last();
  warGrid.refresh();
});
addButton('Remove 100 rows', () => {
  warGrid.api?.setRows(
    pageRows.slice(0, Math.max(0, warGrid.api!.getRowCount() - 100)),
  );
  settle();
});
`;

export default {
  featureId: 'GRID-A19-F06',
  title: 'Pagination with sort, filter and data updates',
  description:
    'Defines how the current page reacts when sorting, filtering or row transactions change the dataset. Users should never land on an empty or confusing page after data changes.',
  expectedBehavior:
    'Sorting returns to page 1 with the first policy; removing rows never leaves an empty page.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'pageAfterDataChange',
      description: 'Page to show after a data change.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    let policy: 'first' | 'keep' = 'keep';
    const { grid, pager, demo, update } = mountPageDemo(target, {
      paging: { paginationPageSize: 25 },
    });
    const settle = () => {
      pager.goToPage(
        pageAfterDataChange(
          policy,
          pager.getPageIndex(),
          grid.getRowCount(),
          pager.getPageSize(),
        ),
      );
      update();
    };
    grid.on('sortChanged', settle);
    demo.select(
      'After a change',
      [
        ['keep', 'Keep page'],
        ['first', 'First page'],
      ],
      (value) => (policy = value as 'keep'),
    );
    demo.button('Last page', () => {
      pager.last();
      update();
    });
    demo.button('Remove 100 rows', () => {
      grid.setRows(pageRows.slice(0, Math.max(0, grid.getRowCount() - 100)));
      settle();
    });
  },
} satisfies Example;
