import {
  createGrid,
  type GridApi,
  type GridSort,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

interface Order {
  id: number;
  customer: string;
  status: string;
  amount: number | null;
}

const orders: Order[] = [
  { id: 1, customer: 'Acme', status: 'open', amount: 120 },
  { id: 2, customer: 'Birch', status: 'paid', amount: null },
  { id: 3, customer: 'Cedar', status: 'open', amount: 80 },
  { id: 4, customer: 'Delta', status: 'paid', amount: 300 },
  { id: 5, customer: 'Echo', status: 'open', amount: null },
  { id: 6, customer: 'Foxtrot', status: 'shipped', amount: 45 },
  { id: 7, customer: 'Gamma', status: 'shipped', amount: 60 },
  { id: 8, customer: 'Helix', status: 'shipped', amount: null },
  { id: 9, customer: 'Indigo', status: 'open', amount: 15 },
  { id: 10, customer: 'Juno', status: 'paid', amount: 220 },
];
const columnIds = ['id', 'customer', 'status', 'amount'] as const;

const source = `const api = createGrid({
  rows, columns,
  maxSortKeys: 3,
  defaultNullsOrder: 'last',
});
api.setSort([
  { columnId: 'status', direction: 'asc' },
  { columnId: 'amount', direction: 'desc', nulls: 'last' },
]);
api.on('sortChange', ({ sort }) => console.log(sort)); // nulls is always explicit
api.setQueryAst({ ...api.getQueryAst(), sort: tooManyKeys }); // throws GridConfigError`;

export default {
  featureId: 'GRID-A05-F02',
  title: 'Sort nodes with multi-key and null ordering',
  description:
    'Sort orders by several keys in priority order with explicit null placement, so every backend produces the same row order.',
  expectedBehavior:
    'Each Shift+click appends a sort node and the header shows a priority badge. Changing the default nulls order rewrites the nulls value on existing nodes. Exceeding the maximum drops the oldest key and shows a notice.',
  controls: [],
  api: [
    {
      kind: 'Type',
      name: 'SortNode',
      description: 'A sort key with columnId, direction and explicit nulls.',
    },
    {
      kind: 'Option',
      name: 'maxSortKeys',
      description: 'Maximum number of sort keys. Defaults to 3.',
    },
    {
      kind: 'Option',
      name: 'defaultNullsOrder',
      description: 'first, last or backend-default for nodes without nulls.',
    },
    {
      kind: 'Method',
      name: 'setSort',
      description: 'Applies an ordered list of sort nodes.',
    },
    {
      kind: 'Event',
      name: 'sortChange',
      description: 'Fires once per change with the explicit sort nodes.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    let onOverflow: (dropped: string) => void = () => undefined;
    const create = (mode: string, limit: number): GridApi<Order> => {
      const grid = createGrid<Order>({
        batching: 'sync',
        rows: orders,
        columns: columnIds.map((id) => ({ id, field: id })),
        defaultColDef: { sortable: true },
        getRowId: (row) => String(row.id),
        maxSortKeys: limit,
        defaultNullsOrder: mode as 'first' | 'last' | 'backend-default',
      });
      // Past the limit the oldest key is dropped instead of being refused.
      return {
        ...grid,
        setSort(next) {
          const over = Math.max(0, next.length - limit);
          grid.setSort(next.slice(over));
          if (over)
            onOverflow(
              next
                .slice(0, over)
                .map((key) => key.columnId)
                .join(', '),
            );
        },
      };
    };
    let mode = 'last';
    let limit = 3;
    let grid = create(mode, limit);
    const demo = mountGridDemo(target, {
      grid,
      label: 'Orders',
      height: 400,
      selection: 'none',
      editable: [],
      hideStatus: true,
    });
    const notice = demo.output('Sort notice', '', 'Notice');
    const region = demo.code('Sort AST');
    region.setAttribute('role', 'region');
    let keys: readonly GridSort[] = [];
    onOverflow = (dropped) => {
      notice.value = `Dropped the oldest sort key (${dropped}). Maximum is ${limit}.`;
    };
    const show = () => {
      region.textContent = JSON.stringify(grid.getQueryAst().sort);
    };
    const watch = (instance: GridApi<Order>) => {
      instance.on('sortChange', () => {
        const next = instance.getQueryAst().sort;
        notice.value = '';
        keys = next;
        show();
      });
    };
    watch(grid);
    const rebuild = () => {
      const sort = keys.slice(-limit).map((key) => ({
        ...key,
        nulls:
          mode === 'backend-default'
            ? key.direction === 'asc'
              ? ('last' as const)
              : ('first' as const)
            : (mode as 'first' | 'last'),
      }));
      grid.dispose();
      grid = create(mode, limit);
      watch(grid);
      grid.setSort(sort);
      keys = grid.getQueryAst().sort;
      demo.setGrid(grid);
      show();
    };
    demo.select(
      'Default nulls order',
      ['first', 'last', 'backend-default'].map((v) => [v, v] as const),
      (value) => {
        mode = value;
        notice.value = '';
        rebuild();
      },
      'last',
    );
    const max = demo.input(
      'Maximum sort keys',
      { type: 'number', min: '1', max: '5' },
      () => undefined,
    );
    max.value = '3';
    max.addEventListener('change', () => {
      limit = Math.min(5, Math.max(1, Math.trunc(Number(max.value)) || 1));
      max.value = String(limit);
      notice.value = '';
      rebuild();
    });
    show();
  },
} satisfies Example;
