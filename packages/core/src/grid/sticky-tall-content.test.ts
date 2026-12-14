import { describe, expect, it } from 'vitest';
import { gridStickyOffset } from './sticky-tall-content.js';

const base = { rowTop: 1000, rowHeight: 400, contentHeight: 60 };
describe('sticky tall content', () => {
  it('stays at the row top while the row top is visible', () => {
    expect(gridStickyOffset({ ...base, scrollTop: 900 })).toBe(0);
  });
  it('follows the viewport while the first half is clipped', () => {
    expect(
      gridStickyOffset({ ...base, scrollTop: 1100, stickyInset: 10 }),
    ).toBe(110);
  });
  it('exits with the trailing edge', () => {
    expect(gridStickyOffset({ ...base, scrollTop: 1390 })).toBe(340);
  });
});
