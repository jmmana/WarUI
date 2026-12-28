import { afterEach, describe, expect, it, vi } from 'vitest';
import { createGrid, getRow } from './property-grid-test-utils.js';
import type { WarPropertyGrid } from './war-property-grid.js';

afterEach(() => {
  document.body.innerHTML = '';
});

const descriptors = {
  size: { type: 'number', category: 'Type', defaultValue: 12 },
  weight: { type: 'number', category: 'Type', defaultValue: 400 },
  font: { type: 'string', category: 'Type' },
  margin: { type: 'number', category: 'Layout', defaultValue: 8 },
} as const;

const open = async (props: Partial<WarPropertyGrid> = {}) => {
  const value = { size: 14, weight: 700, font: 'Sans', margin: 9 };
  const grid = await createGrid({
    descriptors,
    value,
    updateStrategy: 'mutate',
    ...props,
  });
  await grid.updateComplete;
  return { grid, value };
};

const getHeading = (grid: WarPropertyGrid, name: string) =>
  grid.shadowRoot!.querySelector<HTMLElement>(`[data-row="category:${name}"]`)!;

const getBadge = (grid: WarPropertyGrid, name: string) =>
  getHeading(grid, name).querySelector('[part="badge"]')?.textContent;

describe('war-property-grid: category badges and reset', () => {
  it('PROP-A15-F07 counts the changes of each heading, also closed', async () => {
    const { grid } = await open({ showCategoryBadges: true });
    expect(getBadge(grid, 'Type')).toBe('2');
    expect(getBadge(grid, 'Layout')).toBe('1');
    await grid.collapseCategory('Type');
    await grid.updateComplete;
    expect(getBadge(grid, 'Type')).toBe('2');
  });

  it('PROP-A15-F07 one reset, one event, the other heading stays', async () => {
    const { grid, value } = await open({ showCategoryBadges: true });
    await grid.setValue('font', 'Mono');
    await grid.updateComplete;
    const told = vi.fn();
    grid.addEventListener('war-category-reset', (event) => {
      told((event as CustomEvent<unknown>).detail);
    });
    getHeading(grid, 'Type')
      .querySelector<HTMLButtonElement>('[part="reset-category"]')!
      .click();
    await grid.updateComplete;
    expect(value).toMatchObject({ size: 12, weight: 400, margin: 9 });
    expect(told.mock.calls).toEqual([
      [
        {
          category: 'Type',
          target: 'default',
          paths: ['size', 'weight'],
          skipped: ['font'],
        },
      ],
    ]);
    // The badge counts rows away from their default: none is left.
    expect(getBadge(grid, 'Type')).toBeUndefined();
    expect(getBadge(grid, 'Layout')).toBe('1');
  });

  it('PROP-A15-F07 to the originals', async () => {
    const { grid, value } = await open();
    await grid.setValue('size', 20);
    expect(await grid.resetCategory('Type', { target: 'original' })).toBe(true);
    expect(value).toMatchObject({ size: 14, weight: 700 });
  });
});

describe('war-property-grid: indicators', () => {
  const getMarks = (grid: WarPropertyGrid, path: string) =>
    [...getRow(grid, path).querySelectorAll('.mark')].map((one) =>
      one.getAttribute('class'),
    );

  it('PROP-A15-F04 both states show, each with its own shape', async () => {
    const { grid } = await open({
      nonDefaultIndicator: 'dot',
      dirtyIndicator: 'bar',
    });
    await grid.setValue('size', 20);
    await grid.updateComplete;
    expect(getMarks(grid, 'size')).toEqual([
      'mark mark-dot nondefault',
      'mark mark-bar dirty',
    ]);
  });

  it('PROP-A15-F04 `none` hides the mark, not the description', async () => {
    const { grid } = await open({ nonDefaultIndicator: 'none' });
    expect(getMarks(grid, 'size')).toEqual([]);
    expect(getRow(grid, 'size').querySelector('.dot')).toBeNull();
    const cell = getRow(grid, 'size').querySelector('[part="value"]')!;
    expect(cell.getAttribute('aria-description')).toContain('default');
  });

  it('PROP-A15-F04 a renderer is told the states; one that throws falls back', async () => {
    const indicatorRenderer = vi.fn(() => '*');
    const { grid } = await open({
      indicatorRenderer,
      nonDefaultIndicator: () => {
        throw new Error('no');
      },
    });
    expect(indicatorRenderer).toHaveBeenCalledWith({
      path: ['size'],
      dirty: false,
      nonDefault: true,
    });
    expect(getMarks(grid, 'size')).toEqual(['mark mark-dot nondefault']);
  });
});
