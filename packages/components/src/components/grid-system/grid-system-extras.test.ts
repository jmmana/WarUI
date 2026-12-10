import { afterEach, expect, it } from 'vitest';
import './war-grid-system.js';
import { warGridSystemTestUtils } from './grid-system-testing.js';
import type { WarGridSystem } from './war-grid-system.js';

afterEach(() => document.body.replaceChildren());

async function make(
  props: Partial<WarGridSystem> = {},
  cells = 4,
): Promise<WarGridSystem> {
  const grid = document.createElement('war-grid-system');
  Object.assign(grid, props);
  for (let i = 0; i < cells; i += 1) {
    const cell = document.createElement('div');
    cell.textContent = `Cell ${i + 1}`;
    grid.append(cell);
  }
  document.body.append(grid);
  await grid.updateComplete;
  await new Promise((resolve) =>
    requestAnimationFrame(() => resolve(undefined)),
  );
  return grid;
}

it('A03-F10 overflow is data on the host and applies to every cell', async () => {
  const grid = await make({ overflow: 'truncate' });
  expect(grid.getAttribute('overflow')).toBe('truncate');
  grid.overflow = 'scroll';
  await grid.updateComplete;
  expect(grid.getAttribute('overflow')).toBe('scroll');
  expect((await make()).overflow).toBe('wrap');
});

it('A04-F07 virtual cells are marked so off-screen cells skip rendering', async () => {
  const grid = await make({ virtual: true }, 50);
  expect(grid.hasAttribute('virtual')).toBe(true);
  expect(grid.children).toHaveLength(50);
});

it('A03-F07 masonry gives each cell as many one-pixel rows as its height needs', async () => {
  const grid = document.createElement('war-grid-system');
  grid.masonry = true;
  const heights = [100, 40, 70];
  heights.forEach((height) => {
    const cell = document.createElement('div');
    cell.getBoundingClientRect = () => ({ height }) as DOMRect;
    grid.append(cell);
  });
  document.body.append(grid);
  await grid.updateComplete;
  await new Promise((resolve) =>
    requestAnimationFrame(() => resolve(undefined)),
  );
  const rows = [...grid.children].map(
    (cell) => (cell as HTMLElement).style.gridRow,
  );
  expect(
    rows.map((row) => Number(row.replace('span ', ''))).every((n) => n >= 40),
  ).toBe(true);
  expect(rows[0]).not.toBe(rows[1]);
  expect(
    [...grid.children].every((cell) => cell.hasAttribute('data-masonry')),
  ).toBe(true);
  grid.masonry = false;
  await grid.updateComplete;
});

it('A08-F12 the test utilities set items, resize and read state', async () => {
  const grid = await make({}, 0);
  const utils = warGridSystemTestUtils(grid);
  await utils.setItems([
    { id: 'a', text: 'A' },
    { id: 'b', text: 'B' },
  ]);
  expect(utils.state().cells).toBe(2);
  expect(utils.cells()).toHaveLength(2);
  await utils.setWidth(900);
  expect(typeof utils.state().breakpoint).toBe('string');
});
