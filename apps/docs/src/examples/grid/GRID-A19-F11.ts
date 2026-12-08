import { createIncrementalRows } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountPageDemo, pageRows } from './_demo/page-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  createIncrementalRows,
  defineWarGrid,
  type ColumnDef,
  type WarGridElement,
} from '@warlockcode/warui-core';

defineWarGrid();

const pageColumns: ColumnDef<any>[] = [
  { id: 'id', header: 'Id', field: 'id', width: 80 },
  { id: 'subject', header: 'Subject', field: 'subject', width: 220 },
  { id: 'owner', header: 'Owner', field: 'owner', width: 120 },
  { id: 'amount', header: 'Amount', field: 'amount', width: 120 },
];
const toolbar = target.appendChild(document.createElement('div'));
const addStat = (label: string, initial = '') => {
  const element = toolbar.appendChild(document.createElement('span'));
  const set = (text: string) => (element.textContent = label + ': ' + text);
  set(initial);
  return { element, set };
};
const pageRows = Array.from({ length: 500 }, (_, i) => ({
  id: i + 1,
  subject: \`Ticket \${i + 1}\`,
  owner: ['Ana', 'Ben', 'Cleo', 'Dev'][(i * 7) % 4]!,
  amount: (i * 7919) % 900,
}));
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
warGrid.rowData = [];
warGrid.columns = pageColumns;
warGrid.gridOptions = {
  getRowId: (row: any) => row.id,
  defaultColDef: { sortable: true },
};
target.append(warGrid);
const count = addStat('Loaded', '0');
const feed = createIncrementalRows(
  (cursor) => {
    const start = Number(cursor ?? 0);
    return Promise.resolve({
      rows: pageRows.slice(start, start + 40),
      nextCursor: start + 40 >= 200 ? null : String(start + 40),
      total: 200,
    });
  },
  (state) => {
    warGrid.api?.setRows(state.rows);
    count.set(\`\${state.rows.length} of \${state.total ?? '?'}\`);
    more.disabled = state.loading || state.done;
  },
);
const more = addButton('Load more', () => void feed.loadMore(), {
  primary: true,
});
void feed.loadMore();
`;

export default {
  featureId: 'GRID-A19-F11',
  title: 'Load-more button',
  description:
    "Appends the next batch of rows when the user activates a 'Load more' button at the end of the grid. This avoids surprise loading from scroll position and keeps the user in control of data volume.",
  expectedBehavior:
    'Each press appends 40 rows until all 200 are loaded, then the button is disabled.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'createIncrementalRows',
      description: 'Appends batches',
    },
    {
      kind: 'Option',
      name: 'concurrent calls share one request.',
      description: '',
    },
    { kind: 'Method', name: 'loadMore', description: 'Loads the next batch.' },
  ],
  sources: gridSources(snippet),
  render(target) {
    const { grid, demo } = mountPageDemo(target, { rows: [] });
    const count = demo.stat('Loaded', '0');
    const feed = createIncrementalRows(
      (cursor) => {
        const start = Number(cursor ?? 0);
        return Promise.resolve({
          rows: pageRows.slice(start, start + 40),
          nextCursor: start + 40 >= 200 ? null : String(start + 40),
          total: 200,
        });
      },
      (state) => {
        grid.setRows(state.rows);
        count.set(`${state.rows.length} of ${state.total ?? '?'}`);
        more.disabled = state.loading || state.done;
      },
    );
    const more = demo.button('Load more', () => void feed.loadMore(), {
      primary: true,
    });
    void feed.loadMore();
  },
} satisfies Example;
