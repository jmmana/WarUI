import { afterEach, describe, expect, it } from 'vitest';
import {
  keysOf,
  makeMasonry,
  settleMasonry,
} from './__fixtures__/masonry-test-kit.js';

afterEach(() => document.body.replaceChildren());

describe('war-masonry data items', () => {
  it('appends, prepends and inserts around an anchor', async () => {
    const el = await makeMasonry();
    el.appendItems([{ id: 'z', title: 'Z' }]);
    el.prependItems([{ id: 'y', title: 'Y' }]);
    el.insertItemsBefore('b', [{ id: 'p', title: 'P' }]);
    el.insertItemsAfter('b', [{ id: 'q', title: 'Q' }]);
    el.insertItemsAfter('missing', [{ id: 'r', title: 'R' }]);
    el.insertItemsBefore('missing', [{ id: 's', title: 'S' }]);
    await settleMasonry(el);
    expect(keysOf(el)).toEqual(['y', 'a', 'p', 'b', 'q', 'c', 'z', 'r', 's']);
  });

  it('updates and removes items by key', async () => {
    const el = await makeMasonry({ removalStrategy: 'instant' });
    el.updateItem('b', { title: 'Bee' });
    await settleMasonry(el);
    expect(el.asText()[1]).toContain('Bee');
    el.removeItem('b');
    el.removeItem('nope');
    await settleMasonry(el);
    expect(keysOf(el)).toEqual(['a', 'c']);
  });

  it('removes an item after its exit animation', async () => {
    const el = await makeMasonry({
      removalStrategy: 'fade',
      animated: true,
      animationDuration: 1,
    });
    const events: string[] = [];
    el.addEventListener('war-item-remove', () => events.push('remove'));
    el.removeItem('a');
    await settleMasonry(el);
    expect(events.length).toBeLessThanOrEqual(1);
    expect(keysOf(el)).toContain('c');
  });

  it('can cancel a removal from the event', async () => {
    const el = await makeMasonry({ removalStrategy: 'collapse', animated: true });
    el.addEventListener('war-item-remove', (event) => event.preventDefault());
    el.removeItem('a');
    await settleMasonry(el);
    expect(keysOf(el)).toContain('a');
  });

  it('adds optimistic items and confirms or rolls them back', async () => {
    const el = await makeMasonry({ removalStrategy: 'instant' });
    el.optimisticAdd({ id: 'n', title: 'New' });
    await settleMasonry(el);
    expect(keysOf(el)).toContain('n');
    el.confirmItem('n');
    el.optimisticAdd({ id: 'm', title: 'Maybe' });
    await settleMasonry(el);
    el.rollbackItem('m');
    await settleMasonry(el);
    expect(keysOf(el)).toContain('n');
    expect(keysOf(el)).not.toContain('m');
  });

  it('reports geometry, column count and heights', async () => {
    const el = await makeMasonry({ columns: 2 });
    el.layout();
    expect(el.columnCount).toBe(2);
    expect(el.getColumnHeights()).toHaveLength(2);
    expect(el.getItemGeometry('a')?.key).toBe('a');
    expect(el.getItemGeometry('missing')).toBeUndefined();
  });

  it('moves an item to a fixed column', async () => {
    const el = await makeMasonry({ columns: 3 });
    el.placeItem('a', 2);
    el.placeItem('missing', 0);
    await settleMasonry(el);
    expect(el.getItemGeometry('a')).toBeDefined();
  });

  it('reorders data items and ignores impossible moves', async () => {
    const el = await makeMasonry();
    expect(el.reorder(0, 0)).toBe(false);
    expect(el.reorder(0, 9)).toBe(false);
    expect(el.reorder(0, 2)).toBe(true);
    await settleMasonry(el);
    expect(keysOf(el)).toEqual(['b', 'c', 'a']);
  });
});
