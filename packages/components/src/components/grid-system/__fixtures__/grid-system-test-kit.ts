import '../war-grid-system.js';
import { loadClassFeature } from '../../../base/features.js';
import type { WarGridSystem } from '../war-grid-system.js';

/** Gives a cell a fixed box so neighbour search and drops work without layout. */
export function placeBox(
  cell: HTMLElement,
  left: number,
  top: number,
  width = 100,
  height = 50,
): void {
  cell.getBoundingClientRect = () =>
    ({
      left,
      top,
      width,
      height,
      right: left + width,
      bottom: top + height,
      x: left,
      y: top,
    }) as DOMRect;
}

/** Creates a connected grid with four cells laid out as a 2 by 2 square. */
export async function makeGrid(
  props: Partial<WarGridSystem> = {},
): Promise<WarGridSystem> {
  const grid = document.createElement('war-grid-system');
  Object.assign(grid, props);
  ['a', 'b', 'c', 'd'].forEach((key, index) => {
    const cell = document.createElement('div');
    cell.dataset['key'] = key;
    cell.dataset['tooltip'] = `Tip ${key}`;
    cell.tabIndex = 0;
    cell.textContent = key.toUpperCase();
    placeBox(cell, (index % 2) * 110, Math.floor(index / 2) * 60);
    grid.append(cell);
  });
  document.body.append(grid);
  await grid.updateComplete;
  await loadClassFeature(grid.constructor as never, 'interaction');
  await new Promise((resolve) => setTimeout(resolve, 5));
  return grid;
}

/** Dispatches a key press on a cell of the grid. */
export function press(
  target: HTMLElement,
  key: string,
  modifiers: KeyboardEventInit = {},
): void {
  target.dispatchEvent(
    new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      composed: true,
      cancelable: true,
      ...modifiers,
    }),
  );
}

/** Dispatches a pointer event with coordinates. */
export function pointer(
  target: EventTarget,
  type: string,
  x: number,
  y: number,
  buttons = 0,
): void {
  target.dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      composed: true,
      clientX: x,
      clientY: y,
      button: 0,
      buttons,
    }),
  );
}
