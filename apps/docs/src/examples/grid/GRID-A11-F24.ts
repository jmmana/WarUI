import { createHierarchySelection } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountPageDemo, pageRows } from './_demo/page-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  createHierarchySelection,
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
const rows = pageRows.slice(0, 24).map((row) => ({
  ...row,
  subject: row.id <= 4 ? \`Team \${row.id}\` : \`· member \${row.id}\`,
}));
const tree = createHierarchySelection(
  rows.map((row) => ({
    id: String(row.id),
    parentId: row.id <= 4 ? null : String((row.id % 4) + 1),
  })),
);
const marks = { all: '[x]', some: '[-]', none: '[ ]' };
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'Tickets';
warGrid.rowData = rows;
warGrid.columns = pageColumns;
warGrid.gridOptions = {
  getRowId: (row: any) => row.id,
  defaultColDef: { sortable: true },
};
warGrid.viewOptions = {
  isRowSelected: (id) => tree.getState(id) === 'all',
  onRowActivate: (id) => {
    tree.toggle(id);
    warGrid.refresh();
  },
  renderCell: (host, row, columnId, value) => {
    if (columnId !== 'subject') return false;
    host.textContent = \`\${marks[tree.getState(String(row.id))]} \${String(value)}\`;
    return true;
  },
};
target.append(warGrid);
addButton('Toggle Team 1', () => {
  tree.toggle('1');
  warGrid.refresh();
});
`;

export default {
  featureId: 'GRID-A11-F24',
  title: 'Hierarchical selection for grouped and tree rows',
  description:
    'Selecting a group or parent row can cascade to its descendants. Parents show an indeterminate state when only some children are selected. The arrow keys expand and collapse nodes in tree mode. This is needed for folder-like or grouped data sets.',
  expectedBehavior:
    'Selecting a team selects its members; selecting one member makes the team partial.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'createHierarchySelection',
      description: 'Parents cascade to leaves and report some when partial.',
    },
    { kind: 'Method', name: 'getState', description: 'all, some or none.' },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = pageRows.slice(0, 24).map((row) => ({
      ...row,
      subject: row.id <= 4 ? `Team ${row.id}` : `· member ${row.id}`,
    }));
    const tree = createHierarchySelection(
      rows.map((row) => ({
        id: String(row.id),
        parentId: row.id <= 4 ? null : String((row.id % 4) + 1),
      })),
    );
    const marks = { all: '[x]', some: '[-]', none: '[ ]' };
    const { demo } = mountPageDemo(target, {
      rows,
      view: {
        isRowSelected: (id) => tree.getState(id) === 'all',
        onRowActivate: (id) => {
          tree.toggle(id);
          warGrid.refresh();
        },
        renderCell: (host, row, columnId, value) => {
          if (columnId !== 'subject') return false;
          host.textContent = `${marks[tree.getState(String(row.id))]} ${String(value)}`;
          return true;
        },
      },
    });
    demo.button('Toggle Team 1', () => {
      tree.toggle('1');
      demo.refresh();
    });
  },
} satisfies Example;
