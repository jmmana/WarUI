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
  async (cursor) => {
    const start = Number(cursor ?? 0);
    await new Promise((resolve) => setTimeout(resolve, 200));
    return {
      rows: pageRows.slice(start, start + 40),
      nextCursor: start + 40 >= pageRows.length ? null : String(start + 40),
    };
  },
  (state) => {
    warGrid.api?.setRows(state.rows);
    count.set(String(state.rows.length));
  },
);
const scroller = warGrid.view!.gridElement;
scroller.addEventListener('scroll', () => void feed.onScroll(scroller, 120));
void feed.loadMore();
`;

export default {
  featureId: 'GRID-A19-F12',
  title: 'Infinite scroll',
  description:
    'Automatically fetches the next batch when the user scrolls within a threshold of the end. It is suited to exploratory browsing of long datasets where page boundaries add friction.',
  expectedBehavior:
    'Scrolling near the end appends the next batch automatically.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Event',
      name: 'onScroll',
      description: 'Loads the next batch near the end.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const { grid, demo } = mountPageDemo(target, { rows: [] });
    const count = demo.stat('Loaded', '0');
    const feed = createIncrementalRows(
      async (cursor) => {
        const start = Number(cursor ?? 0);
        await new Promise((resolve) => setTimeout(resolve, 200));
        return {
          rows: pageRows.slice(start, start + 40),
          nextCursor: start + 40 >= pageRows.length ? null : String(start + 40),
        };
      },
      (state) => {
        grid.setRows(state.rows);
        count.set(String(state.rows.length));
      },
    );
    const scroller = demo.view.gridElement;
    scroller.addEventListener(
      'scroll',
      () => void feed.onScroll(scroller, 120),
    );
    void feed.loadMore();
  },
} satisfies Example;
