import { describe, expect, it } from 'vitest';
import {
  moveLayoutItem,
  resolveOverlaps,
  type CollisionConfig,
} from './collision-modes.js';
import {
  isUserMovable,
  moveWithStatics,
  normalizeStaticItems,
  type PinnableItem,
} from './static-items.js';

const get = (items: readonly PinnableItem[], id: string): PinnableItem => {
  const item = items.find((o) => o.id === id);
  if (!item) throw new Error(`missing ${id}`);
  return item;
};

const statics = (items: readonly PinnableItem[]) =>
  items.filter((o) => o.static === true).map((o) => ({ ...o }));

describe('static items (F19)', () => {
  it('keeps static coordinates identical through push, compaction and overlap resolution', () => {
    const cfg: CollisionConfig = { columns: 4, compact: 'vertical' };
    const items: PinnableItem[] = [
      { id: 'banner', x: 0, y: 0, w: 4, h: 1, static: true },
      { id: 'a', x: 0, y: 1, w: 2, h: 2 },
      { id: 'b', x: 2, y: 1, w: 2, h: 2 },
      { id: 'ad', x: 0, y: 3, w: 2, h: 1, static: true },
      { id: 'c', x: 0, y: 4, w: 2, h: 1 },
    ];
    const before = statics(items);
    const moved = moveLayoutItem(items, cfg, 'b', 0, 1);
    expect(statics(moved.items)).toEqual(before);
    expect(statics(resolveOverlaps(moved.items, cfg).items)).toEqual(before);
  });

  it('keeps overlapping static items and logs a development warning', () => {
    const messages: string[] = [];
    const items: PinnableItem[] = [
      { id: 's1', x: 0, y: 0, w: 2, h: 2, static: true },
      { id: 's2', x: 1, y: 1, w: 2, h: 2, static: true },
    ];
    const result = normalizeStaticItems(items, { columns: 4 }, (m) =>
      messages.push(m),
    );
    expect(result.items).toEqual(items);
    expect(messages).toHaveLength(1);
    expect(messages[0]).toContain('overlap');
  });

  it('normalizes an out-of-bounds static item once, with a warning', () => {
    const messages: string[] = [];
    const result = normalizeStaticItems(
      [{ id: 's', x: 3, y: -2, w: 3, h: 1, static: true }],
      { columns: 4 },
      (m) => messages.push(m),
    );
    expect(get(result.items, 's')).toMatchObject({ x: 1, y: 0, w: 3, h: 1 });
    expect(messages).toHaveLength(1);
  });

  it('jumps a move requested onto a static item to the first free position past it', () => {
    const cfg: CollisionConfig = { columns: 4 };
    const items: PinnableItem[] = [
      { id: 'ad', x: 0, y: 1, w: 4, h: 1, static: true },
      { id: 'm', x: 0, y: 0, w: 2, h: 1 },
    ];
    const result = moveWithStatics(items, cfg, 'm', 0, 1);
    expect(result.rejected).toBeUndefined();
    expect(result.relocatedTo).toEqual({ x: 0, y: 2 });
    expect(get(result.items, 'm')).toMatchObject({ x: 0, y: 2 });
    expect(get(result.items, 'ad')).toEqual(get(items, 'ad'));
  });

  it('jumps past static items when the item is taller than the gap between them', () => {
    const cfg: CollisionConfig = { columns: 4 };
    const items: PinnableItem[] = [
      { id: 's1', x: 0, y: 0, w: 4, h: 1, static: true },
      { id: 's2', x: 0, y: 2, w: 4, h: 1, static: true },
      { id: 'm', x: 0, y: 5, w: 2, h: 2 },
    ];
    const result = moveWithStatics(items, cfg, 'm', 0, 1);
    expect(get(result.items, 'm')).toMatchObject({ x: 0, y: 3 });
    expect(statics(result.items)).toEqual(statics(items));
  });

  it('applies blockBehavior in block mode', () => {
    const items: PinnableItem[] = [
      { id: 'ad', x: 0, y: 1, w: 4, h: 1, static: true },
      { id: 'm', x: 0, y: 0, w: 2, h: 1 },
    ];
    const result = moveWithStatics(
      items,
      { columns: 4, collisionMode: 'block' },
      'm',
      0,
      1,
    );
    expect(result.rejected).toMatchObject({ reason: 'collision', blockers: ['ad'] });
    expect(result.items).toEqual(items);
  });

  it('disables moves for static and locked items; locked items can still be displaced', () => {
    const cfg: CollisionConfig = { columns: 2 };
    const items: PinnableItem[] = [
      { id: 'banner', x: 0, y: 0, w: 2, h: 1, static: true },
      { id: 'L', x: 0, y: 1, w: 2, h: 1, locked: true },
      { id: 'o', x: 0, y: 2, w: 2, h: 1 },
    ];
    expect(isUserMovable(get(items, 'banner'))).toBe(false);
    expect(isUserMovable(get(items, 'L'))).toBe(false);
    expect(moveWithStatics(items, cfg, 'banner', 0, 5).rejected).toEqual({
      id: 'banner',
      reason: 'pinned',
    });
    expect(moveWithStatics(items, cfg, 'L', 0, 5).rejected).toEqual({
      id: 'L',
      reason: 'pinned',
    });
    const pushed = moveWithStatics(items, cfg, 'o', 0, 1);
    expect(get(pushed.items, 'L').y).toBe(2);
    expect(pushed.displaced).toContain('L');
  });
});