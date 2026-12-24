import { afterEach, describe, expect, it, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import { createGrid, getLabels, getRoot } from './property-grid-test-utils.js';

afterEach(() => {
  document.body.innerHTML = '';
  setDevMode(false);
  vi.restoreAllMocks();
});

type Grid = Awaited<ReturnType<typeof createGrid>>;

async function draw(grid: Grid): Promise<void> {
  await grid.updateComplete;
  await new Promise((done) => setTimeout(done, 80));
  await grid.updateComplete;
}

function listen(grid: Grid): unknown[] {
  const events: unknown[] = [];
  grid.addEventListener('war-properties-change', (e) =>
    events.push((e as CustomEvent).detail),
  );
  return events;
}

describe('war-property-grid adding and removing', () => {
  it('PROP-A05-F24 says nothing of a property that was refused', async () => {
    const grid = await createGrid({
      value: { a: 1 },
      beforeChange: () => Promise.resolve('reject' as const),
    });
    const events = listen(grid);
    expect(await grid.addProperty('b', 2, { label: 'Bee' })).toBe(false);
    await draw(grid);
    expect(getLabels(grid)).toEqual(['A']);
    expect(grid.value).toEqual({ a: 1 });
    expect(grid.descriptors).toBeUndefined();
    expect(events).toEqual([]);
    expect(document.body.textContent).not.toContain('Properties added');
  });

  it('PROP-A05-F24 takes back the descriptor of an invalid value', async () => {
    const grid = await createGrid({ value: { a: 1 }, descriptors: {} });
    const events = listen(grid);
    expect(await grid.addProperty('b', 20, { max: 10 })).toBe(false);
    await draw(grid);
    expect(grid.descriptors).toEqual({});
    expect(getLabels(grid)).toEqual(['A']);
    expect(events).toEqual([]);
    expect(await grid.addProperty('b', 5, { max: 10 })).toBe(true);
  });

  it('PROP-A05-F24 takes back only the descriptor of the refused key', async () => {
    const grid = await createGrid({
      value: { a: 1 },
      descriptors: { a: { label: 'Ay' } },
      beforeChange: ({ path }) =>
        new Promise((done) =>
          setTimeout(done, 5, path[0] === 'b' ? 'reject' : 'accept'),
        ),
    });
    const refused = grid.addProperty('b', 2, { label: 'Bee' });
    const added = grid.addProperty('c', 3, { label: 'Sea' });
    expect(await Promise.all([refused, added])).toEqual([false, true]);
    await draw(grid);
    expect(grid.descriptors).toEqual({
      a: { label: 'Ay' },
      c: { label: 'Sea' },
    });
    expect(getLabels(grid)).toEqual(['Ay', 'Sea']);
  });

  it('PROP-A05-F24 does not add or remove inside a transaction', async () => {
    const grid = await createGrid({ value: { a: 1, b: 2 } });
    const events = listen(grid);
    const done: Promise<boolean>[] = [];
    await grid.transaction(() => {
      done.push(grid.addProperty('c', 3), grid.removeProperty('a'));
    });
    expect(await Promise.all(done)).toEqual([false, false]);
    await draw(grid);
    expect(getLabels(grid)).toEqual(['A', 'B']);
    expect(events).toEqual([]);
  });

  it('PROP-A05-F24 removes through a copy and war-change', async () => {
    const value = { a: 1, b: 2 };
    const grid = await createGrid({ value });
    let veto = true;
    grid.addEventListener('war-change', (e) => veto && e.preventDefault());
    expect(await grid.removeProperty('a')).toBe(false);
    expect(grid.value).toBe(value);
    veto = false;
    expect(await grid.removeProperty('a')).toBe(true);
    expect(grid.value).toEqual({ b: 2 });
    expect(value).toEqual({ a: 1, b: 2 });
  });

  it('PROP-A05-F24 does not say removed when the owner keeps it', async () => {
    const value = { a: 1, b: 2 };
    const asked: unknown[] = [];
    const grid = await createGrid({
      value,
      onValueChange: (next: object) => asked.push(next),
    });
    const events = listen(grid);
    expect(await grid.removeProperty('a')).toBe(false);
    await draw(grid);
    expect(asked).toEqual([{ b: 2 }]);
    expect(getLabels(grid)).toEqual(['A', 'B']);
    expect(events).toEqual([]);
  });

  it('PROP-A05-F24 drops the pending edit and the history of a removed key', async () => {
    const grid = await createGrid({
      value: { a: 1, b: 2 },
      commitMode: 'manual',
    });
    const input = getRoot(grid).querySelector<HTMLInputElement>(
      `[data-row='["a"]'] [part="editor"]`,
    )!;
    input.value = '9';
    input.dispatchEvent(new Event('change'));
    expect(await grid.removeProperty('a')).toBe(true);
    await grid.apply();
    expect(grid.value).toEqual({ b: 2 });
    await grid.setValue('b', 3);
    await grid.removeProperty('b');
    expect(await grid.undo()).toBe(false);
    expect(grid.value).toEqual({});
  });

  it('PROP-A05-F24 refuses what cannot be deleted', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    setDevMode(true);
    const value = Object.defineProperty({ b: 1 }, 'a', {
      value: 2,
      enumerable: true,
      writable: true,
    });
    const grid = await createGrid({ value });
    const events = listen(grid);
    expect(await grid.removeProperty('a')).toBe(false);
    await draw(grid);
    expect(events).toEqual([]);
    expect(warn.mock.calls.join()).toContain('cannot be deleted');
  });
});
