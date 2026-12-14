import { describe, expect, it } from 'vitest';
import { dragEffect, dropRows } from './drag-copy.js';

interface Row {
  id: string;
  children?: Row[];
}
let n = 0;
const createCopy = (r: Row): Row => ({ ...r, id: `${r.id}-copy${++n}` });
describe('GRID-A19-F30 drag rows as copies', () => {
  it('chooses copy or move from the option and modifier', () => {
    expect(dragEffect(true, false)).toBe('copy');
    expect(dragEffect('withModifier', false)).toBe('move');
    expect(dragEffect('withModifier', true)).toBe('copy');
    expect(dragEffect(false, true)).toBe('move');
  });
  it('gives copies new ids, copies children and leaves the source unchanged', () => {
    const events: number[] = [];
    const source: Row[] = [{ id: 'a', children: [{ id: 'a1' }] }, { id: 'b' }];
    const r = dropRows(source, false, {
      rowDragCopy: true,
      createCopy,
      onRowsCopied: (e) => events.push(e.copies.length),
    });
    expect(r.copies.map((c) => c.id)).toEqual(
      ['a-copy2', 'b-copy3'].map((_, i) => r.copies[i]!.id),
    );
    expect(r.copies[0]!.children![0]!.id).toMatch(/^a1-copy/u);
    expect(source[0]!.id).toBe('a');
    expect(r.sourceUnchanged).toBe(true);
    expect(r.cursor).toBe('copy');
    expect(events).toEqual([2]);
  });
  it('does nothing when the target rejects the drop', () => {
    const r = dropRows([{ id: 'a' }], false, {
      rowDragCopy: true,
      createCopy,
      accepts: () => false,
    });
    expect(r).toMatchObject({ accepted: false, copies: [] });
  });
});
