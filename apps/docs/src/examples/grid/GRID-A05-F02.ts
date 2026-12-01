import {
  createGrid,
  type GridApi,
  type GridSort,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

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
const ordinals = ['first', 'second', 'third', 'fourth', 'fifth'];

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
    const doc = target.ownerDocument;
    const prefix = 'a05f02';
    const mode = doc.createElement('select');
    for (const value of ['first', 'last', 'backend-default'])
      mode.add(new Option(value, value));
    mode.value = 'last';
    const modeLabel = doc.createElement('label');
    modeLabel.append('Default nulls order ', mode);
    const max = doc.createElement('input');
    max.type = 'number';
    max.min = '1';
    max.max = '5';
    max.value = '3';
    const maxLabel = doc.createElement('label');
    maxLabel.append('Maximum sort keys ', max);
    const multi = doc.createElement('input');
    multi.type = 'checkbox';
    multi.checked = true;
    const multiLabel = doc.createElement('label');
    multiLabel.append(multi, ' Multi-sort with Shift+click');
    const notice = doc.createElement('p');
    notice.setAttribute('role', 'status');
    notice.setAttribute('aria-label', 'Sort notice');
    const table = doc.createElement('table');
    table.setAttribute('aria-label', 'Orders');
    const region = doc.createElement('div');
    region.setAttribute('role', 'region');
    region.setAttribute('aria-label', 'Sort AST');
    const pre = doc.createElement('pre');
    region.append(pre);

    const limit = () =>
      Math.min(5, Math.max(1, Math.trunc(Number(max.value)) || 1));
    const resolve = (direction: 'asc' | 'desc'): 'first' | 'last' =>
      mode.value === 'first'
        ? 'first'
        : mode.value === 'last'
          ? 'last'
          : direction === 'asc'
            ? 'last'
            : 'first';
    const create = (): GridApi<Order> =>
      createGrid<Order>({
        batching: 'sync',
        rows: orders,
        columns: columnIds.map((id) => ({ id, field: id })),
        getRowId: (row) => row.id,
        maxSortKeys: limit(),
        defaultNullsOrder: mode.value as 'first' | 'last' | 'backend-default',
      });
    let grid = create();
    let sortKeys: GridSort[] = [];

    const render = () => {
      pre.textContent = JSON.stringify(grid.getQueryAst().sort);
      const head = doc.createElement('tr');
      for (const id of columnIds) {
        const th = doc.createElement('th');
        const at = sortKeys.findIndex((key) => key.columnId === id);
        const key = sortKeys[at];
        th.setAttribute(
          'aria-sort',
          at === 0 && key
            ? key.direction === 'asc'
              ? 'ascending'
              : 'descending'
            : 'none',
        );
        const button = doc.createElement('button');
        button.type = 'button';
        button.setAttribute('aria-label', `Sort by ${id}`);
        button.append(id);
        button.addEventListener('click', (event) => click(id, event.shiftKey));
        th.append(button);
        if (key) {
          const badge = doc.createElement('span');
          badge.textContent = ` ${at + 1}`;
          badge.setAttribute('aria-hidden', 'true');
          button.append(badge);
          if (at > 0) {
            const descId = `${prefix}-${id}-desc`;
            const desc = doc.createElement('span');
            desc.id = descId;
            desc.hidden = true;
            desc.textContent = `sorted ${ordinals[at] ?? String(at + 1)}, ${key.direction === 'asc' ? 'ascending' : 'descending'}`;
            button.setAttribute('aria-describedby', descId);
            th.append(desc);
          }
        }
        head.append(th);
      }
      const body = grid.getVisibleRows().map((row) => {
        const tr = doc.createElement('tr');
        for (const id of columnIds) {
          const td = doc.createElement('td');
          const value = row[id];
          td.textContent = value === null ? '\u2014' : String(value);
          tr.append(td);
        }
        return tr;
      });
      table.replaceChildren(head, ...body);
    };
    const flip = (key: GridSort): GridSort => {
      const direction = key.direction === 'asc' ? 'desc' : 'asc';
      return { columnId: key.columnId, direction, nulls: resolve(direction) };
    };
    const click = (id: string, additive: boolean) => {
      notice.textContent = '';
      const at = sortKeys.findIndex((key) => key.columnId === id);
      const existing = sortKeys[at];
      if (additive && multi.checked) {
        if (existing)
          sortKeys = sortKeys.map((k, i) => (i === at ? flip(k) : k));
        else {
          sortKeys = [
            ...sortKeys,
            { columnId: id, direction: 'asc', nulls: resolve('asc') },
          ];
          const over = sortKeys.length - limit();
          if (over > 0) {
            const dropped = sortKeys
              .slice(0, over)
              .map((k) => k.columnId)
              .join(', ');
            sortKeys = sortKeys.slice(over);
            notice.textContent = `Dropped the oldest sort key (${dropped}). Maximum is ${limit()}.`;
          }
        }
      } else if (existing && sortKeys.length === 1) sortKeys = [flip(existing)];
      else
        sortKeys = [{ columnId: id, direction: 'asc', nulls: resolve('asc') }];
      grid.setSort(sortKeys);
      render();
    };
    const rebuild = () => {
      grid.dispose();
      grid = create();
      grid.setSort(sortKeys);
      render();
    };
    mode.addEventListener('change', () => {
      notice.textContent = '';
      sortKeys = sortKeys.map((key) => ({
        ...key,
        nulls: resolve(key.direction),
      }));
      rebuild();
    });
    max.addEventListener('change', () => {
      max.value = String(limit());
      notice.textContent = '';
      if (sortKeys.length > limit()) {
        sortKeys = sortKeys.slice(-limit());
        notice.textContent = `Dropped the oldest sort keys. Maximum is ${limit()}.`;
      }
      rebuild();
    });
    target.append(modeLabel, maxLabel, multiLabel, notice, table, region);
    render();
  },
} satisfies Example;
