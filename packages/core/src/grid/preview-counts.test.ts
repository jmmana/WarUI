import { describe, expect, it } from 'vitest';
import { previewGridFilterCount } from './preview-counts.js';

describe('preview counts', () => {
  const rows = [1, 2, 3, 4, 5, 6];
  it('counts over all rows and reports the total', () => {
    const seen: number[][] = [];
    expect(
      previewGridFilterCount(rows, (n) => n > 3, {
        onPreviewCount: (n, t) => seen.push([n, t]),
      }),
    ).toBe(3);
    expect(seen).toEqual([[3, 6]]);
  });
  it('can count within the visible subset', () => {
    expect(
      previewGridFilterCount(rows, (n) => n > 3, {
        scope: 'visible',
        visible: [1, 2, 4],
      }),
    ).toBe(1);
  });
});
