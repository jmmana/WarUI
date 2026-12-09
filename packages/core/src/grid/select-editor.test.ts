import { describe, expect, it, vi } from 'vitest';
import { createGrid } from './create-grid.js';
import { createSelectEditor } from './select-editor.js';

interface Emp {
  id: string;
  deptId: number;
  title: string;
}
const depts = [
  { id: 1, name: 'Engineering' },
  { id: 2, name: 'Sales' },
  { id: 3, name: 'Sales' },
];
const titles: Record<number, string[]> = {
  1: ['Developer', 'Architect'],
  2: ['Account Executive'],
  3: [],
};

function setup(kind: 'select' | 'combo' = 'combo', allowFreeText?: boolean) {
  const grid = createGrid<Emp>({
    batching: 'sync',
    getRowId: (r) => r.id,
    rows: [
      { id: 'a', deptId: 1, title: 'Developer' },
      { id: 'b', deptId: 2, title: 'Account Executive' },
    ],
    columns: [
      { id: 'deptId', field: 'deptId', header: 'Department' },
      { id: 'title', field: 'title', header: 'Title' },
    ],
  });
  const changed = vi.fn();
  const invalidated = vi.fn();
  const announce = vi.fn();
  const editor = createSelectEditor(grid, {
    onCellValueChanged: changed,
    onInvalidated: invalidated,
    onAnnounce: announce,
    columns: [
      {
        id: 'deptId',
        editor: 'select',
        editorParams: { options: depts, valueField: 'id', labelField: 'name' },
      },
      {
        id: 'title',
        editor: kind,
        editorParams: {
          optionsFn: (row) => titles[row.deptId] ?? [],
          ...(allowFreeText !== undefined && { allowFreeText }),
        },
      },
    ],
  });
  return { grid, editor, changed, invalidated, announce };
}

describe('select editor', () => {
  it('stores the value field and displays the label field', () => {
    const { grid, editor, changed } = setup();
    expect(editor.getDisplay('a', 'deptId').text).toBe('Engineering');
    editor.open('a', 'deptId');
    expect(editor.select(2)).toMatchObject({ ok: true, value: 2 });
    expect(grid.getRowNode('a')?.data.deptId).toBe(2);
    expect(editor.getDisplay('a', 'deptId').text).toBe('Sales');
    expect(changed).toHaveBeenCalledWith(
      expect.objectContaining({ oldValue: 1, newValue: 2, freeText: false }),
    );
  });

  it('highlights the current value on open and moves with arrows then commits with Enter', () => {
    const { grid, editor } = setup();
    editor.handleKey({ key: 'ArrowDown' }, 'a', 'deptId');
    expect(editor.getState().open).toBe(true);
    expect(editor.getState().activeIndex).toBe(0);
    editor.handleKey({ key: 'ArrowDown' }, 'a', 'deptId');
    expect(editor.getState().activeIndex).toBe(1);
    editor.handleKey({ key: 'ArrowDown' }, 'a', 'deptId');
    editor.handleKey({ key: 'ArrowDown' }, 'a', 'deptId');
    expect(editor.getState().activeIndex).toBe(2);
    editor.handleKey({ key: 'ArrowUp' }, 'a', 'deptId');
    editor.handleKey({ key: 'Enter' }, 'a', 'deptId');
    expect(editor.getState().open).toBe(false);
    expect(grid.getRowNode('a')?.data.deptId).toBe(2);
  });

  it('Escape cancels without changing the value', () => {
    const { grid, editor } = setup();
    editor.open('a', 'deptId');
    editor.move(1);
    editor.handleKey({ key: 'Escape' }, 'a', 'deptId');
    expect(grid.getRowNode('a')?.data.deptId).toBe(1);
  });

  it('strict mode rejects text that matches no option', () => {
    const { grid, editor, announce } = setup('select');
    editor.open('a', 'title');
    editor.setQuery('Wizard');
    const result = editor.commit();
    expect(result).toMatchObject({ ok: false, code: 'no-match' });
    expect(grid.getRowNode('a')?.data.title).toBe('Developer');
    expect(editor.getState().open).toBe(true);
    expect(announce).toHaveBeenCalledWith('Title: no matching option');
  });

  it('combo mode commits unmatched text as typed', () => {
    const { grid, editor, changed } = setup('combo');
    editor.open('a', 'title');
    editor.setQuery('Wizard');
    expect(editor.commit()).toMatchObject({ ok: true, freeText: true });
    expect(grid.getRowNode('a')?.data.title).toBe('Wizard');
    expect(changed).toHaveBeenCalledWith(
      expect.objectContaining({ freeText: true }),
    );
  });

  it('combo with allowFreeText false behaves strictly', () => {
    const { editor } = setup('combo', false);
    editor.open('a', 'title');
    editor.setQuery('Wizard');
    expect(editor.commit()).toMatchObject({ ok: false });
  });

  it('filters while typing and an exact label match commits the option', () => {
    const { grid, editor } = setup();
    editor.open('a', 'title');
    editor.setQuery('arch');
    expect(editor.getState().options.map((o) => o.label)).toEqual([
      'Architect',
    ]);
    editor.setQuery('architect');
    expect(editor.commit()).toMatchObject({ ok: true, freeText: false });
    expect(grid.getRowNode('a')?.data.title).toBe('Architect');
  });

  it('optionsFn is evaluated per row', () => {
    const { editor } = setup();
    expect(editor.getOptions('a', 'title').map((o) => o.label)).toEqual([
      'Developer',
      'Architect',
    ]);
    expect(editor.getOptions('b', 'title').map((o) => o.label)).toEqual([
      'Account Executive',
    ]);
  });

  it('flags a stored value that is not in the options and shows it raw', () => {
    const { grid, editor } = setup();
    grid.setRows([{ id: 'a', deptId: 99, title: 'Developer' }]);
    expect(editor.getDisplay('a', 'deptId')).toEqual({
      text: '99',
      flagged: true,
    });
    // Title options depend on the department, so it is flagged as well.
    expect(editor.getInvalidColumns('a')).toEqual(['deptId', 'title']);
  });

  it('reports dependent cells invalidated by a change', () => {
    const { editor, invalidated } = setup();
    editor.open('a', 'deptId');
    editor.select(2);
    expect(invalidated).toHaveBeenCalledWith({
      rowId: 'a',
      columnIds: ['title'],
    });
    expect(editor.isValueValid('a', 'title')).toBe(false);
  });

  it('keeps duplicate labels as separate options by value', () => {
    const { editor } = setup();
    const labels = editor
      .getOptions('a', 'deptId')
      .filter((o) => o.label === 'Sales');
    expect(labels.map((o) => o.value)).toEqual([2, 3]);
  });

  it('exposes the combobox pattern and a window of options', () => {
    const { editor } = setup();
    const closed = editor.getAria('a', 'deptId');
    expect(closed.role).toBe('combobox');
    expect(closed['aria-expanded']).toBe('false');
    editor.open('a', 'deptId');
    const open = editor.getAria('a', 'deptId');
    expect(open['aria-expanded']).toBe('true');
    expect(open['aria-controls']).toBe(editor.getState().listboxId);
    expect(open['aria-activedescendant']).toBe(editor.getOptionAria(0).id);
    expect(editor.getWindow(1, 1).map((o) => o.value)).toEqual([2]);
  });

  it('handles large lists and rejects bad configuration', () => {
    const grid = createGrid<Emp>({
      rows: [{ id: 'a', deptId: 1, title: 'x' }],
      columns: [{ id: 'title', field: 'title' }],
    });
    const many = Array.from({ length: 2000 }, (_, i) => `T${i}`);
    const editor = createSelectEditor(grid, {
      columns: [
        { id: 'title', editor: 'select', editorParams: { options: many } },
      ],
    });
    editor.open('0', 'title');
    editor.setQuery('T19');
    expect(editor.getWindow(0, 5)).toHaveLength(5);
    expect(() =>
      createSelectEditor(grid, {
        columns: [
          { id: 'nope', editor: 'select', editorParams: { options: [] } },
        ],
      }),
    ).toThrow();
  });
});
