import { describe, expect, it } from 'vitest';
import { getCategoryLayout } from './parts/category-labels.js';

const long = Array.from({ length: 40 }, (_, i) => `Department number ${i}`);
const place = { width: 900, left: 40, plot: 840 };

describe('LINE-A06-F07 category label overflow', () => {
  it('keeps short labels as they are', () => {
    const layout = getCategoryLayout(['a', 'b'], place, {});
    expect(layout.rotation).toBe(0);
    expect(layout.items.map((i) => i.lines)).toEqual([['a'], ['b']]);
  });

  it('turns, then wraps, then skips in auto mode', () => {
    expect(getCategoryLayout(long, place, {}).rotation).toBe(-45);
    const two = ['North region', 'South region', 'East region'];
    const narrow = { width: 230, left: 30, plot: 190 };
    expect(getCategoryLayout(two, narrow, {}).rotation).toBe(-45);
    const tight = getCategoryLayout(long, { ...place, plot: 400 }, {});
    expect(tight.rotation).toBe(0);
    expect(tight.items.length).toBeLessThan(40);
  });

  it('keeps the first and last labels when skipping', () => {
    const layout = getCategoryLayout(long, place, { overflow: 'hide' });
    expect(layout.items[0]!.index).toBe(0);
    expect(layout.items.at(-1)!.index).toBe(39);
    const gaps = layout.items
      .slice(1)
      .map((v, i) => v.index - layout.items[i]!.index);
    // No pair sits closer than the step the others keep.
    expect(Math.min(...gaps)).toBeGreaterThanOrEqual(gaps[0]!);
  });

  it('cuts with an ellipsis, also one long word and wide characters', () => {
    const words = [
      'Pneumonoultramicroscopic',
      '東京都千代田区丸の内',
      '😀😀😀😀😀😀😀😀',
    ];
    const layout = getCategoryLayout(
      words,
      { width: 260, left: 20, plot: 225 },
      {
        overflow: 'truncate',
      },
    );
    for (const item of layout.items) {
      expect(item.lines[0]!.endsWith('…')).toBe(true);
      expect(item.full).toBe(words[item.index]);
      expect(item.lines[0]).not.toContain('\uFFFD');
    }
  });

  it('wraps into no more than `maxLines`', () => {
    const layout = getCategoryLayout(
      ['one two three four five six seven', 'b'],
      { width: 200, left: 20, plot: 160 },
      { overflow: 'wrap', maxLines: 3 },
    );
    expect(layout.items[0]!.lines).toHaveLength(3);
    expect(layout.items[0]!.lines.at(-1)!.endsWith('…')).toBe(true);
  });
});
