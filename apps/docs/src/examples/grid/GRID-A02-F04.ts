import {
  createGrid,
  defineWarGrid,
  type ColumnDef,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `import { useState, useRef } from 'react';
import { WarGrid } from '@warlockcode/warui-react';

// Call once at the app entry point.
defineWarGrid();

const columns = [
  { id: 'name', field: 'name', headerName: 'Name' },
  { id: 'price', field: 'price', headerName: 'Price' },
];

export function App() {
  const [rows, setRows] = useState([
    { id: 'p1', name: 'Alpha', price: 3 },
    { id: 'p2', name: 'Beta', price: 5 },
  ]);
  const [log, setLog] = useState('');
  const ref = useRef(null);

  return (
    <>
      <button onClick={() => setRows(r => [...r, { id: String(r.length+1), name: 'New', price: 0 }])}>
        Add row
      </button>
      <output>{log}</output>
      <WarGrid
        ref={ref}
        rowData={rows}
        columns={columns}
        selectionMode="single"
        onCellClick={e => setLog('cellClick: ' + JSON.stringify(e.detail))}
        onSelectionChange={e => setLog('selectionChange: ' + JSON.stringify(e.detail))}
      />
    </>
  );
}`;

type Item = { id: string | number; name: string; price: number };
const mirrorColumns: ColumnDef<Item>[] = [
  { id: 'name', field: 'name', header: 'Name', width: 180, sortable: true },
  { id: 'price', field: 'price', header: 'Price', width: 110, sortable: true },
];
const mirror = (rows: readonly Item[]) =>
  createGrid<Item>({
    batching: 'sync',
    rows,
    columns: mirrorColumns,
    getRowId: (row) => String(row.id),
  });

type GridEl = HTMLElement & {
  rowData: Record<string, unknown>[] | undefined;
  config: Record<string, unknown> | undefined;
  selectionMode: string;
};

const columns = [
  { id: 'name', field: 'name', headerName: 'Name' },
  { id: 'price', field: 'price', headerName: 'Price' },
];

let rows = [
  { id: 'p1', name: 'Alpha', price: 3 },
  { id: 'p2', name: 'Beta', price: 5 },
  { id: 'p3', name: 'Gamma', price: 7 },
];

export default {
  featureId: 'GRID-A02-F04',
  title: 'React component with declarative props',
  description:
    'The WarGrid React component maps props to the grid config and grid events to ' +
    'callback props. Only changed config keys are sent to the core on each render, ' +
    'and callback identity changes do not resubscribe.',
  expectedBehavior:
    'Adding a row updates the grid with only the rowData key changed. Clicking a ' +
    'cell fires onCellClick. The diff log shows which keys were written per render.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Component',
      name: 'WarGrid',
      description:
        'React forwardRef component wrapping <war-grid>. Props map to core config.',
    },
    {
      kind: 'Prop',
      name: 'rowData, columns, getRowId',
      description:
        'Grid configuration props. Only changed keys reach the core.',
    },
    {
      kind: 'Prop',
      name: 'onCellClick, onSelectionChange',
      description:
        'Callback props. Latest reference is always used without resubscribing.',
    },
    {
      kind: 'Prop',
      name: 'ref',
      description:
        'Exposes the native <war-grid> element; read .api for the GridApi.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// React only\n' + source,
  },
  render(target) {
    const doc = target.ownerDocument;
    const tag = defineWarGrid();
    const el = doc.createElement(tag) as GridEl;
    el.selectionMode = 'single';
    const demo = mountGridDemo<Item>(target, {
      grid: mirror(rows),
      label: 'Source rows',
      selection: 'single',
      editable: [],
      height: 220,
    });
    const applyProps = () => {
      el.config = { columns };
      el.rowData = rows as unknown as Record<string, unknown>[];
    };
    const diffLog = demo.output('Prop diff log', '', 'Prop diff');
    const eventLog = demo.log('Event log');
    const write = (text: string) => eventLog.add(text);

    el.addEventListener('war-cell-click', (event) => {
      write(`cellClick ${JSON.stringify((event as CustomEvent).detail)}`);
    });
    el.addEventListener('war-selection-change', (event) => {
      write(`selectionChange ${JSON.stringify((event as CustomEvent).detail)}`);
    });

    demo.box('<war-grid> element').append(el);
    applyProps();

    let addCount = 0;
    demo.button('Add row (rowData changes)', () => {
      addCount++;
      rows = [
        ...rows,
        {
          id: `new-${addCount}`,
          name: `New ${addCount}`,
          price: addCount * 10,
        },
      ];
      el.rowData = rows as unknown as Record<string, unknown>[];
      const previous = demo.grid;
      demo.setGrid(mirror(rows));
      previous.dispose();
      diffLog.value = `Prop update: rowData (${rows.length} rows)`;
    });
    demo.button('Toggle column (columns changes)', () => {
      const hasPrice =
        (el.config as Record<string, unknown> | undefined)?.columns === columns;
      const nextCols = hasPrice
        ? [{ id: 'name', field: 'name', headerName: 'Name' }]
        : columns;
      el.config = { columns: nextCols };
      diffLog.value = `Prop update: columns (${nextCols.length} col${nextCols.length > 1 ? 's' : ''})`;
    });
    demo.button('Change theme (simple prop)', () => {
      const current = el.getAttribute('theme');
      el.setAttribute('theme', current === 'dark' ? 'light' : 'dark');
      diffLog.value = `Prop update: theme = ${el.getAttribute('theme')}`;
    });
  },
} satisfies Example;
