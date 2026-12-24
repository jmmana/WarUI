import { afterEach, describe, expect, it } from 'vitest';
import { createGrid, getRoot, getRow } from './property-grid-test-utils.js';
import type { WarPropertyHistoryOptions } from './property-grid-types.js';

afterEach(() => {
  document.body.innerHTML = '';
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

const getStops = (grid: Grid) =>
  (grid.value as { stops: { name: string }[] }).stops;

async function open(history: WarPropertyHistoryOptions = {}) {
  const grid = await createGrid({
    value: { stops: [{ name: 'one' }, { name: 'two' }] },
    descriptors: { stops: { expanded: true } },
    history,
    arrays: { itemFactory: () => ({ name: 'new' }) },
  });
  await draw(grid);
  return grid;
}

/** Presses a button of a row of the list. */
async function press(grid: Grid, label: RegExp, ...path: string[]) {
  const buttons = getRow(grid, ...path).querySelectorAll('button');
  [...buttons]
    .find((one) => label.test(one.getAttribute('aria-label')!))!
    .click();
  await draw(grid);
}

describe.each(['operation', 'snapshot'] as const)(
  'war-property-grid history of lists, %s',
  (collectionStrategy) => {
    it('PROP-A16-F21 puts a removed item back, the same and in place', async () => {
      const grid = await open({ collectionStrategy, focusOnUndo: 'row' });
      const [first] = getStops(grid);
      const events = listen(grid, 'war-collection-change');
      await press(grid, /^Remove/, 'stops', '0');
      expect(getStops(grid)).toEqual([{ name: 'two' }]);
      await grid.undo();
      await draw(grid);
      expect(getStops(grid)[0]).toBe(first);
      expect(getRoot(grid).activeElement).toBe(getRow(grid, 'stops', '0'));
      expect(events.map((e) => [e['kind'], e['index']])).toEqual([
        ['remove', 0],
        ['add', 0],
      ]);
      await grid.redo();
      expect(getStops(grid)).toEqual([{ name: 'two' }]);
    });

    it('PROP-A16-F21 takes back a move and an add, after an item edit', async () => {
      const grid = await open({ collectionStrategy });
      const events = listen(grid, 'war-collection-change');
      await press(grid, /down/i, 'stops', '0');
      await press(grid, /^Add/, 'stops');
      await grid.setValue('stops.2', { name: 'swapped' }, { record: true });
      expect(events.map((e) => e['kind'])).toEqual(['move', 'add', 'replace']);
      expect(grid.getHistoryLength()).toBe(3);
      await grid.goTo(0);
      expect(getStops(grid)).toEqual([{ name: 'one' }, { name: 'two' }]);
      await grid.goTo(3);
      expect(getStops(grid).map((stop) => stop.name)).toEqual([
        'two',
        'one',
        'swapped',
      ]);
      await grid.undo();
      await grid.undo();
      await grid.undo();
      expect(getStops(grid)).toEqual([{ name: 'one' }, { name: 'two' }]);
    });

    it('PROP-A16-F21 skips a step when the list changed outside', async () => {
      const grid = await open({ collectionStrategy });
      await press(grid, /^Remove/, 'stops', '0');
      (grid.value as { stops: object[] }).stops = [
        ...getStops(grid),
        { name: 'extra' },
      ];
      expect(await grid.undo()).toBe(false);
      expect(getStops(grid)).toHaveLength(2);
      expect(grid.getHistoryLength()).toBe(0);
    });
  },
);
