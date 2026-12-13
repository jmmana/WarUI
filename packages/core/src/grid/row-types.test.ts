import { describe, expect, it } from 'vitest';
import { createRowTypes, type TypedRow } from './row-types.js';

describe('GRID-A26-F11 custom row types', () => {
  const make = (warn: string[] = []) => {
    const reg = createRowTypes<TypedRow & { v?: number }>({
      onWarn: (m) => warn.push(m),
    });
    reg.registerRowType({
      id: 'banner',
      fullWidth: true,
      selectable: false,
      exportable: false,
      rowHeight: 48,
    });
    reg.registerRowType({ id: 'note', anchored: true, selectable: false });
    return reg;
  };
  it('resolves per row and skips non-selectable rows in Select All and ranges', () => {
    const reg = make();
    const rows = [{ id: 'a' }, { id: 'b', type: 'banner' }, { id: 'c' }];
    expect(reg.selectable(rows).map((r) => r.id)).toEqual(['a', 'c']);
    expect(reg.range(rows, 2, 0).map((r) => r.id)).toEqual(['a', 'c']);
    expect(reg.exportable(rows).map((r) => r.id)).toEqual(['a', 'c']);
    expect(reg.heightOf(rows[1]!, 32)).toBe(48);
    expect(reg.heightOf(rows[0]!, 32)).toBe(32);
  });
  it('keeps anchored rows attached to their anchors when sorting', () => {
    const reg = make();
    const rows = [
      { id: 'b', v: 2 },
      { id: 'a', v: 1 },
      { id: 'n', type: 'note', anchorId: 'b' },
    ];
    expect(
      reg.sort(rows, (x, y) => (x.v ?? 0) - (y.v ?? 0)).map((r) => r.id),
    ).toEqual(['a', 'b', 'n']);
  });
  it('treats unknown types as data rows and warns once', () => {
    const warn: string[] = [];
    const reg = make(warn);
    expect(reg.resolve({ id: 'x', type: 'mystery' }).id).toBe('data');
    reg.resolve({ id: 'y', type: 'mystery' });
    expect(warn).toHaveLength(1);
  });
});
