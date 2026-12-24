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

const getRow = (grid: Grid, key: string) =>
  getRoot(grid).querySelector<HTMLElement>(`[data-row='["${key}"]']`)!;

async function draw(grid: Grid): Promise<void> {
  await grid.updateComplete;
  await Promise.resolve();
  await grid.updateComplete;
}

const press = (target: HTMLElement, key: string, shiftKey = false) =>
  target.dispatchEvent(
    new KeyboardEvent('keydown', {
      key,
      shiftKey,
      bubbles: true,
      composed: true,
      cancelable: true,
    }),
  );

const value = { width: 1, name: 'a', visible: true, color: 'b' };
const pinned = ['name', 'visible'];

describe('war-property-grid pinned properties', () => {
  it('PROP-A05-F14 keeps them on top, sorted among themselves', async () => {
    const grid = await createGrid({ value, sorting: { pinned } });
    expect(getLabels(grid)).toEqual(['Name', 'Visible', 'Width', 'Color']);
    expect(getRow(grid, 'name').getAttribute('aria-description')).toBe(
      'pinned',
    );
    expect(getRow(grid, 'color').hasAttribute('aria-description')).toBe(false);
    grid.sortMode = 'alphabetical';
    grid.sorting = { pinned, direction: 'desc' };
    await draw(grid);
    expect(getLabels(grid)).toEqual(['Visible', 'Name', 'Width', 'Color']);
    grid.sorting = { pinned: Object.keys(value) };
    await draw(grid);
    expect(getLabels(grid)).toEqual(['Color', 'Name', 'Visible', 'Width']);
    expect(getRow(grid, 'name').hasAttribute('aria-description')).toBe(false);
  });

  it('PROP-A05-F14 has a section above the categories, or stays inside', async () => {
    const descriptors = {
      width: { category: 'Size' },
      name: { category: 'Look' },
      visible: { category: 'Look' },
      color: { category: 'Look' },
    };
    const grid = await createGrid({
      value,
      descriptors,
      sorting: { pinned: ['color', 'width'] },
    });
    expect(getHeadings(grid)).toEqual(['Pinned', 'Look']);
    expect(getLabels(grid).filter((label) => label !== 'Pinned')).toEqual([
      'Width',
      'Color',
      'Look',
      'Name',
      'Visible',
    ]);
    const heading = getRoot(grid).querySelector('[part="category"]')!;
    expect(heading.getAttribute('aria-level')).toBe('1');
    grid.search = 'name';
    await draw(grid);
    expect(getHeadings(grid)).toEqual(['Look']);
    grid.search = '';
    grid.sorting = { pinned: ['color'], pinScope: 'category' };
    await draw(grid);
    expect(getHeadings(grid)).toEqual(['Size', 'Look']);
    expect(getRow(grid, 'color').getAttribute('aria-posinset')).toBe('1');
  });

  it('PROP-A05-F14 pins from the row menu with the keyboard', async () => {
    const grid = await createGrid({
      value,
      sorting: { allowUserPinning: true },
    });
    const changes: unknown[] = [];
    grid.addEventListener('war-pin-change', (e) =>
      changes.push((e as CustomEvent).detail),
    );
    const menu = () =>
      getRoot(grid).querySelector<HTMLButtonElement>('[role="menuitem"]');
    getRow(grid, 'color').focus();
    press(getRow(grid, 'color'), 'F10', true);
    await vi.waitFor(() => {
      expect(menu()).not.toBeNull();
      expect(getRoot(grid).activeElement).toBe(menu());
    });
    expect(menu()!.textContent.trim()).toBe('Pin to top');
    press(menu()!, 'Escape');
    await draw(grid);
    expect(menu()).toBeNull();
    press(getRow(grid, 'color'), 'ContextMenu');
    await vi.waitFor(() => expect(menu()).not.toBeNull());
    menu()!.click();
    await draw(grid);
    expect(getLabels(grid)[0]).toBe('Color');
    expect(changes).toEqual([{ key: 'color', pinned: true }]);
    expect(getRoot(grid).activeElement).toBe(getRow(grid, 'color'));
    getRow(grid, 'color').dispatchEvent(
      new MouseEvent('contextmenu', { bubbles: true, cancelable: true }),
    );
    await vi.waitFor(() => expect(menu()).not.toBeNull());
    expect(menu()!.textContent.trim()).toBe('Unpin');
  });

  it('PROP-A05-F14 has no menu unless asked', async () => {
    const grid = await createGrid({ value });
    press(getRow(grid, 'name'), 'ContextMenu');
    await draw(grid);
    expect(getRoot(grid).querySelector('[role="menu"]')).toBeNull();
  });

  it('PROP-A05-F14 keeps the menu in a cell, and the focus on Tab', async () => {
    const grid = await createGrid({
      value,
      sorting: { allowUserPinning: true },
    });
    press(getRow(grid, 'color'), 'F10', true);
    const item = () =>
      getRoot(grid).querySelector<HTMLButtonElement>('[role="menuitem"]');
    await vi.waitFor(() => {
      expect(item()).not.toBeNull();
      expect(getRoot(grid).activeElement).toBe(item());
    });
    expect(item()!.closest('[role="gridcell"]')).not.toBeNull();
    press(item()!, 'Escape');
    await draw(grid);
    expect(getRoot(grid).activeElement).toBe(getRow(grid, 'color'));
    press(getRow(grid, 'color'), 'F10', true);
    await vi.waitFor(() => {
      expect(item()).not.toBeNull();
      expect(getRoot(grid).activeElement).toBe(item());
    });
    press(item()!, 'Tab');
    await draw(grid);
    expect(getRoot(grid).activeElement).toBe(getRow(grid, 'color'));
    expect(item()).toBeNull();
  });

  it('PROP-A05-F14 pins with the mouse where a press does not focus a button', async () => {
    const grid = await createGrid({
      value,
      sorting: { allowUserPinning: true },
    });
    const row = getRow(grid, 'color');
    row.focus();
    press(row, 'F10', true);
    await draw(grid);
    const item =
      getRoot(grid).querySelector<HTMLButtonElement>('[role="menuitem"]')!;
    const down = new MouseEvent('mousedown', {
      bubbles: true,
      composed: true,
      cancelable: true,
    });
    // Safari on macOS gives the focus to the row unless the press is stopped.
    if (item.dispatchEvent(down)) row.focus();
    await draw(grid);
    expect(item.isConnected).toBe(true);
    item.click();
    await draw(grid);
    expect(grid.sorting?.pinned).toEqual(['color']);
    // A press anywhere else still closes the menu.
    const again = getRow(grid, 'color');
    again.focus();
    press(again, 'F10', true);
    await draw(grid);
    getRow(grid, 'width').focus();
    await draw(grid);
    expect(getRoot(grid).querySelector('[role="menuitem"]')).toBeNull();
  });

  it('PROP-A05-F14 has its texts in Spanish', async () => {
    await import('./locales/es.js');
    const grid = await createGrid({
      value,
      locale: 'es',
      sorting: { pinned: ['name'] },
    });
    expect(getRow(grid, 'name').getAttribute('aria-description')).toBe(
      'fijada',
    );
  });
});
