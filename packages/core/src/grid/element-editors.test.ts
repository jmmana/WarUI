// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from 'vitest';
import { defineWarGrid, type WarGridElement } from './element.js';

interface Task extends Record<string, unknown> {
  id: number;
  title: string;
  state: string;
  done: boolean;
  hours: number;
}

const mount = () => {
  defineWarGrid();
  const grid = document.createElement('war-grid') as WarGridElement<Task>;
  grid.columns = [
    { id: 'title', field: 'title', editable: true, editor: 'textarea' },
    {
      id: 'state',
      field: 'state',
      group: 'Progress',
      editable: true,
      editor: 'select',
      editorOptions: ['open', 'closed'],
    },
    {
      id: 'done',
      field: 'done',
      group: 'Progress',
      editable: true,
      editor: 'checkbox',
    },
    { id: 'hours', field: 'hours', editable: true, editor: 'number' },
  ];
  grid.rowData = [{ id: 1, title: 'a', state: 'open', done: false, hours: 2 }];
  document.body.append(grid);
  return grid;
};
const edit = (grid: WarGridElement<Task>, col: number) => {
  grid
    .querySelector(`[role=gridcell][data-col="${col}"]`)!
    .dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
  return grid.querySelector<HTMLInputElement>('.wg-editor')!;
};
const enter = (input: HTMLElement) =>
  input.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
  );

afterEach(() => document.body.replaceChildren());

describe('typed editors and column groups on <war-grid>', () => {
  it('edits with the control of each column and keeps value types', () => {
    const grid = mount();
    let input = edit(grid, 0);
    expect(input.tagName).toBe('TEXTAREA');
    enter(input);
    input = edit(grid, 1);
    expect(input.tagName).toBe('SELECT');
    input.value = 'closed';
    input.dispatchEvent(new Event('input'));
    enter(input);
    input = edit(grid, 2);
    expect(input.type).toBe('checkbox');
    input.checked = true;
    input.dispatchEvent(new Event('input'));
    enter(input);
    input = edit(grid, 3);
    expect(input.type).toBe('number');
    input.value = '5';
    input.dispatchEvent(new Event('input'));
    enter(input);
    expect(grid.api!.getVisibleRows()[0]).toMatchObject({
      state: 'closed',
      done: true,
      hours: 5,
    });
  });

  it('shows one band over adjacent columns of a group', () => {
    const grid = mount();
    const bands = grid.querySelectorAll('.wg-hgroup');
    expect(bands).toHaveLength(1);
    expect(bands[0]!.textContent).toBe('Progress');
    expect(grid.querySelectorAll('[aria-description="Progress"]')).toHaveLength(
      2,
    );
  });
});
