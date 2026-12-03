import { describe, expect, it } from 'vitest';
import {
  SegmentEditor,
  expandTwoDigitYear,
  parseTokens,
  segmentPattern,
} from './index.js';

const wall = (y: number, m: number, d: number, h = 0, mi = 0): number =>
  Date.UTC(y, m - 1, d, h, mi);

const typeAll = (editor: SegmentEditor, text: string): void => {
  for (const c of text) editor.type(c);
};

describe('segment pattern', () => {
  it('splits editable segments and literals', () => {
    const s = segmentPattern("MM/dd/yyyy 'at' HH:mm");
    expect(s.filter((x) => !x.literal).map((x) => x.kind)).toEqual([
      'month',
      'day',
      'year',
      'hour',
      'minute',
    ]);
    expect(s.filter((x) => x.literal).map((x) => x.token)).toEqual([
      '/',
      '/',
      ' at ',
      ':',
    ]);
  });
});

describe('segment typing', () => {
  it('advances when digits are unambiguous and waits when they are not', () => {
    const e = new SegmentEditor('MM/dd/yyyy');
    e.type('4');
    expect(e.values.month).toBe(4);
    expect(e.active).toBe(2);
    e.focus(0);
    e.type('1');
    expect(e.active).toBe(0);
    e.type('2');
    expect(e.values.month).toBe(12);
    expect(e.active).toBe(2);
  });

  it('fills a whole date from digits without separators', () => {
    const e = new SegmentEditor('MM/dd/yyyy');
    typeAll(e, '03142025');
    expect(e.complete).toBe(true);
    expect(e.text()).toBe('03/14/2025');
    expect(e.toWall()).toBe(wall(2025, 3, 14));
  });

  it('ignores letters in numeric segments and advances on a separator', () => {
    const e = new SegmentEditor('MM/dd');
    expect(e.type('x').rejected).toBe(true);
    e.type('1');
    e.type('/');
    expect(e.active).toBe(2);
  });

  it('does not advance when auto-advance is off', () => {
    const e = new SegmentEditor('MM/dd', { autoAdvance: false });
    e.type('4');
    expect(e.active).toBe(0);
  });

  it('types a period and a month name', () => {
    const e = new SegmentEditor('MMM d, hh:mm a');
    typeAll(e, 'mar');
    expect(e.values.monthName).toBe(3);
    e.focusKind('period');
    e.type('p');
    expect(e.values.period).toBe(1);
  });

  it('combines a 12-hour value with its period', () => {
    const e = new SegmentEditor('hh:mm a');
    e.load(wall(2024, 1, 1, 15, 30));
    expect(e.values.hour).toBe(3);
    expect(e.parts().hour).toBe(15);
  });

  it('backspace empties a segment, then moves back; clearAll empties everything', () => {
    const e = new SegmentEditor('MM/dd');
    typeAll(e, '0314');
    e.focus(2);
    expect(e.backspace()).toBe('cleared');
    expect(e.values.day).toBeUndefined();
    expect(e.backspace()).toBe('moved');
    expect(e.active).toBe(0);
    e.clearAll();
    expect(e.empty).toBe(true);
  });

  it('reports a partial entry', () => {
    const e = new SegmentEditor('MM/dd/yyyy');
    typeAll(e, '0314');
    expect(e.partial()).toEqual({ month: 3, day: 14, year: null });
    expect(e.complete).toBe(false);
  });
});

describe('segment stepping', () => {
  const load = (mode: 'wrap' | 'clamp' | 'roll') => {
    const e = new SegmentEditor('yyyy-MM-dd HH:mm', { segmentWrap: mode });
    e.load(wall(2025, 1, 31, 23, 59));
    e.focusKind('minute');
    return e;
  };

  it('wraps, clamps or rolls over the segment limit', () => {
    const wrap = load('wrap');
    wrap.step(1);
    expect(wrap.values.minute).toBe(0);
    expect(wrap.values.hour).toBe(23);
    const clamp = load('clamp');
    expect(clamp.step(1)).toBe(false);
    expect(clamp.values.minute).toBe(59);
    const roll = load('roll');
    roll.step(1);
    expect(roll.toWall()).toBe(wall(2025, 2, 1, 0, 0));
  });

  it('steps minutes by the configured step', () => {
    const e = new SegmentEditor('HH:mm', { minuteStep: 15 });
    e.load(wall(2024, 1, 1, 9, 0));
    e.focusKind('minute');
    e.step(1);
    expect(e.values.minute).toBe(15);
  });

  it('stops at max and min bounds', () => {
    const e = new SegmentEditor('yyyy-MM-dd', {
      bounds: { max: wall(2025, 1, 10) },
    });
    e.load(wall(2025, 1, 10));
    e.focusKind('day');
    expect(e.step(1)).toBe(false);
    expect(e.values.day).toBe(10);
    expect(e.step(-1)).toBe(true);
  });

  it('seeds an empty segment from the reference', () => {
    const e = new SegmentEditor('MM/dd', {
      reference: () => wall(2024, 6, 20),
    });
    e.step(1);
    expect(e.values.month).toBe(6);
  });
});

describe('two-digit years', () => {
  it('expands by pivot, window or rejects', () => {
    expect(expandTwoDigitYear(49, { strategy: 'pivot', pivot: 50 })).toBe(2049);
    expect(expandTwoDigitYear(50, { strategy: 'pivot', pivot: 50 })).toBe(1950);
    expect(
      expandTwoDigitYear(75, { strategy: 'window', past: 50, nowYear: 2025 }),
    ).toBe(1975);
    expect(expandTwoDigitYear(20, { strategy: 'reject' })).toBeUndefined();
    expect(
      parseTokens('03/14/24', 'MM/dd/yy', {
        twoDigitYear: { strategy: 'reject' },
      }),
    ).toBeUndefined();
    expect(parseTokens('03/14/24', 'MM/dd/yy')?.year).toBe(2024);
  });
});
