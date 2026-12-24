import { afterEach, describe, expect, it, vi } from 'vitest';
import { createGrid, getRoot } from './property-grid-test-utils.js';
import type { WarPropertyHistoryOptions } from './property-grid-types.js';

afterEach(() => {
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

type Grid = Awaited<ReturnType<typeof createGrid>>;

async function draw(grid: Grid): Promise<void> {
  await grid.updateComplete;
  await new Promise((done) => setTimeout(done));
  await grid.updateComplete;
}

const listen = (grid: Grid, type: string) => {
  const seen: Record<string, unknown>[] = [];
  grid.addEventListener(type, (e) =>
    seen.push((e as CustomEvent<Record<string, unknown>>).detail),
  );
  return seen;
};

const said = async () => {
  await new Promise((done) => setTimeout(done, 80));
  return document.querySelector('[data-war-live-region="polite"]')!;
};

const start = () => ({ width: 100, name: 'a' });

async function open(history: WarPropertyHistoryOptions = {}) {
  const grid = await createGrid({
    descriptors: { width: { label: 'Width' }, name: {} },
    value: start(),
    history,
  });
  await draw(grid);
  return grid;
}

describe('war-property-grid announcements', () => {
  it('PROP-A16-F16 says what was undone, politely and once', async () => {
    const grid = await open();
    await grid.setValue('width', 120, { record: true });
    await grid.undo();
    const region = await said();
    expect(region.textContent).toBe('Undid change Width to 120');
    expect(region.getAttribute('aria-atomic')).toBe('true');
    await grid.redo();
    expect((await said()).textContent).toBe('Redid change Width to 120');
    await grid.redo();
    expect((await said()).textContent).toBe('Nothing to redo');
  });

  it('PROP-A16-F16 summarises long values and names a transaction', async () => {
    const grid = await open();
    await grid.setValue('name', 'x'.repeat(90), { record: true });
    await grid.undo();
    expect((await said()).textContent.length).toBeLessThan(80);
    await grid.transaction('Resize', () => {
      void grid.setValue('width', 1, { record: true });
      void grid.setValue('name', 'b', { record: true });
    });
    await grid.undo();
    expect((await said()).textContent).toBe('Undone: Resize');
  });

  it('PROP-A16-F16 takes a formatter, or says nothing', async () => {
    const formatter = vi.fn(({ kind }: { kind: string }) => `did ${kind}`);
    const grid = await open({ announceFormatter: formatter });
    await grid.setValue('width', 1, { record: true });
    await grid.setValue('width', 2, { record: true });
    await grid.goTo(0);
    expect((await said()).textContent).toBe('did undo');
    expect(formatter).toHaveBeenCalledTimes(1);
    grid.history = { announce: false };
    await grid.redo();
    expect((await said()).textContent).toBe('did undo');
  });
});

describe('war-property-grid excluded properties', () => {
  it('PROP-A16-F17 leaves out ignored properties and categories', async () => {
    const value = { zoom: 1, width: 1, view: { pan: 1, kept: 1 } };
    const grid = await createGrid({
      value,
      descriptors: {
        zoom: { historyIgnore: true },
        width: {},
        view: {
          category: 'Transient',
          properties: { pan: {}, kept: { historyIgnore: false } },
        },
      },
      history: { ignoreCategories: ['Transient'] },
    });
    await draw(grid);
    const changes = listen(grid, 'war-value-change');
    await grid.setValue('zoom', 2, { record: true });
    await grid.setValue('view.pan', 2, { record: true });
    expect([changes.length, grid.getHistoryLength()]).toEqual([2, 0]);
    await grid.setValue('view.kept', 2, { record: true });
    await grid.transaction(() => {
      void grid.setValue('zoom', 3, { record: true });
      void grid.setValue('width', 3, { record: true });
    });
    expect(grid.getHistoryLength()).toBe(2);
    await grid.undo();
    await grid.undo();
    expect(grid.value).toEqual({
      zoom: 3,
      width: 1,
      view: { pan: 2, kept: 1 },
    });
  });

  it('PROP-A16-F17 asks the filter, and keeps what can be redone', async () => {
    const grid = await open({
      filter: ({ changes }) => changes[0]!.newValue !== 101,
    });
    await grid.setValue('width', 120, { record: true });
    await grid.undo();
    await grid.setValue('width', 101, { record: true });
    expect([grid.canRedo, grid.getHistoryLength()]).toEqual([true, 1]);
  });
});

describe('war-property-grid validation and history', () => {
  /** `max` is out of the history, so an undone `min` can be above it. */
  async function openRange(history: WarPropertyHistoryOptions = {}) {
    const grid = await createGrid({
      value: { min: 1, max: 10 },
      descriptors: {
        min: {
          validate: (min, object) =>
            Number(min) < (object as { max: number }).max
              ? undefined
              : 'Above max',
        },
        max: { historyIgnore: true },
      },
      history,
    });
    await draw(grid);
    for (const [path, value] of [
      ['min', 8],
      ['min', 2],
      ['max', 5],
    ] as const)
      await grid.setValue(path, value, { record: true });
    await draw(grid);
    return grid;
  }

  it('PROP-A16-F18 records no refused edit', async () => {
    const grid = await openRange();
    await grid.setValue('min', 30, { record: true });
    expect(grid.getHistoryLength()).toBe(2);
  });

  it('PROP-A16-F18 applies a value the rule now refuses and shows it', async () => {
    const grid = await openRange();
    const checks = listen(grid, 'war-validation-change');
    await grid.undo();
    expect(grid.value).toEqual({ min: 8, max: 5 });
    await grid.updateComplete;
    expect(getRoot(grid).querySelector('[aria-invalid="true"]')).not.toBeNull();
    expect((await said()).textContent).toContain('Above max');
    expect(checks).toEqual([
      { key: 'min', valid: false, messages: ['Above max'] },
    ]);
  });

  it('PROP-A16-F18 sends no check of its own when told not to', async () => {
    const grid = await openRange({ revalidateOnUndo: false, announce: false });
    await grid.setValue('max', 20, { record: true });
    await draw(grid);
    const checks = listen(grid, 'war-validation-change');
    await grid.undo();
    await draw(grid);
    expect(checks).toEqual([]);
  });
});
