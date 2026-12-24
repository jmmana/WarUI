import { afterEach, describe, expect, it, vi } from 'vitest';
import { createGrid, getLabels, getRoot } from './property-grid-test-utils.js';

afterEach(() => {
  document.body.innerHTML = '';
});

type Grid = Parameters<typeof getRoot>[0];

const getEditor = (grid: Grid, key: string) =>
  getRoot(grid).querySelector<HTMLInputElement>(
    `[data-row='["${key}"]'] [part="editor"]`,
  )!;

async function draw(grid: Grid): Promise<void> {
  await grid.updateComplete;
  await Promise.resolve();
  await grid.updateComplete;
}

function type(input: HTMLInputElement, text: string): void {
  input.value = text;
  input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
}

const press = (target: HTMLElement, key: string) =>
  target.dispatchEvent(
    new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      composed: true,
      cancelable: true,
    }),
  );

/** Rows ordered by their own values, which the editor changes. */
async function createByValue(
  autoResort?: 'never' | 'onCommit' | 'immediate',
  commitMode: 'commit' | 'input' = 'input',
) {
  const data: Record<string, string> = { one: 'b', two: 'c' };
  const made: { grid?: Grid } = {};
  const sorting = {
    ...(autoResort && { autoResort }),
    key: (_: unknown, name: string) =>
      (made.grid?.value as typeof data | undefined)?.[name] ?? data[name]!,
  };
  made.grid = await createGrid({
    value: data,
    sortMode: 'alphabetical',
    commitDebounceMs: 0,
    commitMode,
    sorting,
  });
  return made.grid;
}

describe('war-property-grid autoResort', () => {
  it('PROP-A05-F18 waits for the editor to close by default', async () => {
    const grid = await createByValue();
    const input = getEditor(grid, 'one');
    input.focus();
    type(input, 'd');
    await vi.waitFor(() => expect(grid.value).toMatchObject({ one: 'd' }));
    await draw(grid);
    expect(getLabels(grid)).toEqual(['One', 'Two']);
    input.blur();
    await draw(grid);
    expect(getLabels(grid)).toEqual(['Two', 'One']);
  });

  it('PROP-A05-F18 never moves until refreshSort', async () => {
    const grid = await createByValue('never', 'commit');
    await grid.setValue('one', 'd');
    await draw(grid);
    expect(getLabels(grid)).toEqual(['One', 'Two']);
    grid.refreshSort();
    await draw(grid);
    expect(getLabels(grid)).toEqual(['Two', 'One']);
  });

  it('PROP-A05-F18 moves while typing when immediate, with the focus', async () => {
    const grid = await createByValue('immediate', 'commit');
    const input = getEditor(grid, 'one');
    input.focus();
    type(input, 'd');
    await vi.waitFor(() => expect(getLabels(grid)).toEqual(['Two', 'One']));
    await draw(grid);
    expect(getRoot(grid).activeElement).toBe(getEditor(grid, 'one'));
    await vi.waitFor(() =>
      expect(document.body.textContent).toContain(
        'One moved to position 2 of 2',
      ),
    );
  });

  it('PROP-A05-F18 sorts once for several values set together', async () => {
    let calls = 0;
    const grid = await createGrid({
      value: { one: 1, two: 2 },
      sortMode: 'custom',
      sorting: { comparator: () => (calls++, 0) },
    });
    await draw(grid);
    calls = 0;
    void grid.setValue('one', 3);
    void grid.setValue('two', 4);
    await draw(grid);
    expect(calls).toBeGreaterThan(0);
    const together = calls;
    calls = 0;
    await grid.setValue('one', 5);
    await draw(grid);
    expect(together).toBe(calls);
  });

  it('PROP-A05-F18 does not move on a cancelled edit', async () => {
    const grid = await createByValue('onCommit', 'commit');
    const input = getEditor(grid, 'one');
    input.focus();
    type(input, 'd');
    press(input, 'Escape');
    await draw(grid);
    expect(getLabels(grid)).toEqual(['One', 'Two']);
    expect(grid.value).toMatchObject({ one: 'b' });
  });

  it('PROP-A05-F18 holds the order of thousands of rows', async () => {
    const value = Object.fromEntries(
      Array.from({ length: 5000 }, (_, i) => [`field${i}`, i]),
    );
    const grid = await createGrid({
      value,
      virtualization: true,
      sortMode: 'alphabetical',
    });
    getEditor(grid, 'field0').focus();
    const start = performance.now();
    grid.sorting = {};
    await draw(grid);
    expect(performance.now() - start).toBeLessThan(2000);
    expect(getLabels(grid)[0]).toBe('Field0');
  });
});
