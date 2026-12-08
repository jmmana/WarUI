import { pageStateToQuery, queryToPageState } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountPageDemo } from './_demo/page-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  defineWarGrid,
  pageStateToQuery,
  queryToPageState,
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
const addInput = (
  label: string,
  attributes: Record<string, string>,
  onInput: (value: string, box: HTMLInputElement) => void,
) => {
  const box = document.createElement('input');
  for (const [name, value] of Object.entries(attributes))
    box.setAttribute(name, value);
  box.addEventListener('input', () => onInput(box.value, box));
  addField(label, box);
  return box;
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
const box = addInput(
  'Query',
  { type: 'text', value: 'page=3&size=50' },
  () => {},
);
addButton(
  'Save',
  () => (box.value = pageStateToQuery(warGrid.paginationApi!.getState())),
);
addButton('Restore', () => {
  const saved = queryToPageState(box.value);
  if (saved.pageSize) warGrid.paginationApi!.setPageSize(saved.pageSize);
  if (saved.pageIndex !== undefined)
    warGrid.paginationApi!.goToPage(saved.pageIndex);
  warGrid.refresh();
});
`;

export default {
  featureId: 'GRID-A19-F24',
  title: 'Pagination and scroll state persistence',
  description:
    'Serialises the page index, page size and infinite-scroll position into a state object or URL, and restores it on load. Users can bookmark, share or return to the exact place they left.',
  expectedBehavior:
    'Save, change page and restore: the same page and size come back.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'pageStateToQuery',
      description: 'Serialises page and size.',
    },
    {
      kind: 'Method',
      name: 'queryToPageState',
      description: 'Restores them, ignoring invalid values.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const { pager, demo, update } = mountPageDemo(target, {
      paging: { paginationPageSize: 25 },
    });
    const box = demo.input(
      'Query',
      { type: 'text', value: 'page=3&size=50' },
      () => {},
    );
    demo.button('Save', () => (box.value = pageStateToQuery(pager.getState())));
    demo.button('Restore', () => {
      const saved = queryToPageState(box.value);
      if (saved.pageSize) pager.setPageSize(saved.pageSize);
      if (saved.pageIndex !== undefined) pager.goToPage(saved.pageIndex);
      update();
    });
  },
} satisfies Example;
