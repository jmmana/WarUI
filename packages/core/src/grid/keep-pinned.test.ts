import { describe, expect, it } from 'vitest';
import { PINNED_OUTSIDE_PART, resolvePinned } from './keep-pinned.js';

const rows = ['a', 'b', 'c', 'd'].map((id) => ({ id, n: id.charCodeAt(0) }));
const page = rows.slice(0, 2);
describe('GRID-A19-F38 keep pinned rows', () => {
  it('keeps pinned rows visible and marked when the filter or page excludes them', () => {
    const v = resolvePinned(rows, ['a', 'd'], (r) => r.id !== 'd', page, {
      keepPinnedRows: true,
    });
    expect(v.pinned.map((r) => [r.id, r.outsideView ?? false])).toEqual([
      ['a', false],
      ['d', true],
    ]);
    expect(v.filteredCount).toBe(3);
    expect(PINNED_OUTSIDE_PART).toBe('pinned-row-outside-view');
  });
  it('follows the filter when the option is off', () => {
    const v = resolvePinned(rows, ['a', 'd'], (r) => r.id !== 'd', page);
    expect(v.pinned.map((r) => r.id)).toEqual(['a']);
  });
  it('drops pinned rows that were deleted and reacts when an edit matches the filter again', () => {
    expect(
      resolvePinned(rows, ['gone'], () => true, page, { keepPinnedRows: true })
        .pinned,
    ).toEqual([]);
    const edited = resolvePinned(rows, ['d'], () => true, rows, {
      keepPinnedRows: true,
    });
    expect(edited.pinned[0]!.outsideView).toBeUndefined();
  });
});
