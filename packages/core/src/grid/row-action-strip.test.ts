import { describe, expect, it } from 'vitest';
import { createRowActionStrip } from './row-action-strip.js';

interface Row {
  id: string;
  locked?: boolean;
  hide?: boolean;
}
const make = (extra = {}) => {
  const calls: string[] = [];
  const strip = createRowActionStrip<Row>({
    actions: [
      'edit',
      'delete',
      {
        id: 'share',
        label: 'Share',
        hidden: (r) => !!r.hide,
        disabled: (r) => !!r.locked,
      },
    ],
    rowId: (r) => r.id,
    isReadOnly: (r) => !!r.locked,
    commands: {
      edit: (r) => void calls.push('edit ' + r.id),
      delete: (r) => void calls.push('delete ' + r.id),
      addBelow: () => undefined,
      pin: () => undefined,
    },
    ...extra,
  });
  return { strip, calls };
};
describe('GRID-A22-F28 row action strip', () => {
  it('follows hover or focus for exactly one row', () => {
    const { strip } = make();
    strip.hover({ id: 'a' });
    expect(strip.rowId()).toBe('a');
    strip.hover(null);
    strip.focus({ id: 'b' });
    expect(strip.rowId()).toBe('b');
    expect(make({ showOn: 'hover' }).strip.rowId()).toBeNull();
  });
  it('runs built-in commands, hides and disables custom actions per row', () => {
    const { strip, calls } = make();
    expect(strip.click({ id: 'a' }, 'edit')).toBe(true);
    expect(calls).toEqual(['edit a']);
    expect(strip.actionsFor({ id: 'x', hide: true }).map((a) => a.id)).toEqual([
      'edit',
      'delete',
    ]);
    expect(strip.click({ id: 'l', locked: true }, 'delete')).toBe(false);
    expect(
      strip.actionsFor({ id: 'l', locked: true }).find((a) => a.id === 'share')
        ?.disabled,
    ).toBe(true);
  });
  it('uses taps on touch and flips near the viewport edge', () => {
    const { strip } = make({ touch: true });
    strip.hover({ id: 'a' });
    expect(strip.rowId()).toBeNull();
    strip.tap({ id: 'a' });
    expect(strip.rowId()).toBe('a');
    expect(strip.placement(580, 30, 600)).toBe('above');
    expect(strip.placement(10, 30, 600)).toBe('below');
  });
});
