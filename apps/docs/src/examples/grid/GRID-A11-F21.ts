import type { Example } from '../../lib/examples.js';
import { pageRows } from './_demo/page-demo.js';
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
let page = 0;
const selection = createKitSelection({
  onSelectionChanged: () => warGrid.refresh(),
});
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'Tickets';
warGrid.rowData = pageRows.slice(0, 20);
warGrid.columns = pageColumns;
warGrid.gridOptions = {
  getRowId: (row: any) => row.id,
  defaultColDef: { sortable: true },
};
warGrid.selectionMode = 'multiple';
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
const fetchPage = () =>
  Promise.resolve(
    pageRows.slice(page * 20, page * 20 + 20).map((row) => ({ ...row })),
  );
const reload = () =>
  void fetchPage().then((rows) => {
    warGrid.api?.setRows(rows);
    warGrid.refresh();
  });
addButton('Select 3 and 4', () => selection.set(['3', '4']));
addButton('Reload', reload);
addButton('Other page', () => {
  page = 1 - page;
  reload();
});
`;

export default {
  featureId: 'GRID-A11-F21',
  title: 'Selection with remote data and server reloads',
  description:
    "Preserves the selection by stable row keys when data is reloaded from a server, including server-side paging and filtering. It supports a compact 'all except' model for selecting very large remote data sets that are not fully loaded. The application can send this model to the server for bulk operations.",
  expectedBehavior:
    'Reloading the server page keeps the same records selected even though the objects are new.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'reconcile',
      description: 'Selection by stable key survives reloads.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    let page = 0;
    const { grid, selection, demo } = mountSelectDemo(target, {
      rows: pageRows.slice(0, 20),
    });
    const fetchPage = () =>
      Promise.resolve(
        pageRows.slice(page * 20, page * 20 + 20).map((row) => ({ ...row })),
      );
    const reload = () =>
      void fetchPage().then((rows) => {
        grid.setRows(rows);
        demo.refresh();
      });
    demo.button('Select 3 and 4', () => selection.set(['3', '4']));
    demo.button('Reload', reload);
    demo.button('Other page', () => {
      page = 1 - page;
      reload();
    });
  },
} satisfies Example;
