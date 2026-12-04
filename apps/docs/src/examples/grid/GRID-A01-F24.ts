import {
  exportPersistedState,
  importPersistedState,
  PersistedStateError,
  type PersistedSlice,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

const source = `const saved = JSON.stringify(exportPersistedState(current, { include: ['columns', 'query'] }));
const { state, warnings, announcement } = importPersistedState(saved, {
  knownColumnIds: new Set(columnIds),
  stateMigrations: { 1: (old) => upgrade(old) },
});
// apply \`state\` in one commit; a thrown PersistedStateError leaves state unchanged`;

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
      name: 'exportPersistedState',
      description: 'Exports included slices as versioned JSON-ready data.',
    },
    {
      kind: 'Function',
      name: 'importPersistedState',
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
    const columnIds = new Set(['name', 'price', 'stock']);
    let current = {
      columns: [{ id: 'name' }, { id: 'price' }, { id: 'stock' }],
      query: { sort: [] as { columnId: string; direction: 'asc' | 'desc' }[] },
      selection: { inclusive: true, ids: [] as string[] },
      viewport: { anchorRowId: '1', offset: 0 },
    };
    const slots: (string | undefined)[] = [undefined, undefined, undefined];
    const view = doc.createElement('pre');
    view.setAttribute('aria-label', 'Current state');
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    const paint = () => {
      view.textContent = JSON.stringify(current, null, 1);
    };
    const load = (text: string) => {
      try {
        const result = importPersistedState(text, {
          include,
          knownColumnIds: columnIds,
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
        current = { ...current, ...(result.state as object) } as typeof current;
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
        slots[i] = JSON.stringify(exportPersistedState(current, { include }));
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
        current = {
          ...current,
          query: { sort: [{ columnId: 'price', direction: 'asc' }] },
        };
        paint();
      }),
      action(doc, 'Select rows 1-3', () => {
        current = {
          ...current,
          selection: { inclusive: true, ids: ['1', '2', '3'] },
        };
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
