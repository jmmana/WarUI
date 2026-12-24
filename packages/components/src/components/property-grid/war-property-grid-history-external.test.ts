import { afterEach, describe, expect, it, vi } from 'vitest';
import { createGrid } from './property-grid-test-utils.js';
import type { WarPropertyHistoryOptions } from './property-grid-types.js';

afterEach(() => {
  document.body.innerHTML = '';
});

async function open(history: WarPropertyHistoryOptions = {}) {
  const value = { width: 100, name: 'a' };
  const grid = await createGrid({
    value,
    history,
    updateStrategy: 'mutate',
  });
  await grid.updateComplete;
  const events: Record<string, unknown>[] = [];
  grid.addEventListener('war-value-change', (e) =>
    events.push((e as CustomEvent<Record<string, unknown>>).detail),
  );
  return { grid, value, events };
}

describe('war-property-grid record and external changes', () => {
  it('PROP-A16-F26 records a setValue only when asked', async () => {
    const { grid, value } = await open();
    await grid.setValue('width', 1);
    expect(grid.getHistoryLength()).toBe(0);
    await grid.setValue('width', 2, { record: true });
    await grid.setProperty('width', 3, { record: false });
    expect(grid.getHistoryLength()).toBe(1);
    await grid.setProperty('name', 'b');
    expect([grid.getHistoryLength(), value.width]).toEqual([2, 3]);
  });

  it('PROP-A16-F26 records inside a transaction unless told not to', async () => {
    const { grid, value } = await open();
    await grid.transaction(() => {
      void grid.setValue('width', 1);
      void grid.setValue('name', 'b', { record: false });
    });
    await grid.beginTransaction();
    await grid.setValue('width', 2);
    await grid.commitTransaction();
    expect(grid.getHistoryLength()).toBe(2);
    await grid.undo();
    await grid.undo();
    expect(value).toEqual({ width: 100, name: 'b' });
  });

  it('PROP-A16-F26 keeps what can be redone after an unrecorded write', async () => {
    const { grid } = await open();
    await grid.setValue('width', 1, { record: true });
    await grid.undo();
    await grid.setValue('name', 'b');
    expect(grid.canRedo).toBe(true);
  });

  it('PROP-A16-F26 tells an outside change as external, with no step', async () => {
    const { grid, value, events } = await open();
    const records = vi.fn();
    grid.onPropertyChange = records;
    value.width = 640;
    grid.refresh();
    expect(events).toEqual([
      expect.objectContaining({
        source: 'external',
        key: 'width',
        oldValue: 100,
        newValue: 640,
      }),
    ]);
    expect(records).toHaveBeenCalledTimes(1);
    expect(grid.getHistoryLength()).toBe(0);
    grid.refresh();
    expect(events).toHaveLength(1);
    await grid.setValue('width', 5);
    grid.refresh();
    expect(events).toHaveLength(2);
  });

  it.each([
    ['keep', 100, true],
    ['invalidate', 640, false],
  ] as const)(
    'PROP-A16-F26 with %s after an outside change',
    async (onExternalConflict, after, isUndone) => {
      const { grid, value } = await open({ onExternalConflict });
      await grid.setValue('name', 'b', { record: true });
      await grid.setValue('width', 200, { record: true });
      value.width = 640;
      grid.refresh();
      expect(grid.getHistoryLength()).toBe(isUndone ? 2 : 1);
      await grid.undo();
      expect(value.width).toBe(after);
      expect(value.name).toBe(isUndone ? 'b' : 'a');
    },
  );

  it('PROP-A16-F26 asks before an undo or redo overwrites, with warn', async () => {
    const { grid, value } = await open({ onExternalConflict: 'warn' });
    await grid.setValue('width', 200, { record: true });
    value.width = 640;
    grid.refresh();
    let isRefused = true;
    const asked: unknown[] = [];
    grid.addEventListener('war-history-conflict', (e) => {
      asked.push((e as CustomEvent).detail);
      if (isRefused) e.preventDefault();
    });
    expect(await grid.undo()).toBe(false);
    expect([value.width, grid.canUndo]).toEqual([640, true]);
    expect(asked[0]).toEqual({
      path: ['width'],
      expected: 200,
      found: 640,
      direction: 'undo',
    });
    isRefused = false;
    expect(await grid.undo()).toBe(true);
    expect(value.width).toBe(100);
    await grid.redo();
    expect([value.width, asked.length]).toEqual([640, 2]);
  });

  it('PROP-A16-F26 says nothing for the same value, and holds when read-only', async () => {
    const { grid, value, events } = await open();
    await grid.setValue('width', 200, { record: true });
    value.width = 200;
    grid.refresh();
    expect(events.filter((e) => e['source'] === 'external')).toEqual([]);
    grid.readOnly = true;
    await grid.updateComplete;
    expect(grid.canUndo).toBe(false);
    expect(await grid.undo()).toBe(false);
    expect(value.width).toBe(200);
  });

  it.each(['keep', 'invalidate', 'warn'] as const)(
    'PROP-A16-F26 leaves the steps of an object not shown alone with %s',
    async (onExternalConflict) => {
      const history = { resetOn: 'never', onExternalConflict } as const;
      const { grid, events } = await open(history);
      await grid.setValue('width', 200, { record: true });
      const second = { width: 300, name: 'z' };
      grid.value = second;
      await grid.updateComplete;
      second.width = 640;
      grid.refresh();
      const asked = vi.fn();
      grid.addEventListener('war-history-conflict', asked);
      expect(grid.getHistoryLength()).toBe(1);
      expect(await grid.undo()).toBe(true);
      expect(events.at(-1)).toMatchObject({ source: 'undo', newValue: 100 });
      expect(second.width).toBe(640);
      expect(asked).not.toHaveBeenCalled();
    },
  );

  it('PROP-A16-F26 finds no outside change in a write a host refused', async () => {
    const value = { width: 100 };
    const grid = await createGrid({ value, controlled: true });
    const events = vi.fn();
    await grid.setValue('width', 200);
    grid.addEventListener('war-value-change', events);
    grid.refresh();
    await new Promise((done) => setTimeout(done, 5));
    grid.refresh();
    expect(events).not.toHaveBeenCalled();
  });

  it('PROP-A16-F26 tells only what a controlled host did not take from it', async () => {
    const value = { width: 100, name: 'a' };
    const grid = await createGrid({ value, controlled: true });
    const sources: unknown[] = [];
    await grid.setValue('width', 200);
    grid.addEventListener('war-value-change', (e) =>
      sources.push((e as CustomEvent<Record<string, unknown>>).detail),
    );
    // The host takes the write later than the next refresh.
    grid.refresh();
    grid.value = { ...value, width: 200 };
    await grid.updateComplete;
    grid.refresh();
    expect(sources).toEqual([]);
    grid.value = { ...value, width: 100 };
    await grid.updateComplete;
    grid.refresh();
    expect(sources).toEqual([
      expect.objectContaining({ oldValue: 200, newValue: 100 }),
    ]);
  });
});
