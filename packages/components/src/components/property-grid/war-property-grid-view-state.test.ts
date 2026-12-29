import { afterEach, describe, expect, it } from 'vitest';
import '../../index.js';
import { createGrid } from './property-grid-test-utils.js';
import type { WarPropertyGrid } from './war-property-grid.js';

afterEach(() => {
  document.body.innerHTML = '';
});

const value = { width: 1, color: 'a', font: { size: 2 } };
const descriptors = {
  width: { category: 'Size' },
  font: { category: 'Look' },
  color: { category: 'Look' },
};

const draw = async (grid: WarPropertyGrid) => {
  await new Promise((done) => setTimeout(done, 20));
  await grid.updateComplete;
};

const open = async () => {
  const grid = await createGrid({ value, descriptors });
  await draw(grid);
  return grid;
};

describe('the state of the view (PROP-A27-F01)', () => {
  it('has every part and gives a copy', async () => {
    const grid = await open();
    const state = grid.getState();
    expect(Object.keys(state)).toEqual(
      expect.arrayContaining([
        'version',
        'expandedCategories',
        'splitterWidth',
        'sortMode',
        'searchText',
        'scroll',
      ]),
    );
    (state.expandedCategories as string[]).push('Other');
    expect(grid.getState().expandedCategories).toEqual(['Size', 'Look']);
  });

  it('round-trips through JSON into another grid', async () => {
    const grid = await open();
    await grid.collapseCategory('Look');
    await grid.expandToPath('font.size');
    grid.nameWidth = 55;
    grid.search = 'width';
    await draw(grid);
    const saved = JSON.stringify(grid.getState());
    const other = await open();
    expect(await other.setState(JSON.parse(saved) as never)).toBe(true);
    await draw(other);
    expect(other.getState()).toEqual(JSON.parse(saved));
  });

  it('merges by default and resets what replace leaves out', async () => {
    const grid = await open();
    grid.nameWidth = 55;
    await grid.setState({ version: 1, searchText: 'co' });
    expect([grid.nameWidth, grid.search]).toEqual([55, 'co']);
    await grid.setState({ version: 1 }, { merge: false });
    expect([grid.nameWidth, grid.search]).toEqual([40, '']);
  });

  it('refuses a bad key and applies the rest', async () => {
    const grid = await open();
    await grid.setState({
      version: 1,
      splitterWidth: 'wide' as never,
      searchText: 'co',
      nothing: 1,
    } as never);
    expect([grid.nameWidth, grid.search]).toEqual([40, 'co']);
  });

  it('keeps a state set before the first rows', async () => {
    const grid = document.createElement('war-property-grid');
    document.body.append(grid);
    await grid.setState({ version: 1, expandedCategories: ['Size'] });
    Object.assign(grid, { descriptors, value });
    await draw(grid);
    await draw(grid);
    expect(grid.getState().expandedCategories).toEqual(['Size']);
  });
});
