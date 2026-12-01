/**
 * Live example for DASH-A01-F20: twelve tiles without coordinates.
 * Controls: packing selector, shuffle sizes button, occupancy readout.
 * Reading order may differ from input order in dense mode.
 */
import {
  occupancy,
  packItems,
  type AutoPlaceItem,
  type PackingMode,
} from '../../../packages/core/src/dashboard/packing.js';

export function mount(root: HTMLElement): void {
  const columns = 6;
  let seed = 7;
  const next = (max: number) => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return (seed % max) + 1;
  };
  let tiles: AutoPlaceItem[] = [];
  const shuffle = () => {
    tiles = Array.from({ length: 12 }, (_, i) => ({
      id: `t${i + 1}`,
      w: next(4),
      h: next(2),
    }));
  };
  shuffle();
  let packing: PackingMode = 'dense';

  const controls = document.createElement('div');
  const select = document.createElement('select');
  select.setAttribute('aria-label', 'packing');
  for (const value of ['none', 'dense']) select.add(new Option(value, value));
  select.value = packing;
  select.addEventListener('change', () => {
    packing = select.value === 'none' ? 'none' : 'dense';
    render();
  });
  const shuffleButton = document.createElement('button');
  shuffleButton.textContent = 'Shuffle sizes';
  shuffleButton.addEventListener('click', () => {
    shuffle();
    render();
  });
  const readout = document.createElement('output');
  controls.append(select, shuffleButton, readout);
  const board = document.createElement('div');
  board.style.cssText = `display:grid;grid-template-columns:repeat(${columns},1fr);grid-auto-rows:32px;gap:4px`;
  const note = document.createElement('p');
  note.textContent =
    'Note: in dense mode the visual (y, x) reading order may differ from the logical input order.';
  root.append(controls, board, note);

  function render(): void {
    const placed = packItems(tiles, { columns, autoPlace: true, packing });
    const sequential = packItems(tiles, { columns, autoPlace: true, packing: 'none' });
    readout.textContent =
      `Occupancy: ${(occupancy(placed, columns) * 100).toFixed(0)}% ` +
      `(sequential: ${(occupancy(sequential, columns) * 100).toFixed(0)}%)`;
    board.replaceChildren();
    for (const item of placed) {
      const el = document.createElement('div');
      el.textContent = item.id;
      el.style.cssText = `border:1px solid;grid-column:${item.x + 1} / span ${item.w};grid-row:${item.y + 1} / span ${item.h}`;
      board.append(el);
    }
  }
  render();
}