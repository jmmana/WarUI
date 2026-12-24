import { afterEach, describe, expect, it, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import {
  createGrid,
  getHeadings,
  getLabels,
  getRoot,
} from './property-grid-test-utils.js';

afterEach(() => {
  document.body.innerHTML = '';
});

const value = { text: 'a', width: 1, Color: 2, icon: 3 };
const grouped = {
  text: { category: 'Content' },
  width: { category: 'Layout' },
  Color: { category: 'Content' },
  icon: {},
};

describe('war-property-grid sort mode', () => {
  it('PROP-A05-F01 is the declaration order until asked', async () => {
    const grid = await createGrid({ value });
    expect(grid.getSortMode()).toBe('declaration');
    expect(getLabels(grid)).toEqual(['Text', 'Width', 'Color', 'Icon']);
    expect(getHeadings(grid)).toEqual([]);
    grid.value = { b: 1, a: 2 };
    await grid.updateComplete;
    expect(getLabels(grid)).toEqual(['B', 'A']);
    grid.descriptors = { a: { order: 1 } };
    await grid.updateComplete;
    expect(grid.getSortMode()).toBe('ordered');
  });

  it('PROP-A05-F02 sorts by label and says the change once', async () => {
    const grid = await createGrid({
      value: { banana: 1, apple: 2, x: 3, none: 4 },
      descriptors: { x: { label: '  Cherry' }, none: { label: ' ' } },
    });
    const changes: unknown[] = [];
    grid.addEventListener('war-sort-mode-change', (e) =>
      changes.push((e as CustomEvent).detail),
    );
    expect(await grid.setSortMode('alphabetical')).toBe(true);
    expect(getLabels(grid).slice(0, 3)).toEqual(['Apple', 'Banana', 'Cherry']);
    expect(getHeadings(grid)).toEqual([]);
    expect(changes).toMatchObject([
      { oldMode: 'declaration', newMode: 'alphabetical', source: 'api' },
    ]);
  });

  it('PROP-A05-F03 groups by first appearance and keeps what is closed', async () => {
    const grid = await createGrid({ value, descriptors: grouped });
    await grid.setSortMode('categorized');
    expect(grid.getSortMode()).toBe('categorized');
    expect(getHeadings(grid)).toEqual(['Content', 'Layout', 'Misc']);
    expect(getLabels(grid).filter((l) => l !== 'Width')).toEqual(
      expect.arrayContaining(['Text', 'Color']),
    );
    await grid.collapseCategory('Content');
    await grid.setSortMode('alphabetical');
    expect(getHeadings(grid)).toEqual([]);
    await grid.setSortMode('categorized');
    const heading = getRoot(grid).querySelector('[part="category"]')!;
    expect(heading.getAttribute('aria-expanded')).toBe('false');
    await grid.setSortMode('categorizedAlphabetical');
    await grid.expandCategory('Content');
    await grid.updateComplete;
    expect(getLabels(grid).slice(0, 3)).toEqual(['Content', 'Color', 'Text']);
  });

  it('PROP-A05-F03 orders the headings of a list by appearance', async () => {
    const grid = await createGrid({
      value: { width: 1, color: 2 },
      descriptors: [
        { key: 'width', category: 'Size' },
        { key: 'color', category: 'Look' },
      ],
    });
    expect(getHeadings(grid)).toEqual(['Look', 'Size']);
    await grid.setSortMode('categorized');
    await grid.updateComplete;
    expect(getHeadings(grid)).toEqual(['Size', 'Look']);
  });

  it('PROP-A05-F03 warns of categories that differ only in case', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    setDevMode(true);
    await createGrid({
      value: { a: 1, b: 2 },
      descriptors: { a: { category: 'Look' }, b: { category: 'look' } },
    });
    expect(warn.mock.calls.join()).toContain('differ only in case');
    warn.mockRestore();
    setDevMode(false);
  });

  it('PROP-A05-F01 keeps two rows with the same label, as declared', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    setDevMode(true);
    const grid = await createGrid({
      value: { b: 1, a: 2 },
      descriptors: { b: { label: 'Size' }, a: { label: 'Size' } },
    });
    const ids = () =>
      [...getRoot(grid).querySelectorAll<HTMLElement>('[data-row]')].map(
        (row) => row.dataset.row,
      );
    expect(getLabels(grid)).toEqual(['Size', 'Size']);
    expect(ids()).toEqual(['["b"]', '["a"]']);
    await grid.setSortMode('alphabetical');
    expect(ids()).toEqual(['["b"]', '["a"]']);
    const said = warn.mock.calls.filter((call) =>
      call.join().includes('Two properties are called "Size"'),
    );
    expect(said).toHaveLength(1);
    warn.mockRestore();
    setDevMode(false);
  });

  it('PROP-A05-F19 lets the toolbar button undo alphabetical', async () => {
    const grid = await createGrid({
      value,
      descriptors: grouped,
      toolbar: true,
    });
    const before = grid.getSortMode();
    const headings = getHeadings(grid);
    const names: string[] = [];
    grid.addEventListener('war-sort-mode-changing', (e) => {
      const { oldMode, newMode } = (e as CustomEvent<Record<string, string>>)
        .detail;
      names.push(`${oldMode}>${newMode}`);
    });
    await grid.setSortMode('alphabetical');
    expect(getHeadings(grid)).toEqual([]);
    const button = () =>
      getRoot(grid).querySelector<HTMLButtonElement>(
        '[aria-label="Sort alphabetically"]',
      )!;
    await vi.waitFor(() => expect(button()).not.toBeNull());
    button().click();
    await grid.updateComplete;
    expect(getHeadings(grid)).toEqual(headings);
    expect(names).toEqual([`${before}>alphabetical`, `alphabetical>${before}`]);
  });

  it('PROP-A05-F19 answers each name it was given', async () => {
    const grid = await createGrid({ value, descriptors: grouped });
    for (const name of [
      'declaration',
      'ordered',
      'alphabetical',
      'custom',
      'categorized',
      'categorizedAlphabetical',
      'categorizedCustom',
      'declaration',
    ] as const) {
      await grid.setSortMode(name);
      expect(grid.getSortMode()).toBe(name);
    }
  });

  it('PROP-A05-F19 can be cancelled, and does nothing twice', async () => {
    const grid = await createGrid({ value, toolbar: true });
    const log: string[] = [];
    let veto = true;
    grid.addEventListener('war-sort-mode-changing', (e) => {
      log.push('changing');
      if (veto) e.preventDefault();
    });
    grid.addEventListener('war-sort-mode-change', () => log.push('change'));
    expect(await grid.setSortMode('alphabetical')).toBe(false);
    const button = () =>
      getRoot(grid).querySelector<HTMLButtonElement>(
        '[aria-label="Sort alphabetically"]',
      )!;
    await vi.waitFor(() => expect(button()).not.toBeNull());
    button().click();
    await grid.updateComplete;
    expect(grid.getSortMode()).toBe('declaration');
    expect(log).toEqual(['changing', 'changing']);
    veto = false;
    log.length = 0;
    expect(await grid.setSortMode('declaration')).toBe(true);
    expect(log).toEqual([]);
    expect(await grid.setSortMode('custom')).toBe(true);
    await Promise.resolve();
    expect(log).toEqual(['changing', 'change']);
    expect(await grid.setSortMode('sideways' as never)).toBe(false);
    setDevMode(true);
    await expect(grid.setSortMode('sideways' as never)).rejects.toThrow(
      'not a sort mode',
    );
    setDevMode(false);
  });
});
