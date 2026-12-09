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
const panel = target.appendChild(document.createElement('div'));
const addOutput = (label: string, initial = '', _title?: string) => {
  const result = panel.appendChild(document.createElement('output'));
  result.setAttribute('aria-label', label);
  result.value = initial;
  return result;
};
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
let scope = 'page';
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
warGrid.pagination = { paginationPageSize: 20 };
warGrid.viewOptions = {
  isRowSelected: (id) => selection.isSelected(id),
  onRowActivate: (id, _row, event) => {
    if (event.shiftKey) selection.extendTo(id, ids());
    else if (event.ctrlKey || event.metaKey || event.type === 'keydown')
      selection.toggle(id, 'ui');
    else selection.set([id], 'ui');
  },
};
target.append(warGrid, panel);
const ids = (): string[] =>
  warGrid.api!.getVisibleRows().map((row: any) => String(row.id));
const state = addOutput('Header checkbox', 'none');
const rowsOfScope = () =>
  scope === 'page'
    ? ids()
    : pageRows
        .filter((row) => scope === 'all' || row.owner === 'Ana')
        .map((row) => String(row.id));
addSelect(
  'Scope',
  [
    ['page', 'Current page'],
    ['filtered', 'Filtered (owner Ana)'],
    ['all', 'All rows'],
  ],
  (value) => {
    scope = value;
    state.textContent = selection.getScopeState(rowsOfScope());
  },
);
addButton('Header checkbox', () => {
  selection.toggleScope(rowsOfScope());
  state.textContent = selection.getScopeState(rowsOfScope());
});
`;

export default {
  featureId: 'GRID-A11-F05',
  title: 'Header select-all with configurable scope',
  description:
    'The header checkbox selects or deselects all rows within a configurable scope: the current page, all filtered rows, or all rows in the data set. It shows an indeterminate state when only part of the scope is selected. Making the scope explicit prevents users from accidentally acting on hidden rows.',
  expectedBehavior:
    'The header button selects the page, the filtered rows or all rows and reports all, some or none.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'toggleScope',
      description: 'Selects a scope, or clears it when already full.',
    },
    {
      kind: 'Method',
      name: 'getScopeState',
      description: 'all, some or none.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    let scope = 'page';
    const { selection, ids, demo } = mountSelectDemo(target, {
      paging: { paginationPageSize: 20 },
    });
    const state = demo.output('Header checkbox', 'none');
    const rowsOfScope = () =>
      scope === 'page'
        ? ids()
        : pageRows
            .filter((row) => scope === 'all' || row.owner === 'Ana')
            .map((row) => String(row.id));
    demo.select(
      'Scope',
      [
        ['page', 'Current page'],
        ['filtered', 'Filtered (owner Ana)'],
        ['all', 'All rows'],
      ],
      (value) => {
        scope = value;
        state.textContent = selection.getScopeState(rowsOfScope());
      },
    );
    demo.button('Header checkbox', () => {
      selection.toggleScope(rowsOfScope());
      state.textContent = selection.getScopeState(rowsOfScope());
    });
  },
} satisfies Example;
