import { describe, expect, it } from 'vitest';
import { gridFooterLayout } from './footer-position.js';

const base = { containerHeight: 400, headerHeight: 40, footerHeight: 30 };
describe('footer position', () => {
  it('bottom regardless of row count', () => {
    expect(
      gridFooterLayout({ ...base, position: 'bottom', rowsHeight: 60 })
        .footerTop,
    ).toBe(370);
    expect(
      gridFooterLayout({ ...base, position: 'bottom', rowsHeight: 5000 })
        .footerTop,
    ).toBe(370);
  });
  it('afterRows follows rows', () =>
    expect(
      gridFooterLayout({ ...base, position: 'afterRows', rowsHeight: 60 })
        .footerTop,
    ).toBe(100));
  it('auto height warns', () =>
    expect(
      gridFooterLayout({
        ...base,
        position: 'bottom',
        rowsHeight: 60,
        autoHeight: true,
      }).warning,
    ).toContain('auto-height'));
});
