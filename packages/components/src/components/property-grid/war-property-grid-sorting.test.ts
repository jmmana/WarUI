import { afterEach, describe, expect, it, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import { createGrid, getLabels, getRoot } from './property-grid-test-utils.js';

afterEach(() => {
  document.body.innerHTML = '';
});

const getHeadings = (grid: Parameters<typeof getRoot>[0]) =>
  [...getRoot(grid).querySelectorAll('[part="category"] .heading')].map((one) =>
    one.textContent.trim(),
  );

const value = { beta: 1, Alpha: 2, item10: 3, item2: 4 };

const grouped = [
  { key: 'a', category: 'Zoo', order: 2 },
  { key: 'b', category: 'Art' },
  { key: 'c', category: 'Zoo', order: -1.5 },
  { key: 'd', category: '  ' },
];

describe('war-property-grid sorting', () => {
  it('PROP-A05-F05 puts rows by order, the others where asked', async () => {
    const grid = await createGrid({
      descriptors: {
        a: { order: 2 },
        b: {},
        c: { order: -1.5 },
        d: { order: 2 },
      },
      value: { a: 1, b: 2, c: 3, d: 4 },
    });
    expect(getLabels(grid)).toEqual(['C', 'A', 'D', 'B']);
    grid.sorting = { unorderedPlacement: 'start' };
    await grid.updateComplete;
    expect(getLabels(grid)).toEqual(['B', 'C', 'A', 'D']);
  });

  it('PROP-A05-F09 turns the comparison round and leaves ties', async () => {
    const grid = await createGrid({
      sortMode: 'order',
      toolbar: true,
      sorting: { direction: 'desc' },
      descriptors: { a: { order: 1 }, b: { order: 2 }, c: { order: 1 }, d: {} },
      value: { a: 1, b: 2, c: 3, d: 4 },
    });
    expect(getLabels(grid)).toEqual(['B', 'A', 'C', 'D']);
    const changes: unknown[] = [];
    grid.addEventListener('war-sort-mode-change', (e) =>
      changes.push((e as CustomEvent).detail),
    );
    const button = () =>
      getRoot(grid).querySelector<HTMLButtonElement>(
        '[aria-label="Sort descending"]',
      )!;
    await vi.waitFor(() => expect(button()).not.toBeNull());
    button().click();
    await grid.updateComplete;
    await Promise.resolve();
    expect(getLabels(grid)).toEqual(['A', 'C', 'B', 'D']);
    expect(changes).toEqual([{ sortMode: 'order', direction: 'asc' }]);
    grid.sortMode = 'declaration';
    await grid.updateComplete;
    expect(button().disabled).toBe(true);
  });

  it('PROP-A05-F10 collates by locale, numbers in their order', async () => {
    const grid = await createGrid({ sortMode: 'alphabetical', value });
    expect(getLabels(grid)).toEqual(['Alpha', 'Beta', 'Item2', 'Item10']);
    const changes = vi.fn();
    grid.addEventListener('war-sort-mode-change', changes);
    grid.sorting = { collator: { numeric: false } };
    await grid.updateComplete;
    expect(getLabels(grid)).toEqual(['Alpha', 'Beta', 'Item10', 'Item2']);
    grid.sorting = { locale: 'sv' };
    grid.value = { z: 1, ö: 2 };
    await grid.updateComplete;
    expect(getLabels(grid)).toEqual(['Z', 'Ö']);
    grid.sorting = { locale: 'de' };
    await grid.updateComplete;
    await Promise.resolve();
    expect(getLabels(grid)).toEqual(['Ö', 'Z']);
    expect(changes).not.toHaveBeenCalled();
  });

  it('PROP-A05-F11 uses a comparator only in custom mode', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    setDevMode(true);
    let flip = 1;
    const seen: number[] = [];
    const grid = await createGrid({
      value: { bb: 1, a: 2, cc: 3 },
      sorting: {
        comparator: (a, b, { collator }) => {
          seen.push(a.declarationIndex);
          expect(collator).toBeInstanceOf(Intl.Collator);
          return (a.key.length - b.key.length) * flip;
        },
      },
    });
    expect(getLabels(grid)).toEqual(['Bb', 'A', 'Cc']);
    expect(seen).toEqual([]);
    expect(warn.mock.calls.join()).toContain('sortMode "custom"');
    grid.sortMode = 'custom';
    await grid.updateComplete;
    expect(getLabels(grid)).toEqual(['A', 'Bb', 'Cc']);
    flip = -1;
    grid.refreshSort();
    await grid.updateComplete;
    expect(getLabels(grid)).toEqual(['Bb', 'Cc', 'A']);
    warn.mockRestore();
    setDevMode(false);
  });

  it('PROP-A05-F13 compares a chosen key, numbers before texts', async () => {
    const weights: Record<string, number | string> = { a: 'x', b: 2, c: 1 };
    const grid = await createGrid({
      sortMode: 'alphabetical',
      value: { a: 1, b: 2, c: 3 },
      sorting: { key: (_, key) => weights[key]! },
    });
    expect(getLabels(grid)).toEqual(['C', 'B', 'A']);
  });

  it('PROP-A05-F07 keeps the order of ties over many draws', async () => {
    const entries = Array.from({ length: 30 }, (_, i) => [`k${i}`, i]);
    const grid = await createGrid({
      sortMode: 'custom',
      sorting: { comparator: () => 0 },
      value: Object.fromEntries(entries) as object,
    });
    const first = getLabels(grid);
    for (let i = 0; i < 50; i++) {
      grid.requestUpdate();
      await grid.updateComplete;
    }
    expect(getLabels(grid)).toEqual(first);
    expect(first[0]).toBe('K0');
    expect(first[29]).toBe('K29');
  });

  it('PROP-A05-F04 orders headings and, inside them, labels', async () => {
    const grid = await createGrid({
      sortMode: 'alphabetical',
      descriptors: grouped,
      value: { a: 1, b: 2, c: 3, d: 4 },
      sorting: { categoryMode: 'firstAppearance' },
    });
    expect(getHeadings(grid)).toEqual(['Zoo', 'Art', 'Misc']);
    expect(getLabels(grid).filter((l) => l.length === 1)).toEqual([
      'a',
      'c',
      'b',
      'd',
    ]);
    grid.sorting = { categoryMode: 'alphabetical' };
    await grid.updateComplete;
    expect(getHeadings(grid)).toEqual(['Art', 'Misc', 'Zoo']);
    grid.sorting = { categoryMode: 'alphabetical', direction: 'desc' };
    await grid.updateComplete;
    expect(getHeadings(grid)).toEqual(['Zoo', 'Misc', 'Art']);
    grid.sorting = { categoryMode: 'alphabetical', uncategorized: 'last' };
    await grid.updateComplete;
    expect(getHeadings(grid)).toEqual(['Art', 'Zoo', 'Misc']);
  });

  it('PROP-A05-F12 orders headings with a comparator of the host', async () => {
    const categoryComparator = vi.fn(
      (
        a: { properties: readonly string[] },
        b: { properties: readonly string[] },
      ) => a.properties.length - b.properties.length,
    );
    const grid = await createGrid({
      descriptors: grouped,
      value: { a: 1, b: 2, c: 3, d: 4 },
      sorting: { categoryComparator },
    });
    expect(getHeadings(grid)).toEqual(['Art', 'Misc', 'Zoo']);
    expect(categoryComparator.mock.calls[0]![0]).toHaveProperty('name');
    expect(getLabels(grid).filter((l) => l.length === 1)).toEqual([
      'b',
      'd',
      'c',
      'a',
    ]);
  });

  it('PROP-A05-F05 can leave rows without order where declared', async () => {
    const grid = await createGrid({
      sorting: { unorderedPlacement: 'byDeclaration' },
      descriptors: { a: { order: 3 }, b: {}, c: { order: 1 }, d: {} },
      value: { a: 1, b: 2, c: 3, d: 4 },
    });
    expect(getLabels(grid)).toEqual(['C', 'B', 'A', 'D']);
  });

  it('PROP-A05-F11 keeps the declared rows when a comparator throws', async () => {
    const errors = vi.fn();
    document.addEventListener('war-sort-error', errors);
    const grid = await createGrid({
      sortMode: 'custom',
      descriptors: grouped,
      value: { a: 1, b: 2, c: 3, d: 4 },
      sorting: {
        comparator: () => {
          throw new Error('rows');
        },
        categoryComparator: () => {
          throw new Error('headings');
        },
      },
    });
    grid.requestUpdate();
    await grid.updateComplete;
    await Promise.resolve();
    expect(getHeadings(grid)).toEqual(['Zoo', 'Art', 'Misc']);
    expect(getLabels(grid).filter((l) => l.length === 1)).toEqual([
      'a',
      'c',
      'b',
      'd',
    ]);
    expect(errors).toHaveBeenCalledTimes(2);
    document.removeEventListener('war-sort-error', errors);
  });

  it('PROP-A05-F13 puts missing and failing keys last', async () => {
    const grid = await createGrid({
      sortMode: 'alphabetical',
      value: { a: 1, b: 2, c: 3, d: 4 },
      sorting: {
        key: (_, key) => {
          if (key === 'a') throw new Error('key');
          return key === 'b' ? (undefined as never) : key;
        },
      },
    });
    expect(getLabels(grid)).toEqual(['C', 'D', 'A', 'B']);
    grid.sorting = { ...grid.sorting, direction: 'desc' };
    await grid.updateComplete;
    expect(getLabels(grid)).toEqual(['D', 'C', 'A', 'B']);
  });

  it('PROP-A05-F10 falls back from an unknown locale', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    setDevMode(true);
    const grid = await createGrid({
      sortMode: 'alphabetical',
      value: { b: 1, a: 2 },
      sorting: { locale: 'not a locale' },
    });
    expect(getLabels(grid)).toEqual(['A', 'B']);
    expect(warn.mock.calls.join()).toContain('is not supported');
    grid.sorting = { locale: 'tr', key: (_, key) => (key === 'a' ? 'i' : 'ı') };
    await grid.updateComplete;
    expect(getLabels(grid)).toEqual(['B', 'A']);
    warn.mockRestore();
    setDevMode(false);
  });
});
