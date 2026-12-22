import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  getEditor,
  createGrid,
  emitKey,
  getRoot,
  getRow,
  getRows,
} from './property-grid-test-utils.js';
import type { WarPropertyGrid } from './war-property-grid.js';

afterEach(() => {
  document.body.innerHTML = '';
});

const sample = () => ({
  name: 'Ana',
  active: true,
  server: { host: 'a' },
  tags: ['x', 'y'],
});

const focused = (grid: WarPropertyGrid) =>
  (grid.shadowRoot!.activeElement as HTMLElement | null)?.dataset.row;
const id = (...path: string[]) => JSON.stringify(path);

async function start() {
  const grid = await createGrid({ value: sample() });
  getRows(grid)[0]!.focus();
  await grid.updateComplete;
  return grid;
}

describe('war-property-grid keyboard', () => {
  it('PROP-A22-F01 keeps one tab stop and moves with the arrows', async () => {
    const grid = await start();
    expect(getRows(grid).filter((r) => r.tabIndex === 0)).toHaveLength(1);
    await emitKey(grid, getRow(grid, 'name'), 'ArrowDown');
    expect(focused(grid)).toBe(id('active'));
    expect(getEditor(grid, 'name').tabIndex).toBe(-1);
    expect(getEditor(grid, 'active').tabIndex).toBe(0);
    await emitKey(grid, getRow(grid, 'active'), 'End');
    expect(focused(grid)).toBe(id('tags'));
    await emitKey(grid, getRow(grid, 'tags'), 'Home');
    expect(focused(grid)).toBe(id('name'));
  });

  it('PROP-A22-F05 opens, enters and leaves objects, mirrored in RTL', async () => {
    const grid = await start();
    await emitKey(grid, getRow(grid, 'name'), 's');
    expect(focused(grid)).toBe(id('server'));
    await emitKey(grid, getRow(grid, 'server'), 'ArrowRight');
    await emitKey(grid, getRow(grid, 'server'), 'ArrowRight');
    expect(focused(grid)).toBe(id('server', 'host'));
    await emitKey(grid, getRow(grid, 'server', 'host'), 'ArrowLeft');
    expect(focused(grid)).toBe(id('server'));
    grid.style.direction = 'rtl';
    await emitKey(grid, getRow(grid, 'server'), 'ArrowRight');
    expect(getRow(grid, 'server').getAttribute('aria-expanded')).toBe('false');
  });

  it('PROP-A22-F07 edits with Enter and leaves with Escape', async () => {
    const grid = await start();
    await emitKey(grid, getRow(grid, 'name'), 'Enter');
    expect(grid.shadowRoot!.activeElement).toBe(getEditor(grid, 'name'));
    getEditor(grid, 'name').value = 'typed';
    await emitKey(grid, getEditor(grid, 'name'), 'Escape');
    expect(getEditor(grid, 'name').value).toBe('Ana');
    expect(focused(grid)).toBe(id('name'));
    expect((grid.value as ReturnType<typeof sample>).name).toBe('Ana');
  });

  it('toggles with Space, deletes, adds, moves and undoes', async () => {
    const grid = await start();
    const value = () => grid.value as ReturnType<typeof sample>;
    await emitKey(grid, getRow(grid, 'active'), ' ');
    expect(value().active).toBe(false);
    await emitKey(grid, getRow(grid, 'active'), 'z', { ctrlKey: true });
    expect(value().active).toBe(true);
    await emitKey(grid, getRow(grid, 'tags'), 'ArrowRight');
    await emitKey(grid, getRow(grid, 'tags'), '+');
    expect(value().tags).toEqual(['x', 'y', '']);
    await emitKey(grid, getRow(grid, 'tags', '0'), 'ArrowDown', {
      altKey: true,
    });
    expect(value().tags).toEqual(['y', 'x', '']);
    await vi.waitFor(() => expect(focused(grid)).toBe(id('tags', '1')));
    await emitKey(grid, getRow(grid, 'tags', '1'), 'Delete');
    expect(value().tags).toEqual(['y', '']);
  });

  it('PROP-A17-F04 resizes the name column with the keyboard', async () => {
    const grid = await start();
    const splitter = getRoot(grid).querySelector('[part="splitter"]')!;
    const resized = vi.fn();
    grid.addEventListener('war-name-width-change', resized);
    await emitKey(grid, splitter, 'ArrowRight');
    expect(grid.nameWidth).toBe(42);
    await emitKey(grid, splitter, 'Home');
    expect(splitter.getAttribute('aria-valuenow')).toBe('20');
    expect(resized).toHaveBeenCalledTimes(2);
  });

  it('PROP-A18-F01 describes the active row', async () => {
    const grid = await createGrid({
      value: { a: 1 },
      descriptors: { a: { description: 'The first one' } },
    });
    expect(
      getRoot(grid).querySelector('[part="description"]')!.textContent,
    ).toContain('The first one');
  });
});
