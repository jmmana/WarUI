import { describe, expect, it } from 'vitest';
import { GridFastScrollDefer } from './fast-scroll-defer.js';

describe('fast scroll defer', () => {
  it('defers only deferrable rich columns while fast', () => {
    const d = new GridFastScrollDefer(3, 100);
    d.update(5, 0);
    expect(
      d.shouldDefer({ id: 'chart', deferrable: true, kind: 'rich' }, 10),
    ).toBe(true);
    expect(
      d.shouldDefer({ id: 'name', deferrable: true, kind: 'text' }, 10),
    ).toBe(false);
    expect(d.shouldDefer({ id: 'x', kind: 'rich' }, 10)).toBe(false);
  });
  it('renders after the settle delay', () => {
    const d = new GridFastScrollDefer(3, 100);
    d.update(5, 0);
    d.update(1, 50);
    expect(d.isFast(120)).toBe(true);
    expect(d.isFast(150)).toBe(false);
  });
  it('placeholders keep dimensions', () => {
    expect(new GridFastScrollDefer().placeholder(80, 30)).toMatchObject({
      width: 80,
      height: 30,
    });
  });
});
