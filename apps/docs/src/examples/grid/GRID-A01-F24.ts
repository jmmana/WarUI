import {
  PersistedStateError,
  type PersistedSlice,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';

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
    const include = slices.filter((slice) => values[slice] !== false);
    const api = createPeopleGrid(500, {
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
    const demo = mountGridDemo(target, { grid: api });
    const slots: (string | undefined)[] = [undefined, undefined, undefined];
    const status = demo.output('State status', '', 'Saved views');
    const view = demo.code('Current state JSON');
    const paint = () => {
      view.textContent = JSON.stringify(api.exportState(), null, 1);
    };
    // Header clicks and row selection in the grid change the exported state too.
    api.subscribe((state) => state.version, paint);
    const load = (text: string) => {
      try {
        const result = api.importState(text, { include });
        status.value = [result.announcement, ...result.warnings].join('. ');
      } catch (error) {
        status.value =
          error instanceof PersistedStateError
            ? error.message
            : 'Import failed';
      }
      paint();
    };
    demo.button('Sort by age', () => {
      api.setSort([{ columnId: 'age', direction: 'asc' }]);
      paint();
    });
    demo.button('Select rows 1-3', () => {
      api.setSelection(['1', '2', '3']);
      paint();
    });
    slots.forEach((_, i) => {
      demo.button(`Save to slot ${i + 1}`, () => {
        slots[i] = JSON.stringify(api.exportState({ include }));
        status.value = `Saved slot ${i + 1}`;
      });
      demo.button(`Load slot ${i + 1}`, () => {
        const text = slots[i];
        if (text) load(text);
        else status.value = `Slot ${i + 1} is empty`;
      });
    });
    demo.button('Load legacy v1 sample', () =>
      load(
        '{"version":1,"sortBy":"company","columns":[{"id":"name"},{"id":"gone"}]}',
      ),
    );
    demo.button('Load invalid JSON', () => load('{oops'));
    paint();
  },
} satisfies Example;
