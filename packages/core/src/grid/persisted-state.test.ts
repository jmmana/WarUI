import { expect, it } from 'vitest';
import {
  CURRENT_STATE_VERSION,
  exportPersistedState,
  hashPersistedState,
  importPersistedState,
  PersistedStateError,
} from './persisted-state.js';

const source = {
  columns: [{ id: 'name', width: 120 }, { id: 'price' }],
  query: { sort: [{ columnId: 'price', direction: 'asc' as const }] },
  selection: { inclusive: true, ids: ['1', '2'] },
  viewport: { anchorRowId: '40', offset: 4 },
  expandedGroups: ['g1'],
};

it('round-trips to an identical hash, regardless of key order', () => {
  const exported = exportPersistedState(source);
  const json = JSON.stringify(exported);
  const { state } = importPersistedState(json);
  expect(hashPersistedState(state)).toBe(hashPersistedState(exported));
  const reordered = Object.fromEntries(
    Object.entries(exported).reverse(),
  ) as typeof exported;
  expect(hashPersistedState(reordered)).toBe(hashPersistedState(exported));
});

it('restores only included slices', () => {
  const exported = exportPersistedState(source, {
    include: ['columns', 'query'],
  });
  expect(Object.keys(exported).sort()).toEqual(['columns', 'query', 'version']);
  const { state } = importPersistedState(exportPersistedState(source), {
    include: ['viewport'],
  });
  expect(Object.keys(state).sort()).toEqual(['version', 'viewport']);
});

it('runs migrations in version order and reports them', () => {
  const calls: number[] = [];
  const result = importPersistedState(
    { version: 1, columns: [{ id: 'name' }], sorting: 'price' },
    {
      currentVersion: 3,
      stateMigrations: {
        1: (s) => {
          calls.push(1);
          return {
            ...s,
            query: {
              sort: [{ columnId: String(s.sorting), direction: 'asc' }],
            },
          };
        },
        2: (s) => {
          calls.push(2);
          return s;
        },
      },
    },
  );
  expect(calls).toEqual([1, 2]);
  expect(result.migratedFrom).toEqual([1, 2]);
  expect(result.state.query?.sort?.[0]?.columnId).toBe('price');
  expect(result.state.version).toBe(3);
  expect(result.warnings.join()).toContain('Migrated');
});

it('rejects newer versions, invalid JSON and missing migrations atomically', () => {
  expect(() =>
    importPersistedState({ version: CURRENT_STATE_VERSION + 1 }),
  ).toThrow(PersistedStateError);
  expect(() => importPersistedState('{nope')).toThrow(/Invalid JSON/);
  expect(() => importPersistedState({ version: 1 })).toThrow(
    /Missing migration/,
  );
  expect(() => importPersistedState('[]')).toThrow(PersistedStateError);
});

it('drops unknown column ids with a warning', () => {
  const result = importPersistedState(exportPersistedState(source), {
    knownColumnIds: new Set(['name']),
  });
  expect(result.state.columns).toEqual([{ id: 'name', width: 120 }]);
  expect(result.state.query?.sort).toEqual([]);
  expect(result.warnings).toEqual([
    'Dropped unknown column "price"',
    'Dropped sort on unknown column "price"',
  ]);
});

it('handles partial state and defers selection for unloaded rows', () => {
  expect(
    importPersistedState({ version: CURRENT_STATE_VERSION }).state,
  ).toEqual({
    version: CURRENT_STATE_VERSION,
  });
  const result = importPersistedState(exportPersistedState(source), {
    loadedRowIds: new Set(['1']),
  });
  expect(result.deferredSelection).toEqual(['2']);
  expect(result.announcement).toBe('View loaded: 2 selected row(s)');
});

it('exports a very large selection and focus only when included', () => {
  const ids = Array.from({ length: 50_000 }, (_, i) => String(i));
  const exported = exportPersistedState(
    {
      selection: { inclusive: true, ids },
      focus: { rowId: '1', columnId: 'a' },
    },
    { include: ['selection', 'focus'] },
  );
  expect(exported.selection?.ids).toHaveLength(50_000);
  expect(exported.focus).toEqual({ rowId: '1', columnId: 'a' });
  expect(
    exportPersistedState({ focus: { rowId: '1', columnId: 'a' } }).focus,
  ).toBeUndefined();
});
