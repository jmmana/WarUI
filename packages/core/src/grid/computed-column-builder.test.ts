import { describe, expect, it } from 'vitest';
import { createComputedColumnBuilder } from './computed-column-builder.js';

const rows = [
  { revenue: 200, cost: 150 },
  { revenue: 100, cost: 40 },
];
const make = () => createComputedColumnBuilder({ fields: ['revenue', 'cost'] });

describe('createComputedColumnBuilder', () => {
  it('previews values and infers the type', () => {
    const p = make().preview('(revenue - cost) / revenue * 100', rows);
    expect(p.ok).toBe(true);
    expect(p.type).toBe('number');
    expect(p.values[0]).toBe(25);
  });
  it('rejects invalid expressions and unknown fields', () => {
    const b = make();
    expect(b.preview('revenue +', rows).ok).toBe(false);
    expect(b.addComputedColumn({ name: 'x', expression: 'nope + 1' }).ok).toBe(
      false,
    );
    expect(b.list()).toHaveLength(0);
  });
  it('adds, edits and removes with events and survives reload', () => {
    const b = make();
    const events: string[] = [];
    b.onComputedColumnChange((c) => events.push(c.kind));
    expect(
      b.addComputedColumn(
        { name: 'margin', expression: 'revenue - cost' },
        rows,
      ).ok,
    ).toBe(true);
    expect(b.getValue(rows[0] as object, 'margin')).toBe(50);
    expect(b.editComputedColumn('margin', 'revenue + cost', rows).ok).toBe(
      true,
    );
    const saved = b.save();
    const b2 = make();
    b2.load(saved, rows);
    expect(b2.getValue(rows[0] as object, 'margin')).toBe(350);
    expect(b.removeComputedColumn('margin')).toBe(true);
    expect(events).toEqual(['add', 'edit', 'remove']);
  });
  it('blocks duplicate names and ignores corrupt state', () => {
    const b = make();
    expect(b.addComputedColumn({ name: 'cost', expression: '1' }).ok).toBe(
      false,
    );
    b.load('{oops');
    expect(b.list()).toEqual([]);
  });
});
