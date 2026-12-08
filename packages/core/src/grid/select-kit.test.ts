import { describe, expect, it, vi } from 'vitest';
import {
  attachCellInteraction,
  attachGridKeyboard,
  createCellSelectionModel,
  createHierarchySelection,
  createKitSelection,
  moveCell,
  restoreFocusPosition,
} from './select-kit.js';

const bounds = { rowCount: 30, colCount: 3, pageSize: 10 };
const key = (target: Element, name: string, extra = {}) =>
  target.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: name,
      bubbles: true,
      cancelable: true,
      ...extra,
    }),
  );

describe('select kit', () => {
  it('skips disabled rows, vetoes, announces and reconciles', () => {
    const said: string[] = [];
    const selection = createKitSelection({
      isRowSelectable: (id) => id !== 'x',
      onSelectionChanging: (c) => (c.next.includes('no') ? false : undefined),
      announce: (m) => said.push(m),
    });
    selection.toggleScope(['a', 'b', 'x']);
    expect(selection.getScopeState(['a', 'b', 'x'])).toBe('all');
    expect(selection.set(['no'])).toBe(false);
    selection.reconcile(['a'], 'preserve');
    expect(selection.getSelectedIds()).toEqual(['a', 'b']);
    selection.reconcile(['a'], 'drop-hidden');
    expect(selection.getSelectedIds()).toEqual(['a']);
    selection.toggle('c');
    selection.extendTo('a', ['a', 'b', 'c']);
    expect(selection.getSelectedIds()).toEqual(['a', 'b', 'c']);
    expect(said).toContain('Selection change refused');
  });

  it('cascades through a hierarchy', () => {
    const tree = createHierarchySelection([
      { id: 'p', parentId: null },
      { id: 'a', parentId: 'p' },
      { id: 'b', parentId: 'p' },
    ]);
    tree.toggle('a');
    expect(tree.getState('p')).toBe('some');
    tree.toggle('p');
    expect(tree.getSelectedLeafIds()).toEqual(['a', 'b']);
  });

  it('computes moves, ranges and focus restoration', () => {
    expect(moveCell({ row: 0, col: 0 }, 'pageDown', bounds)?.row).toBe(10);
    expect(
      moveCell({ row: 0, col: 0 }, 'left', { ...bounds, rtl: true })?.col,
    ).toBe(1);
    expect(moveCell({ row: 29, col: 2 }, 'next', bounds)).toBeUndefined();
    const cells = createCellSelectionModel();
    cells.start({ row: 0, col: 0 });
    cells.extend({ row: 1, col: 1 });
    cells.start({ row: 5, col: 0 }, true);
    expect(cells.getCellCount()).toBe(5);
    expect(
      restoreFocusPosition({ rowId: 'z', rowIndex: 9, col: 1 }, ['a', 'b']),
    ).toEqual({ row: 1, col: 1 });
  });

  it('drives a rendered grid by keyboard, with custom bindings', () => {
    const grid = document.createElement('div');
    grid.innerHTML =
      '<div data-row="0"><div role="gridcell" tabindex="0"><button>x</button></div><div role="gridcell" tabindex="-1"></div></div>';
    document.body.append(grid);
    const onMove = vi.fn();
    const mode = vi.fn();
    attachCellInteraction(grid, mode);
    attachGridKeyboard(grid, {
      getBounds: () => ({ rowCount: 1, colCount: 2 }),
      keyBindings: { l: 'right' },
      onMove,
    });
    const first = grid.querySelector('[role=gridcell]')!;
    key(first, 'l');
    expect(onMove).toHaveBeenCalled();
    key(first, 'Enter');
    key(grid.querySelector('button')!, 'Escape');
    expect(mode.mock.calls.flat()).toEqual(['interaction', 'navigation']);
    grid.remove();
  });
});
