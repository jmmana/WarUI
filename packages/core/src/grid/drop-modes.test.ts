import { describe, expect, it } from 'vitest';
import {
  draggableRows,
  dropIndicator,
  dropPositionAt,
  dropRowsOn,
} from './drop-modes.js';

interface Row {
  id: string;
  locked?: boolean;
  leaf?: boolean;
}
describe('GRID-A19-F41 drop modes and drag rules', () => {
  it('maps the pointer to the position the mode allows', () => {
    expect(dropPositionAt(0.2, 'between')).toBe('above');
    expect(dropPositionAt(0.8, 'between')).toBe('below');
    expect(dropPositionAt(0.1, 'on')).toBe('on');
    expect(dropPositionAt(0.5, 'onOrBetween')).toBe('on');
    expect(dropPositionAt(0.1, 'onOrBetween')).toBe('above');
    expect(dropPositionAt(0.5, 'grid')).toBe('grid');
  });
  it('rejects rows that canDrag refuses and keeps the allowed ones of a mixed drag', () => {
    const rules = { canDrag: (r: Row) => !r.locked };
    const rows: Row[] = [{ id: 'a' }, { id: 'b', locked: true }];
    expect(draggableRows(rows, rules).map((r) => r.id)).toEqual(['a']);
    expect(
      dropIndicator([{ id: 'b', locked: true }], { id: 'x' }, 0.1, rules),
    ).toBeNull();
  });
  it('shows indicators only for allowed targets and reports target and position on drop', () => {
    const events: unknown[] = [];
    const rules = {
      dropMode: 'onOrBetween' as const,
      canDrop: (_: readonly Row[], t: Row, p: string) =>
        !(t.leaf && p === 'on'),
      onRowDrop: (e: unknown) => void events.push(e),
    };
    const folder = { id: 'f' };
    const leaf = { id: 'l', leaf: true };
    expect(dropIndicator([{ id: 'a' }], leaf, 0.5, rules)).toBeNull();
    expect(dropIndicator([{ id: 'a' }], leaf, 0.1, rules)).toEqual({
      position: 'above',
      target: leaf,
    });
    expect(dropRowsOn([{ id: 'a' }], folder, 0.5, rules)).toMatchObject({
      target: folder,
      position: 'on',
    });
    expect(events).toHaveLength(1);
    expect(
      dropRowsOn([{ id: 'a' }], null, 0.5, { dropMode: 'grid' }),
    ).toMatchObject({ position: 'grid', target: null });
  });
});
