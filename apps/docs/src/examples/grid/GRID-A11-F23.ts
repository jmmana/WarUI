import type { Example } from '../../lib/examples.js';
import { mountSelectDemo } from './_demo/select-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  attachGridKeyboard,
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
attachGridKeyboard(warGrid.view!.gridElement, {
  getBounds: () => ({ rowCount: ids().length, colCount: 4 }),
  scrollToRow: (row) => warGrid.scrollToRow(row),
  onAction: (action, from) => {
    const id = ids()[from.row];
    if (action === 'selectAll') selection.toggleScope(ids());
    else if (id) selection.toggle(id, 'keyboard');
  },
});
addButton('Select row 400 and show it', () => {
  selection.set(['400']);
  warGrid.view!.scrollToRow(399);
});
addButton('Back to top', () => warGrid.view!.scrollToRow(0));
`;

export default {
  featureId: 'GRID-A11-F23',
  title: 'Focus and selection with row and column virtualization',
  description:
    'Ensures that keyboard focus and selection work when only a window of rows and columns exists in the DOM. The focused cell is kept rendered even when scrolled away, and ARIA counts reflect the full data set. Without this, virtualization breaks screen readers and focus.',
  expectedBehavior:
    'Ctrl+End reaches the last of 500 virtualized rows and the selection stays after scrolling back.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'scrollToRow',
      description: 'Renders a virtualized row before focusing it.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const { selection, demo } = mountSelectDemo(target, { keyboard: true });
    demo.button('Select row 400 and show it', () => {
      selection.set(['400']);
      demo.view.scrollToRow(399);
    });
    demo.button('Back to top', () => demo.view.scrollToRow(0));
  },
} satisfies Example;
