import { createBlockCache } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountPageDemo, pageRows } from './_demo/page-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  createBlockCache,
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
type Row = (typeof pageRows)[number];
const total = 10000;
const cache = createBlockCache<Row>({
  blockSize: 100,
  maxBlocksInCache: 4,
  load: (start, end) =>
    Promise.resolve(
      Array.from({ length: end - start }, (_, i) => ({
        id: start + i + 1,
        subject: \`Remote \${start + i + 1}\`,
        owner: 'Server',
        amount: (start + i) % 900,
      })),
    ),
});
const view = () =>
  Array.from(
    { length: total },
    (_, i) =>
      cache.getRow(i) ?? {
        id: i + 1,
        subject: 'Loading',
        owner: '',
        amount: 0,
      },
  );
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'Tickets';
warGrid.rowData = pageRows;
warGrid.columns = pageColumns;
warGrid.gridOptions = {
  getRowId: (row: any) => row.id,
  defaultColDef: { sortable: true },
};
warGrid.viewOptions = {
  getRows: view,
};
target.append(warGrid, panel);
const blocks = addOutput('Cached blocks', '');
const load = (first: number) =>
  void cache.ensure(first, first + 20).then(() => {
    blocks.textContent = cache.getCachedBlocks().join(', ');
    warGrid.refresh();
  });
const scroller = warGrid.view!.gridElement;
scroller.addEventListener('scroll', () =>
  load(Math.floor(scroller.scrollTop / 34)),
);
addButton('Jump to row 5000', () => {
  warGrid.view!.scrollToRow(4999);
  load(4999);
});
load(0);
`;

export default {
  featureId: 'GRID-A19-F15',
  title: 'Server-backed infinite scroll with block cache',
  description:
    'Loads rows in fixed-size blocks on demand as the viewport moves, caches a bounded number of blocks, and evicts the rest. Very large remote datasets can then be scrolled with constant memory usage.',
  expectedBehavior: 'Scrolling loads blocks of 100; at most 4 stay cached.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'createBlockCache',
      description: 'Loads fixed blocks on demand with LRU eviction.',
    },
    {
      kind: 'Method',
      name: 'ensure',
      description: 'Loads the blocks of a range.',
    },
    {
      kind: 'Method',
      name: 'getCachedBlocks',
      description: 'Blocks in memory.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    type Row = (typeof pageRows)[number];
    const total = 10000;
    const cache = createBlockCache<Row>({
      blockSize: 100,
      maxBlocksInCache: 4,
      load: (start, end) =>
        Promise.resolve(
          Array.from({ length: end - start }, (_, i) => ({
            id: start + i + 1,
            subject: `Remote ${start + i + 1}`,
            owner: 'Server',
            amount: (start + i) % 900,
          })),
        ),
    });
    const view = () =>
      Array.from(
        { length: total },
        (_, i) =>
          cache.getRow(i) ?? {
            id: i + 1,
            subject: 'Loading',
            owner: '',
            amount: 0,
          },
      );
    const { demo } = mountPageDemo(target, { view: { getRows: view } });
    const blocks = demo.output('Cached blocks', '');
    const load = (first: number) =>
      void cache.ensure(first, first + 20).then(() => {
        blocks.textContent = cache.getCachedBlocks().join(', ');
        demo.refresh();
      });
    const scroller = demo.view.gridElement;
    scroller.addEventListener('scroll', () =>
      load(Math.floor(scroller.scrollTop / 34)),
    );
    demo.button('Jump to row 5000', () => {
      demo.view.scrollToRow(4999);
      load(4999);
    });
    load(0);
  },
} satisfies Example;
