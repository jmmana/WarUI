import { afterEach, describe, expect, it, vi } from 'vitest';
import { createGrid } from './property-grid-test-utils.js';
import type {
  WarPropertyHistoryExport,
  WarPropertyHistoryOptions,
} from './property-grid-types.js';

afterEach(() => {
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

const RECORD = { record: true };

const create = () => ({ width: 100, name: 'a', due: new Date(0) });

async function open(history: WarPropertyHistoryOptions = {}, value = create()) {
  const grid = await createGrid({ value, history, updateStrategy: 'mutate' });
  await grid.updateComplete;
  return { grid, value };
}

/** Two steps taken and one of them undone. */
async function edit(history: WarPropertyHistoryOptions = {}) {
  const opened = await open(history);
  await opened.grid.setValue('width', 200, RECORD);
  await opened.grid.setValue('name', 'b', RECORD);
  await opened.grid.undo();
  return opened;
}

describe('war-property-grid history export and import', () => {
  it('PROP-A16-F23 exports the version, the steps, the index and labels', async () => {
    const { grid } = await edit();
    const data = grid.exportHistory();
    expect([data.version, data.index]).toEqual([1, 1]);
    expect(data.entries).toMatchObject([
      {
        label: 'Width',
        changes: [{ path: ['width'], oldValue: 100, newValue: 200 }],
      },
      {
        label: 'Name',
        changes: [{ path: ['name'], oldValue: 'a', newValue: 'b' }],
      },
    ]);
    expect(data.entries[0]!.timestamp).toBeGreaterThan(0);
  });

  it('PROP-A16-F23 puts the stack back without touching the values', async () => {
    const text = JSON.stringify((await edit()).grid.exportHistory());
    const { grid, value } = await open({}, { ...create(), width: 200 });
    const reasons: unknown[] = [];
    grid.addEventListener('war-history-change', (e) =>
      reasons.push((e as CustomEvent<{ reason: string }>).detail.reason),
    );
    expect(await grid.importHistory(JSON.parse(text))).toBe(true);
    expect([value.width, value.name, reasons]).toEqual([200, 'a', ['import']]);
    expect([grid.getHistoryLength(), grid.canUndo, grid.canRedo]).toEqual([
      2,
      true,
      true,
    ]);
    await grid.redo();
    expect(value.name).toBe('b');
    await grid.undo();
    await grid.undo();
    expect([value.width, value.name]).toEqual([100, 'a']);
  });

  it.each([
    ['a version it cannot read', { version: 2 }, 'version'],
    ['an index past the steps', { index: 3 }, 'index'],
    ['no list of steps', { entries: {} }, 'entries'],
  ])('PROP-A16-F23 refuses %s', async (_, flaw, told) => {
    const { grid } = await edit();
    const data = grid.exportHistory();
    await expect(grid.importHistory({ ...data, ...flaw })).rejects.toThrow(
      told,
    );
    expect(grid.getHistoryLength()).toBe(2);
  });

  it.each(['__proto__', 'constructor', 'prototype', 'gone'])(
    'PROP-A16-F23 takes nothing when one path is %s',
    async (key) => {
      const { grid } = await edit();
      const data = grid.exportHistory();
      const bad = {
        ...data.entries[1]!,
        changes: [{ path: [key, 'x'], oldValue: 1, newValue: 2 }],
      };
      await grid.clearHistory();
      await expect(
        grid.importHistory({ ...data, entries: [data.entries[0], bad] }),
      ).rejects.toThrow(Error);
      expect(grid.getHistoryLength()).toBe(0);
      expect(({} as Record<string, unknown>)['x']).toBeUndefined();
    },
  );

  it('PROP-A16-F23 round-trips dates and maps through serializers', async () => {
    const history: WarPropertyHistoryOptions = {
      serializeValue: (value) =>
        value instanceof Date
          ? { date: value.getTime() }
          : value instanceof Map
            ? { map: [...value] }
            : value,
      deserializeValue: (value) => {
        const { date, map } = value as { date?: number; map?: [string, 1][] };
        if (date !== undefined) return new Date(date);
        return map ? new Map(map) : value;
      },
    };
    const first = { due: new Date(0), tags: new Map([['a', 1]]) };
    const { grid } = await open(history, first as never);
    await grid.setValue('due', new Date(5000), RECORD);
    await grid.setValue('tags', new Map([['b', 1]]), RECORD);
    const text = JSON.stringify(grid.exportHistory());
    const next = { due: new Date(5000), tags: new Map([['b', 1]]) };
    const later = await open(history, next as never);
    await later.grid.importHistory(JSON.parse(text));
    await later.grid.undo();
    await later.grid.undo();
    const value = later.value as unknown as typeof first;
    expect([value.due, [...value.tags]]).toEqual([new Date(0), [['a', 1]]]);
  });

  it('PROP-A16-F23 keeps passwords out of the export', async () => {
    const warned = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { setDevMode } = await import('../../base/dev-warn.js');
    setDevMode(true);
    const value = { user: 'a', token: 'old-secret' };
    const grid = await createGrid({
      value,
      descriptors: { user: {}, token: { editor: 'password' } },
    });
    await grid.setValue('token', 'new-secret', RECORD);
    await grid.setValue('user', 'b', RECORD);
    const data = grid.exportHistory();
    setDevMode(false);
    expect(JSON.stringify(data)).not.toContain('secret');
    expect([data.index, data.entries.length]).toEqual([1, 1]);
    const said = warned.mock.calls.flat().join(' ');
    expect(said).toContain('"token"');
    expect(said).not.toContain('secret"');
    grid.history = { serializeValue: () => '***' };
    const kept = grid.exportHistory();
    expect([kept.index, kept.entries.length]).toEqual([2, 2]);
    expect(JSON.stringify(kept)).not.toContain('secret');
  });

  it('PROP-A16-F23 keeps a password inside an object out too', async () => {
    const value = { auth: { token: 'old-secret' } };
    const grid = await createGrid({
      value,
      descriptors: {
        auth: { properties: { token: { editor: 'password' } } },
      },
    });
    await grid.setValue('auth', { token: 'new-secret' }, RECORD);
    expect(grid.exportHistory().entries).toEqual([]);
  });

  it('PROP-A16-F23 round-trips list operations and a history over 5 MB', async () => {
    const big = 'x'.repeat(3_000_000);
    const { grid } = await open({}, { ...create(), name: big });
    await grid.setValue('name', 'small', RECORD);
    await grid.setValue('name', big, RECORD);
    const text = JSON.stringify(grid.exportHistory());
    expect(text.length).toBeGreaterThan(5_000_000);
    const data = JSON.parse(text) as WarPropertyHistoryExport;
    expect(await grid.importHistory(data)).toBe(true);
    expect(grid.getHistoryLength()).toBe(2);
  });
});
