import { sortModelToQuery } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountSortDemo, sortSamples, sortColumns } from './_demo/sort-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  createGrid,
  createSortController,
  defineWarGrid,
  sortModelToQuery,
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
const addLog = (label = 'Event log', _title?: string) => {
  const list = panel.appendChild(document.createElement('ol'));
  list.setAttribute('aria-label', label);
  return {
    element: list,
    add: (message: string) =>
      (list.appendChild(document.createElement('li')).textContent = message),
    clear: () => list.replaceChildren(),
    get size() {
      return list.children.length;
    },
  };
};
const toolbar = target.appendChild(document.createElement('div'));
const addField = (label: string, control: HTMLElement) => {
  const wrapper = toolbar.appendChild(document.createElement('label'));
  wrapper.append(label + ' ', control);
  return control;
};
const addToggle = (
  label: string,
  checked: boolean,
  onChange: (checked: boolean) => void,
) => {
  const box = document.createElement('input');
  box.type = 'checkbox';
  box.checked = checked;
  box.addEventListener('input', () => onChange(box.checked));
  addField(label, box);
  return box;
};
let guard = true;
let note = (_: string) => {};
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
  onSortChanging: (event) => {
    const first = event.nextModel[0];
    if (guard && first?.columnId === 'id') {
      note('cancelled: Id');
      event.preventDefault();
    } else if (first?.columnId === 'amount')
      event.setModel([first, { columnId: 'id', direction: 'asc' }]);
  },
  onSortChanged: (model) => {
    note(\`sortChanged \${sortModelToQuery(model) || 'none'}\`);
    warGrid.refresh();
  },
});
warGrid.label = 'Rows';
warGrid.grid = sortGrid;
warGrid.viewOptions = {
  getRows: () => sort.rows(),
};
target.append(warGrid, panel);
const log = addLog('Sort events');
note = (message) => log.add(message);
addToggle('Guard Id column', true, (on) => (guard = on));
`;

export default {
  featureId: 'GRID-A09-F15',
  title: 'Sort Events and Cancellable Sort Changes',
  description:
    'The grid fires sortChanging before a sort is applied and sortChanged after rendering. sortChanging can be cancelled or can modify the proposed model. Both events include the previous model, the next model and the source of the change, which lets apps veto sorts, log analytics or enforce business rules.',
  expectedBehavior:
    'Sorting Id is refused while the guard is on; sorting Amount always adds Id as a second key.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Event',
      name: 'onSortChanging',
      description: 'Cancellable, with preventDefault and setModel.',
    },
    {
      kind: 'Event',
      name: 'onSortChanged',
      description: 'Fires after the model is applied.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    let guard = true;
    let note = (_: string) => {};
    const { demo } = mountSortDemo(target, sortSamples, sortColumns, {
      onSortChanging: (event) => {
        const first = event.nextModel[0];
        if (guard && first?.columnId === 'id') {
          note('cancelled: Id');
          event.preventDefault();
        } else if (first?.columnId === 'amount')
          event.setModel([first, { columnId: 'id', direction: 'asc' }]);
      },
      onSortChanged: (model) =>
        note(`sortChanged ${sortModelToQuery(model) || 'none'}`),
    });
    const log = demo.log('Sort events');
    note = (message) => log.add(message);
    demo.toggle('Guard Id column', true, (on) => (guard = on));
  },
} satisfies Example;
