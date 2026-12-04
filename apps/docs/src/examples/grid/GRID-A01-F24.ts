import {
  createGrid,
  PersistedStateError,
  type PersistedSlice,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

const source = `const saved = JSON.stringify(api.exportState({ include: ['columns', 'query'] }));
const { warnings, announcement } = api.importState(saved, { include: ['columns', 'query'] });
// createGrid({ initialState, stateMigrations: { 1: (old) => upgrade(old) } })
// one commit; a thrown PersistedStateError leaves the grid unchanged`;

const slices: readonly PersistedSlice[] = [
  'columns',
  'query',
  'selection',
  'viewport',
];

export default {
  featureId: 'GRID-A01-F24',
  title: 'State serialisation and hydration',
  description:
    'Versioned JSON export and import of columns, query, selection and viewport with migrations.',
  expectedBehavior:
    'Loading restores only the included slices. The legacy v1 sample is migrated and a notice appears. Invalid JSON is rejected without changing current state.',
  controls: slices.map((slice) => ({
    name: slice,
    label: `Include ${slice}`,
    type: 'checkbox' as const,
    default: true,
  })),
  api: [
    {
      kind: 'Function',
      name: 'exportState',
      description: 'Exports included slices as versioned JSON-ready data.',
    },
    {
      kind: 'Function',
      name: 'importState',
      description:
        'Validates, migrates and filters imported state without side effects.',
    },
    {
      kind: 'Option',
      name: 'stateMigrations',
      description: 'Migrations keyed by the version they upgrade from.',
    },
    { kind: 'Option', name: 'include', description: 'Slices to persist.' },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target, values) {
    const doc = target.ownerDocument;
    const include = slices.filter((slice) => values[slice] !== false);
    const api = createGrid<{
      id: string;
      name: string;
      price: number;
      stock: number;
    }>({
      batching: 'sync',
      rows: [1, 2, 3, 4, 5].map((n) => ({
        id: String(n),
        name: `Product ${n}`,
        price: 50 - n,
        stock: n,
      })),
      columns: [
        { id: 'name', field: 'name', sortable: true },
        { id: 'price', field: 'price', sortable: true },
        { id: 'stock', field: 'stock', sortable: true },
      ],
      getRowId: (row) => row.id,
      stateMigrations: {
        1: (old) => ({
          ...old,
          query: {
            sort: [
              { columnId: String(old.sortBy ?? 'name'), direction: 'asc' },
            ],
          },
        }),
      },
    });
    const slots: (string | undefined)[] = [undefined, undefined, undefined];
    const view = doc.createElement('pre');
    view.setAttribute('aria-label', 'Current state');
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    const paint = () => {
      view.textContent = JSON.stringify(api.exportState(), null, 1);
    };
    const load = (text: string) => {
      try {
        const result = api.importState(text, { include });
        status.textContent = [result.announcement, ...result.warnings].join(
          '. ',
        );
      } catch (error) {
        status.textContent =
          error instanceof PersistedStateError
            ? error.message
            : 'Import failed';
      }
      paint();
    };
    const buttons = slots.flatMap((_, i) => [
      action(doc, `Save to slot ${i + 1}`, () => {
        slots[i] = JSON.stringify(api.exportState({ include }));
        status.textContent = `Saved slot ${i + 1}`;
      }),
      action(doc, `Load slot ${i + 1}`, () => {
        const text = slots[i];
        if (text) load(text);
        else status.textContent = `Slot ${i + 1} is empty`;
      }),
    ]);
    target.append(
      action(doc, 'Sort by price', () => {
        api.setSort([{ columnId: 'price', direction: 'asc' }]);
        paint();
      }),
      action(doc, 'Select rows 1-3', () => {
        api.setSelection(['1', '2', '3']);
        paint();
      }),
      ...buttons,
      action(doc, 'Load legacy v1 sample', () =>
        load(
          '{"version":1,"sortBy":"stock","columns":[{"id":"name"},{"id":"gone"}]}',
        ),
      ),
      action(doc, 'Load invalid JSON', () => load('{oops')),
      status,
      view,
    );
    paint();
  },
} satisfies Example;
