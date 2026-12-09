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
const pageRows = Array.from({ length: 500 }, (_, i) => ({
  id: i + 1,
  subject: \`Ticket \${i + 1}\`,
  owner: ['Ana', 'Ben', 'Cleo', 'Dev'][(i * 7) % 4]!,
  amount: (i * 7919) % 900,
}));
const toolbar = target.appendChild(document.createElement('div'));
const addStat = (label: string, initial = '') => {
  const element = toolbar.appendChild(document.createElement('span'));
  const set = (text: string) => (element.textContent = label + ': ' + text);
  set(initial);
  return { element, set };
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
warGrid.rowData = [];
warGrid.columns = pageColumns;
warGrid.gridOptions = {
  getRowId: (row: any) => row.id,
  defaultColDef: { sortable: true },
};
target.append(warGrid);
const size = 30;
let page = 0;
const feed = createIncrementalRows((cursor) => {
  const start = Number(cursor ?? 0);
  return Promise.resolve({
    rows: pageRows.slice(start, start + size),
    nextCursor: start + size >= 150 ? null : String(start + size),
  });
});
const where = addStat('Page', '1 (total unknown)');
const show = () => {
  warGrid.api?.setRows(
    feed.getState().rows.slice(page * size, (page + 1) * size),
  );
  where.set(\`\${page + 1} (total unknown)\`);
  previous.disabled = page === 0;
  next.disabled =
    feed.getState().done && (page + 1) * size >= feed.getState().rows.length;
};
const previous = addButton('Previous', () => {
  page -= 1;
  show();
});
const next = addButton('Next', () => {
  const ready =
    (page + 2) * size <= feed.getState().rows.length
      ? Promise.resolve()
      : feed.loadMore();
  void ready.then(() => {
    page += 1;
    show();
  });
});
void feed.loadMore().then(show);
`;

export default {
  featureId: 'GRID-A19-F14',
  title: 'Cursor-based and unknown-total pagination',
  description:
    'Supports backends that return next/previous cursors instead of offsets, or that cannot cheaply count total rows. The pager adapts by hiding unknown totals and the page jump while keeping next/previous navigation.',
  expectedBehavior:
    'The pager shows only Previous and Next with no total, and Next is disabled at the last cursor.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'createIncrementalRows',
      description: 'Cursor based, total optional.',
    },
    { kind: 'Option', name: 'nextCursor', description: 'null ends the data.' },
  ],
  sources: gridSources(snippet),
  render(target) {
    const { grid, demo } = mountPageDemo(target, { rows: [] });
    const size = 30;
    let page = 0;
    const feed = createIncrementalRows((cursor) => {
      const start = Number(cursor ?? 0);
      return Promise.resolve({
        rows: pageRows.slice(start, start + size),
        nextCursor: start + size >= 150 ? null : String(start + size),
      });
    });
    const where = demo.stat('Page', '1 (total unknown)');
    const show = () => {
      grid.setRows(feed.getState().rows.slice(page * size, (page + 1) * size));
      where.set(`${page + 1} (total unknown)`);
      previous.disabled = page === 0;
      next.disabled =
        feed.getState().done &&
        (page + 1) * size >= feed.getState().rows.length;
    };
    const previous = demo.button('Previous', () => {
      page -= 1;
      show();
    });
    const next = demo.button('Next', () => {
      const ready =
        (page + 2) * size <= feed.getState().rows.length
          ? Promise.resolve()
          : feed.loadMore();
      void ready.then(() => {
        page += 1;
        show();
      });
    });
    void feed.loadMore().then(show);
  },
} satisfies Example;
