import { describe, expect, it } from 'vitest';
import {
  adornmentAttributes,
  computeInlinePadding,
  isInteractiveAdornmentTarget,
  physicalPadding,
  shouldFocusInputOnClick,
  trailingOrder,
  type ClosestLike,
} from './input-adornments.js';

function target(matches: boolean): ClosestLike {
  return { closest: () => (matches ? {} : null) };
}

describe('computeInlinePadding', () => {
  it('keeps the base padding without adornments', () => {
    expect(computeInlinePadding({ start: 0, end: 0 })).toEqual({
      start: 12,
      end: 12,
    });
  });

  it('reflows when an adornment width changes', () => {
    const narrow = computeInlinePadding({ start: 20, end: 40 });
    const wide = computeInlinePadding({ start: 20, end: 90 });
    expect(narrow).toEqual({ start: 40, end: 60 });
    expect(wide).toEqual({ start: 40, end: 110 });
  });

  it('caps a very wide adornment on a narrow container', () => {
    const padding = computeInlinePadding({
      start: 0,
      end: 500,
      container: 300,
    });
    expect(padding.end).toBe(12 + 120 + 8);
  });

  it('adds the reserved end width so the text never shifts', () => {
    expect(
      computeInlinePadding({ start: 0, end: 0 }, { reservedEndPx: 24 }).end,
    ).toBe(12 + 24 + 8);
  });

  it('ignores invalid measurements', () => {
    expect(computeInlinePadding({ start: Number.NaN, end: -3 })).toEqual({
      start: 12,
      end: 12,
    });
  });
});

describe('physicalPadding', () => {
  it('swaps start and end in RTL', () => {
    const padding = { start: 40, end: 60 };
    expect(physicalPadding(padding, 'ltr')).toEqual({ left: 40, right: 60 });
    expect(physicalPadding(padding, 'rtl')).toEqual({ left: 60, right: 40 });
  });
});

describe('trailingOrder', () => {
  it('is spinner, clear, end', () => {
    expect(
      trailingOrder({
        loading: true,
        clearable: true,
        hasValue: true,
        hasEnd: true,
      }),
    ).toEqual(['spinner', 'clear', 'end']);
  });

  it('omits the clear button without a value or when not clearable', () => {
    expect(trailingOrder({ clearable: true, hasEnd: true })).toEqual(['end']);
    expect(trailingOrder({ hasValue: true, loading: true })).toEqual([
      'spinner',
    ]);
  });
});

describe('adornment events and accessibility', () => {
  it('focuses the input when a decorative adornment is clicked', () => {
    expect(shouldFocusInputOnClick(target(false))).toBe(true);
    expect(shouldFocusInputOnClick(null)).toBe(true);
  });

  it('leaves interactive adornments alone', () => {
    expect(isInteractiveAdornmentTarget(target(true))).toBe(true);
    expect(shouldFocusInputOnClick(target(true))).toBe(false);
  });

  it('hides decorative adornments and names interactive ones', () => {
    expect(adornmentAttributes(false)).toEqual({ 'aria-hidden': 'true' });
    expect(adornmentAttributes(true, 'Clear search')).toEqual({
      'aria-label': 'Clear search',
    });
  });
});