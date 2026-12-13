import { describe, expect, it } from 'vitest';
import {
  gridHeaderScrollLeft,
  gridStickyHeaderState,
} from './sticky-header.js';

describe('sticky header', () => {
  it('sticks while body in view', () => {
    expect(gridStickyHeaderState(-100, 500, 40).stuck).toBe(true);
    expect(gridStickyHeaderState(50, 500, 40).stuck).toBe(false);
    expect(gridStickyHeaderState(-480, 500, 40).stuck).toBe(false);
  });
  it('offset keeps below fixed elements', () =>
    expect(gridStickyHeaderState(-100, 500, 40, { offset: 60 }).top).toBe(60));
  it('aligned on horizontal scroll', () =>
    expect(gridHeaderScrollLeft(120)).toBe(120));
});
