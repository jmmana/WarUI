import {
  createAtom,
  createGrid,
  type FilterSlice,
  type GridSort,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `const sort = createAtom([]);
const api = createGrid({ rows, columns, stateAtoms: { sort } });
sort.set([{ columnId: 'qty', direction: 'desc' }]); // grid re-sorts in one update
api.subscribeSlice('sort', (value) => renderIndicator(value));
api.setSort([]);                                     // writes through to the atom`;

interface Row {
  id: string;
  qty: number;
  kind: string;
}

export default {
  featureId: 'GRID-A01-F31',
  title: 'External state atoms per slice',
  description:
    'The host supplies an atom for a state slice; grid commands write to it and its committed value is the shared source of truth.',
  expectedBehavior:
    'An external sorting update changes the row order and the sort indicator in one update. Changing only the filter leaves the sorting counter unchanged.',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'stateAtoms',
      description: 'Atoms for the sort, filter and selection slices.',
    },
    {
      kind: 'Function',
      name: 'createAtom',
      description: 'Creates a host-owned atom with optional validation.',
    },
    {
      kind: 'Method',
      name: 'subscribeSlice',
      description: 'Subscribes to one slice only.',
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
    const rows: Row[] = Array.from({ length: 6 }, (_, i) => ({
      id: `r${i + 1}`,
      qty: i + 1,
      kind: i % 2 ? 'odd' : 'even',
    }));
    const sort = createAtom<readonly GridSort[]>([]);
    const filter = createAtom<FilterSlice | undefined>(undefined);
    const api = createGrid<Row>({
      batching: 'sync',
      rows,
      getRowId: (row) => row.id,
      columns: [
        { id: 'qty', field: 'qty', sortable: true },
        { id: 'kind', field: 'kind', sortable: true },
      ],
      stateAtoms: { sort, filter },
    });
    let sortRenders = 0;
    let filterRenders = 0;
    const demo = mountGridDemo(target, {
      grid: api,
      label: 'Quantities',
      selection: 'none',
      editable: [],
      height: 260,
    });
    const order = demo.output('Row order', '', 'Visible rows');
    const indicator = demo.output(
      'Sort indicator',
      'Sort indicator: none',
      'Sort slice',
    );
    const counters = demo.output('Slice renders', '', 'Subscriber counters');
    const paint = () => {
      order.value = `Rows: ${api
        .getVisibleRows()
        .map((row) => row.id)
        .join(' ')}`;
      counters.value = `Sort renders: ${sortRenders}; filter renders: ${filterRenders}`;
    };
    api.subscribeSlice('sort', (value) => {
      sortRenders++;
      indicator.value = `Sort indicator: ${
        value.map((s) => `${s.columnId} ${s.direction}`).join(', ') || 'none'
      }`;
      paint();
    });
    api.subscribeSlice('filter', () => {
      filterRenders++;
      paint();
    });
    demo.button('Sort descending (atom)', () =>
      sort.set([{ columnId: 'qty', direction: 'desc' }]),
    );
    demo.button('Filter odd rows (atom)', () =>
      filter.set({ columnId: 'kind', text: 'odd' }),
    );
    demo.button('Clear filter (atom)', () => filter.set(undefined));
    paint();
  },
} satisfies Example;
