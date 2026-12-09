import { afterEach, describe, expect, it } from 'vitest';
import './war-masonry.js';
import { pack, resolveTracks, seeded } from './masonry-model.js';
import type { WarMasonry } from './war-masonry.js';

const base = {
  tracks: 2,
  gap: 10,
  preserveOrder: false,
  tolerance: 0,
  seed: 0,
};

afterEach(() => document.body.replaceChildren());

describe('masonry model', () => {
  it('packs into the shortest column without gaps', () => {
    const items = [100, 50, 50, 20].map((size) => ({ size, span: 1 }));
    const { placements, lengths, length } = pack(items, base);
    expect(placements.map((p) => [p.track, p.offset])).toEqual([
      [0, 0],
      [1, 0],
      [1, 60],
      [0, 110],
    ]);
    expect(lengths).toEqual([140, 120]);
    expect(length).toBe(130);
  });

  it('keeps order, honours spans and explicit columns', () => {
    const items = [
      { size: 10, span: 1 },
      { size: 10, span: 1 },
      { size: 10, span: 1 },
    ];
    expect(
      pack(items, { ...base, preserveOrder: true }).placements.map(
        (p) => p.track,
      ),
    ).toEqual([0, 1, 0]);
    const wide = pack(
      [
        { size: 30, span: 2 },
        { size: 10, span: 1, track: 1 },
      ],
      base,
    );
    expect(wide.placements[1]).toMatchObject({ track: 1, offset: 40 });
  });

  it('is deterministic for a seed', () => {
    const items = Array.from({ length: 8 }, () => ({ size: 10, span: 1 }));
    const options = { ...base, tracks: 3, tolerance: 100, seed: 5 };
    expect(pack(items, options)).toEqual(pack(items, options));
    expect(seeded(3)()).toBe(seeded(3)());
  });

  it('resolves the number of tracks', () => {
    const options = {
      columns: 3,
      breakpoints: null,
      minWidth: 0,
      maxWidth: 0,
      maxTracks: 0,
      gap: 10,
    };
    expect(resolveTracks(900, options)).toBe(3);
    expect(resolveTracks(900, { ...options, minWidth: 200 })).toBe(4);
    expect(
      resolveTracks(900, { ...options, minWidth: 200, maxTracks: 2 }),
    ).toBe(2);
    const points = { ...options, breakpoints: { 0: 1, 500: 2, 800: 4 } };
    expect([400, 600, 900].map((w) => resolveTracks(w, points))).toEqual([
      1, 2, 4,
    ]);
  });
});

describe('war-masonry', () => {
  it('lays out children and data items with accessible positions', async () => {
    const element = document.createElement('war-masonry') as WarMasonry;
    for (let i = 0; i < 3; i++) element.append(document.createElement('div'));
    element.items = [{ id: 'a', title: 'A' }];
    document.body.append(element);
    await element.updateComplete;
    element.layout();
    const snapshot = element.getAccessibilitySnapshot();
    expect(snapshot).toHaveLength(4);
    expect(snapshot[3]).toMatchObject({
      role: 'listitem',
      position: 4,
      count: 4,
    });
    element.filter = 'none';
    await element.updateComplete;
    element.layout();
    expect(element.getAccessibilitySnapshot()).toHaveLength(0);
    expect(element.layoutCount).toBeGreaterThan(1);
  });

  it('reorders children and restores a snapshot', async () => {
    const element = document.createElement('war-masonry') as WarMasonry;
    for (const key of ['a', 'b', 'c']) {
      const child = document.createElement('div');
      child.dataset.key = key;
      element.append(child);
    }
    document.body.append(element);
    await element.updateComplete;
    const saved = element.snapshot();
    expect(element.reorder(0, 2)).toBe(true);
    expect(element.snapshot().order).toEqual(['b', 'c', 'a']);
    element.restore(saved);
    expect(element.snapshot().order).toEqual(['a', 'b', 'c']);
  });
});
