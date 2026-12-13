import { describe, expect, it } from 'vitest';
import { createColumnStyleEditor } from './column-style-editor.js';

const cols = [
  { id: 'amount', kind: 'number' as const },
  { id: 'when', kind: 'date' as const },
  { id: 'name', kind: 'text' as const, options: ['align' as const] },
];
describe('GRID-A22-F30 column style editor', () => {
  it('applies options immediately and hides options that do not fit', () => {
    const e = createColumnStyleEditor(cols);
    expect(
      e.set('amount', 'numberFormat', { style: 'currency', currency: 'USD' })
        .ok,
    ).toBe(true);
    expect(e.render('amount', 1234.5).text).toBe('$1,234.50');
    expect(e.set('name', 'numberFormat', {}).reason).toBe('hidden');
    expect(e.offered('name')).toEqual(['align']);
    expect(e.offered('when')).toEqual(['dateFormat', 'fontWeight', 'align']);
  });
  it('colours signs, draws bars and lets conditional formatting win', () => {
    const e = createColumnStyleEditor(cols, {}, { min: 0, max: 200 });
    e.set('amount', 'positiveColor', 'green');
    e.set('amount', 'negativeColor', 'red');
    e.set('amount', 'bar', true);
    expect(e.render('amount', -5)).toMatchObject({
      color: 'red',
      barFraction: 0,
    });
    expect(e.render('amount', 100)).toMatchObject({
      color: 'green',
      barFraction: 0.5,
    });
    expect(e.render('amount', 100, { color: 'purple' }).color).toBe('purple');
  });
  it('rejects invalid formats and restores saved state exactly', () => {
    const e = createColumnStyleEditor(cols);
    expect(
      e.set('amount', 'numberFormat', {
        style: 'currency',
      }).reason,
    ).toBe('invalid');
    e.set('amount', 'fontWeight', 'bold');
    e.set('when', 'dateFormat', { year: 'numeric', month: 'long' });
    const saved = e.save();
    const again = createColumnStyleEditor(cols);
    again.restore(saved);
    expect(again.styles()).toEqual(e.styles());
    expect(again.render('when', new Date('2026-03-05T00:00:00Z')).text).toBe(
      'March 2026',
    );
  });
});
