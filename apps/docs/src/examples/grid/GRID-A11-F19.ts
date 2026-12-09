import type { Example } from '../../lib/examples.js';
import { mountSelectDemo } from './_demo/select-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  createKitSelection,
  defineWarGrid,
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
const selection = createKitSelection({
  onSelectionChanged: () => warGrid.refresh(),
});
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'Tickets';
warGrid.rowData = pageRows;
warGrid.columns = pageColumns;
warGrid.gridOptions = {
  getRowId: (row: any) => row.id,
  defaultColDef: { sortable: true },
};
warGrid.selectionMode = 'multiple';
warGrid.pagination = { paginationPageSize: 10 };
warGrid.viewOptions = {
  isRowSelected: (id) => selection.isSelected(id),
  onRowActivate: (id, _row, event) => {
    if (event.shiftKey) selection.extendTo(id, ids());
    else if (event.ctrlKey || event.metaKey || event.type === 'keydown')
      selection.toggle(id, 'ui');
    else selection.set([id], 'ui');
  },
};
target.append(warGrid);
const ids = (): string[] =>
  warGrid.api!.getVisibleRows().map((row: any) => String(row.id));
addButton('Select 2 and 5', () => selection.set(['2', '5']));
addButton('Next page', () => {
  warGrid.paginationApi!.next();
  warGrid.refresh();
});
addButton('Previous page', () => {
  warGrid.paginationApi!.previous();
  warGrid.refresh();
});
`;

export default {
  featureId: 'GRID-A11-F19',
  title: 'Selection preserved across paging',
  description:
    "Keeps selected rows selected when the user moves between pages, so the selection is a data-set-level concept rather than a page-level one. A badge shows the total selected count across pages. A 'Show selected only' view helps users review their choices.",
  expectedBehavior:
    'Rows selected on page 1 are still selected after paging away and back.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'getSelectedIds',
      description: 'The selection is keyed by row id, not by page.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const { selection, pager, demo, update } = mountSelectDemo(target, {
      paging: { paginationPageSize: 10 },
    });
    demo.button('Select 2 and 5', () => selection.set(['2', '5']));
    demo.button('Next page', () => {
      pager.next();
      update();
    });
    demo.button('Previous page', () => {
      pager.previous();
      update();
    });
  },
} satisfies Example;
