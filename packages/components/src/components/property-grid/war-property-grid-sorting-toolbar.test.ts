import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createGrid,
  getHeadings,
  getLabels,
  getRoot,
} from './property-grid-test-utils.js';

afterEach(() => {
  document.body.innerHTML = '';
});

type Grid = Parameters<typeof getRoot>[0];

const getButtons = (grid: Grid) => [
  ...getRoot(grid).querySelectorAll<HTMLButtonElement>(
    '[role="toolbar"] button',
  ),
];

const getPressed = (grid: Grid) =>
  getButtons(grid)
    .filter((button) => button.getAttribute('aria-pressed') === 'true')
    .map((button) => button.getAttribute('aria-label'));

const find = (grid: Grid, name: string) =>
  getButtons(grid).find(
    (button) => button.getAttribute('aria-label') === name,
  )!;

const value = { b: 1, a: 2, c: 3 };
const descriptors = { b: { category: 'Zoo' }, a: { category: 'Art' }, c: {} };

describe('war-property-grid sort toolbar', () => {
  it('PROP-A05-F08 presses the one button of the mode', async () => {
    const grid = await createGrid({
      value,
      descriptors,
      toolbar: true,
      sorting: { toolbarModes: ['categorized', 'alphabetical'] },
    });
    await vi.waitFor(() => expect(getButtons(grid)).not.toHaveLength(0));
    const sources: string[] = [];
    grid.addEventListener('war-sort-mode-change', (e) =>
      sources.push((e as CustomEvent<{ source: string }>).detail.source),
    );
    expect(getPressed(grid)).toEqual(['Categorized']);
    find(grid, 'Sort alphabetically').click();
    await grid.updateComplete;
    await Promise.resolve();
    expect(getPressed(grid)).toEqual(['Sort alphabetically']);
    await grid.setSortMode('categorized');
    await grid.updateComplete;
    expect(getPressed(grid)).toEqual(['Categorized']);
    expect(sources).toEqual(['toolbar', 'api']);
    await grid.setSortMode('custom');
    await grid.updateComplete;
    expect(getPressed(grid)).toEqual([]);
    grid.toolbar = false;
    await grid.updateComplete;
    expect(grid.getSortMode()).toBe('custom');
  });

  it('PROP-A05-F08 disables a single mode and moves with arrows', async () => {
    const grid = await createGrid({
      value,
      toolbar: true,
      sorting: { toolbarModes: ['declaration'] },
    });
    await vi.waitFor(() => expect(getButtons(grid)).not.toHaveLength(0));
    const [only, second] = getButtons(grid);
    expect(only!.disabled).toBe(true);
    expect(getPressed(grid)).toContain('declaration');
    await vi.waitFor(() => expect(second!.tabIndex).toBe(0));
    expect(getButtons(grid).filter((one) => one.tabIndex === 0)).toHaveLength(
      1,
    );
    second!.focus();
    second!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
    );
    const third = getButtons(grid).filter((one) => !one.disabled)[1]!;
    expect(third.tabIndex).toBe(0);
    expect(getRoot(grid).activeElement).toBe(third);
  });

  it('PROP-A05-F15 puts the group without category where asked', async () => {
    const grid = await createGrid({ value, descriptors });
    expect(getHeadings(grid)).toEqual(['Zoo', 'Art', 'Misc']);
    const change = async (
      uncategorized: 'first' | 'flatTop' | 'flatBottom',
    ) => {
      grid.sorting = { uncategorized };
      await grid.updateComplete;
      return [getHeadings(grid), getLabels(grid).filter((l) => l.length === 1)];
    };
    expect((await change('first'))[0]).toEqual(['Misc', 'Zoo', 'Art']);
    expect(await change('flatTop')).toEqual([
      ['Zoo', 'Art'],
      ['C', 'B', 'A'],
    ]);
    const flat = getRoot(grid).querySelector('[data-row*="c"]')!;
    expect(flat.getAttribute('aria-level')).toBe('1');
    expect((await change('flatBottom'))[1]).toEqual(['B', 'A', 'C']);
  });

  it('PROP-A05-F15 keeps a category called Misc apart', async () => {
    const grid = await createGrid({
      value,
      descriptors: { b: { category: 'Misc' }, a: { category: ' ' } },
    });
    expect(getHeadings(grid)).toEqual(['Misc', 'Misc']);
    grid.defaultCategory = 'Loose';
    await grid.updateComplete;
    expect(getHeadings(grid)).toEqual(['Misc', 'Loose']);
  });
});
