import { describe, expect, it } from 'vitest';
import {
  ColumnFilter,
  GridCellEditor,
  announceEdit,
  cellChips,
  cellLabel,
  filterCounts,
  keyOwner,
  nextEditable,
  rowOptions,
} from './select-grid.js';

describe('WarSelect grid editor', () => {
  it('SELE-A24-F03 F04 F05 activation, commit and cancel', async () => {
    const cell = new GridCellEditor<string>('a', { commitOn: ['pick', 'tab'] });
    expect(cell.activate('click')).toBe(false);
    expect(cell.activate('f2')).toBe(true);
    expect(cell.commit('blur')).toBe(false);
    cell.draft = 'b';
    cell.cancel();
    expect(cell.value).toBe('a');
    cell.activate('enter');
    expect(await cell.pick('c')).toBe(true);
    expect(cell.value).toBe('c');
  });

  it('SELE-A24-F10 F15 required and validation reject the commit', () => {
    const cell = new GridCellEditor<string>('a', {
      required: true,
      validate: (v) => (v === 'x' ? 'No x' : null),
    });
    cell.activate('enter');
    cell.clear();
    expect(cell.commit('enter')).toBe(false);
    expect(cell.error).toBe('Required');
    cell.draft = 'x';
    void cell.commit('enter');
    expect(cell.error).toBe('No x');
  });

  it('SELE-A24-F16 F17 rolls back a failed save and undoes', async () => {
    const cell = new GridCellEditor<string>('a', {
      save: (v) => (v === 'bad' ? Promise.reject(new Error('x')) : undefined),
    });
    cell.activate('enter');
    expect(await cell.pick('bad')).toBe(false);
    expect(cell.value).toBe('a');
    cell.activate('enter');
    await cell.pick('b');
    cell.undoLast();
    expect(cell.value).toBe('a');
    cell.redoLast();
    expect(cell.value).toBe('b');
  });

  it('SELE-A24-F06 F07 F09 F11 F12 ownership, tab, labels, chips, row options', () => {
    expect(keyOwner('ArrowDown', { editing: true, open: true })).toBe('select');
    expect(keyOwner('ArrowDown', { editing: false, open: false })).toBe('grid');
    expect(nextEditable([true, false, true], 0)).toBe(2);
    expect(nextEditable([true, false, true], 0, true)).toBeUndefined();
    expect(cellLabel(9, new Map([[1, 'One']]))).toBe('9 (unknown)');
    expect(cellChips(['a', 'b', 'c'], 2)).toEqual({
      shown: ['a', 'b'],
      overflow: '+1',
    });
    expect(rowOptions({ c: 'x' }, () => [{ value: 1 }], 2).stale).toBe(true);
  });

  it('SELE-A24-F18 to F26 filters', () => {
    const rows = [
      { c: 'a', k: 1 },
      { c: 'a', k: 2 },
      { c: 'b', k: 1 },
    ];
    expect(filterCounts(rows, (r) => r.c).get('a')).toBe(2);
    expect(filterCounts(rows, (r) => r.c, [(r) => r.k === 1]).get('a')).toBe(1);
    let applied: unknown[] = [];
    const f = new ColumnFilter('apply', (v) => (applied = v));
    f.selectAll([{ value: 'a', label: 'A' }]);
    expect(applied).toEqual([]);
    f.apply();
    expect(applied).toEqual(['a']);
    const g = new ColumnFilter();
    g.restore(f.save());
    expect(g.toModel('c')).toEqual({ field: 'c', in: ['a'], blanks: false });
    expect(
      ColumnFilter.search([{ value: 1, label: 'Apple' }], 'app'),
    ).toHaveLength(1);
    expect(announceEdit('City', 'Lima', 'committed')).toBe('City set to Lima');
  });
});
