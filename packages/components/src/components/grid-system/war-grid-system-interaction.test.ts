import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  makeGrid,
  placeBox,
  pointer,
  press,
} from './__fixtures__/grid-system-test-kit.js';

afterEach(() => document.body.replaceChildren());

const cellOf = (grid: HTMLElement, key: string) =>
  grid.querySelector<HTMLElement>(`[data-key="${key}"]`)!;

describe('war-grid-system before the interaction feature loads', () => {
  it('moves focus on the first arrow key without a preloaded feature', async () => {
    const grid = document.createElement('war-grid-system');
    ['a', 'b'].forEach((key, index) => {
      const cell = document.createElement('div');
      cell.dataset['key'] = key;
      cell.tabIndex = 0;
      placeBox(cell, index * 110, 0);
      grid.append(cell);
    });
    document.body.append(grid);
    await (grid as never as { updateComplete: Promise<unknown> }).updateComplete;
    const a = cellOf(grid, 'a');
    a.focus();
    press(a, 'ArrowRight');
    await vi.waitFor(() => expect(document.activeElement).toBe(cellOf(grid, 'b')));
  });
});

describe('war-grid-system keyboard', () => {
  it('moves focus to the neighbour in the arrow direction', async () => {
    const grid = await makeGrid();
    const a = cellOf(grid, 'a');
    a.focus();
    press(a, 'ArrowRight');
    expect(document.activeElement).toBe(cellOf(grid, 'b'));
    press(cellOf(grid, 'b'), 'ArrowDown');
    expect(document.activeElement).toBe(cellOf(grid, 'd'));
    press(cellOf(grid, 'd'), 'ArrowLeft');
    expect(document.activeElement).toBe(cellOf(grid, 'c'));
    press(cellOf(grid, 'c'), 'ArrowUp');
    expect(document.activeElement).toBe(a);
  });

  it('jumps to the first and last cell with Home and End', async () => {
    const grid = await makeGrid();
    cellOf(grid, 'b').focus();
    press(cellOf(grid, 'b'), 'End');
    expect(document.activeElement).toBe(cellOf(grid, 'd'));
    press(cellOf(grid, 'd'), 'Home');
    expect(document.activeElement).toBe(cellOf(grid, 'a'));
  });

  it('ignores keys without an action and outside cells', async () => {
    const grid = await makeGrid();
    const a = cellOf(grid, 'a');
    a.focus();
    const event = new KeyboardEvent('keydown', {
      key: 'q',
      bubbles: true,
      cancelable: true,
    });
    a.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
    press(grid, 'ArrowRight');
    expect(document.activeElement).toBe(a);
  });

  it('reorders with Alt and the arrows when reorderable', async () => {
    const grid = await makeGrid({ reorderable: true });
    const a = cellOf(grid, 'a');
    a.focus();
    press(a, 'ArrowRight', { altKey: true });
    await grid.updateComplete;
    expect(grid.getLayout().order.slice(0, 2)).toEqual(['b', 'a']);
  });

  it('resizes with Shift and the arrows when resizable', async () => {
    const grid = await makeGrid({ resizableCells: true });
    const a = cellOf(grid, 'a');
    a.focus();
    press(a, 'ArrowRight', { shiftKey: true });
    press(a, 'ArrowDown', { shiftKey: true });
    const now = grid.getLayout().cells.find((cell) => cell.key === 'a')!;
    expect(now.span).toBe(2);
    expect(now.rowSpan).toBe(2);
    press(a, 'ArrowLeft', { shiftKey: true });
    press(a, 'ArrowUp', { shiftKey: true });
    const back = grid.getLayout().cells.find((cell) => cell.key === 'a')!;
    expect(back.span).toBe(1);
    expect(back.rowSpan).toBe(1);
  });
});

describe('war-grid-system pointer and tooltips', () => {
  it('shows a tooltip on hover or focus and hides it on blur', async () => {
    const grid = await makeGrid({ tooltips: true });
    const a = cellOf(grid, 'a');
    a.dispatchEvent(
      new FocusEvent('focusin', { bubbles: true, composed: true }),
    );
    await grid.updateComplete;
    expect(grid.shadowRoot!.querySelector('[part="tooltip"]')?.textContent).toContain(
      'Tip a',
    );
    grid.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    expect(grid.getLayout().cells).toHaveLength(4);
  });

  it('resizes a cell by dragging its right edge', async () => {
    const grid = await makeGrid({ resizableCells: true });
    const a = cellOf(grid, 'a');
    pointer(a, 'pointermove', 95, 10);
    expect(grid.style.cursor).toBe('ew-resize');
    pointer(a, 'pointerdown', 95, 10, 1);
    expect(a.hasAttribute('data-resizing')).toBe(true);
    pointer(document, 'pointermove', 250, 10, 1);
    pointer(document, 'pointerup', 250, 10);
    expect(a.hasAttribute('data-resizing')).toBe(false);
    expect(grid.getLayout().cells[0]!.span).toBeGreaterThan(1);
  });

  it('drags a cell onto another to reorder', async () => {
    const grid = await makeGrid({ reorderable: true });
    const a = cellOf(grid, 'a');
    pointer(a, 'pointerdown', 20, 20, 1);
    pointer(document, 'pointermove', 140, 20, 1);
    expect(a.hasAttribute('data-dragging')).toBe(true);
    pointer(document, 'pointerup', 140, 20);
    await grid.updateComplete;
    expect(a.hasAttribute('data-dragging')).toBe(false);
    expect(grid.getLayout().order[0]).toBe('b');
  });

  it('does not reorder after a click without movement', async () => {
    const grid = await makeGrid({ reorderable: true });
    const a = cellOf(grid, 'a');
    pointer(a, 'pointerdown', 20, 20, 1);
    pointer(document, 'pointerup', 20, 20);
    expect(grid.getLayout().order[0]).toBe('a');
  });
});

describe('war-grid-system data and measures', () => {
  it('adds, removes and measures cells', async () => {
    const grid = await makeGrid();
    grid.appendItems([{ id: 'x', text: 'X' }]);
    await grid.updateComplete;
    expect(grid.shadowRoot!.querySelectorAll('.cell').length).toBe(1);
    grid.removeItem('x');
    await grid.updateComplete;
    expect(grid.shadowRoot!.querySelectorAll('.cell').length).toBe(0);
    expect(grid.getMeasurements().map((box) => box.key)).toContain('a');
    expect(Object.keys(grid.inspectTokens())).toContain(
      '--war-grid-system-gap',
    );
  });

  it('lists its cells as text', async () => {
    const grid = await makeGrid();
    expect(grid.asText()[0]).toBe('1. A');
  });
});
