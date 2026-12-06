import { describe, expect, it, vi } from 'vitest';
import { createGrid, GridConfigError } from './create-grid.js';
import { createBooleanEditor } from './boolean-editor.js';

interface Row {
  id: string;
  on: unknown;
  n: string;
}
const make = (values: unknown[]) =>
  createGrid<Row>({
    batching: 'sync',
    getRowId: (r) => r.id,
    rows: values.map((on, i) => ({ id: String(i), on, n: 'x' })),
    columns: [
      { id: 'on', field: 'on', header: 'On' },
      { id: 'n', field: 'n' },
    ],
  });
const value = (g: ReturnType<typeof make>, id = '0') =>
  g.getCellValue(g.getRowNode(id)!.data, 'on');

describe('boolean editor', () => {
  it('toggles with Space and fires onCellValueChanged', () => {
    const g = make([false]);
    const changed = vi.fn();
    const announce = vi.fn();
    const e = createBooleanEditor(g, {
      columns: [{ id: 'on' }],
      onCellValueChanged: changed,
      onAnnounce: announce,
    });
    const preventDefault = vi.fn();
    expect(e.handleKey({ key: ' ', preventDefault }, '0', 'on')).toBe(true);
    expect(preventDefault).toHaveBeenCalled();
    expect(value(g)).toBe(true);
    expect(changed).toHaveBeenCalledWith({
      rowId: '0',
      columnId: 'on',
      oldValue: false,
      newValue: true,
    });
    expect(announce).toHaveBeenCalledWith('On: checked');
    expect(e.handleKey({ key: 'a' }, '0', 'on')).toBe(false);
    e.toggle('0', 'on');
    expect(value(g)).toBe(false);
  });

  it('cycles tri-state true, false, null, true', () => {
    const g = make([true]);
    const e = createBooleanEditor(g, {
      columns: [{ id: 'on', triState: true }],
    });
    const seen: unknown[] = [];
    for (let i = 0; i < 4; i++) {
      e.toggle('0', 'on');
      seen.push(value(g));
    }
    expect(seen).toEqual([false, null, true, false]);
    e.toggle('0', 'on');
    expect(e.getState('0', 'on')).toBe('indeterminate');
    expect(e.getAria('0', 'on')['aria-checked']).toBe('mixed');
  });

  it('writes custom true and false values', () => {
    const g = make(['N']);
    const e = createBooleanEditor(g, {
      columns: [{ id: 'on', trueValue: 'Y', falseValue: 'N' }],
    });
    expect(e.getState('0', 'on')).toBe('false');
    e.toggle('0', 'on');
    expect(value(g)).toBe('Y');
    e.toggle('0', 'on');
    expect(value(g)).toBe('N');
  });

  it('treats unexpected values as unchecked, or indeterminate with triState', () => {
    const g = make(['maybe', 'maybe']);
    const plain = createBooleanEditor(g, { columns: [{ id: 'on' }] });
    expect(plain.getState('0', 'on')).toBe('false');
    plain.toggle('0', 'on');
    expect(value(g)).toBe(true);
    const tri = createBooleanEditor(g, {
      columns: [{ id: 'on', triState: true }],
    });
    expect(tri.getState('1', 'on')).toBe('indeterminate');
    tri.toggle('1', 'on');
    expect(value(g, '1')).toBe(true);
  });

  it('keeps read-only cells unchanged and marks aria-readonly', () => {
    const g = make([true]);
    const changed = vi.fn();
    const e = createBooleanEditor(g, {
      columns: [{ id: 'on', editable: false }],
      onCellValueChanged: changed,
    });
    expect(e.toggle('0', 'on')).toBe(false);
    expect(e.handleKey({ key: ' ' }, '0', 'on')).toBe(false);
    expect(value(g)).toBe(true);
    expect(changed).not.toHaveBeenCalled();
    expect(e.getAria('0', 'on')).toEqual({
      role: 'checkbox',
      'aria-checked': 'true',
      'aria-readonly': 'true',
    });
  });

  it('uses the switch role and never reports mixed', () => {
    const g = make([null]);
    const e = createBooleanEditor(g, {
      columns: [{ id: 'on', editor: 'switch' }],
    });
    expect(e.getAria('0', 'on')).toEqual({
      role: 'switch',
      'aria-checked': 'false',
    });
  });

  it('toggles on click only with singleClickToggle and ignores double clicks', () => {
    const g = make([false]);
    const e = createBooleanEditor(g, { columns: [{ id: 'on' }] });
    expect(e.click('0', 'on')).toBe(false);
    e.setSingleClickToggle(true);
    expect(e.click('0', 'on', { detail: 1 })).toBe(true);
    expect(e.click('0', 'on', { detail: 2 })).toBe(false);
    expect(value(g)).toBe(true);
  });

  it('bulk toggle is opt-in', () => {
    const make2 = (bulk: boolean) => {
      const g = make([false, false, false]);
      const e = createBooleanEditor(g, {
        columns: [{ id: 'on' }],
        bulkToggle: bulk,
        getSelectedRowIds: () => ['0', '1'],
      });
      e.toggle('0', 'on');
      return [value(g, '0'), value(g, '1'), value(g, '2')];
    };
    expect(make2(false)).toEqual([true, false, false]);
    expect(make2(true)).toEqual([true, true, false]);
  });

  it('validates configuration and lookups', () => {
    const g = make([true]);
    expect(() => createBooleanEditor(g, { columns: [{ id: 'zz' }] })).toThrow(
      GridConfigError,
    );
    expect(() =>
      createBooleanEditor(g, {
        columns: [{ id: 'on', trueValue: 1, falseValue: 1 }],
      }),
    ).toThrow(GridConfigError);
    expect(() =>
      createBooleanEditor(g, {
        columns: [{ id: 'on', editor: 'switch', triState: true }],
      }),
    ).toThrow(GridConfigError);
    const e = createBooleanEditor(g, { columns: [{ id: 'on' }] });
    expect(() => e.toggle('9', 'on')).toThrow(GridConfigError);
    expect(() => e.toggle('0', 'n')).toThrow(GridConfigError);
  });
});
