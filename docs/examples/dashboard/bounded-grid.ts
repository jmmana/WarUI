/**
 * Live example for DASH-A01-F21: maxRows 6 with a nearly full grid.
 * Controls: maxRows slider, rowOverflow selector, add item button.
 */
import type { LayoutItem } from '../../../packages/core/src/dashboard/collision-modes.js';
import {
  addBounded,
  capacity,
  describeRejection,
  normalizeMaxRows,
  usedRows,
  viewportSize,
  type BoundsConfig,
  type RowOverflow,
} from '../../../packages/core/src/dashboard/bounds.js';

export function mount(root: HTMLElement): void {
  const metrics = { rowHeight: 32, gap: 4 };
  const cfg: BoundsConfig = { columns: 4, maxRows: 6, rowOverflow: 'reject' };
  let items: LayoutItem[] = [
    { id: 'a', x: 0, y: 0, w: 4, h: 2 },
    { id: 'b', x: 0, y: 2, w: 2, h: 2 },
    { id: 'c', x: 2, y: 2, w: 2, h: 1 },
    { id: 'd', x: 0, y: 4, w: 4, h: 1 },
  ];
  let counter = 0;

  const controls = document.createElement('div');
  const slider = document.createElement('input');
  slider.type = 'range';
  slider.min = '2';
  slider.max = '10';
  slider.value = '6';
  slider.setAttribute('aria-label', 'maxRows');
  const overflow = document.createElement('select');
  overflow.setAttribute('aria-label', 'rowOverflow');
  for (const value of ['reject', 'scroll']) overflow.add(new Option(value, value));
  const add = document.createElement('button');
  add.textContent = 'Add item';
  const indicator = document.createElement('output');
  controls.append(slider, overflow, add, indicator);
  const board = document.createElement('div');
  board.tabIndex = 0;
  board.setAttribute('role', 'group');
  board.setAttribute('aria-label', 'Dashboard grid');
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  root.append(controls, board, status);

  slider.addEventListener('input', () => {
    cfg.maxRows = Number(slider.value);
    items = normalizeMaxRows(items, cfg, (m) => (status.textContent = m)).items;
    render();
  });
  overflow.addEventListener('change', () => {
    cfg.rowOverflow = (overflow.value === 'scroll' ? 'scroll' : 'reject') as RowOverflow;
    render();
  });
  add.addEventListener('click', () => {
    counter += 1;
    const result = addBounded(items, cfg, {
      id: `n${counter}`,
      x: 0,
      y: usedRows(items),
      w: 2,
      h: 1,
    });
    if (result.rejected?.reason === 'maxRows') {
      // This is the `changeRejected` event payload.
      status.textContent = describeRejection(result.rejected);
    } else {
      items = result.items;
      status.textContent = '';
    }
    render();
  });

  function render(): void {
    const cap = capacity(items, cfg);
    indicator.textContent = `Rows used: ${cap.usedRows}/${cap.maxRows}${cap.full ? ' (full)' : ''}`;
    const size = viewportSize(items, cfg, metrics);
    board.style.cssText =
      `display:grid;grid-template-columns:repeat(${cfg.columns},1fr);` +
      `grid-auto-rows:${metrics.rowHeight}px;gap:${metrics.gap}px;` +
      `height:${size.height}px;overflow:auto`;
    board.replaceChildren();
    for (const item of items) {
      const el = document.createElement('div');
      el.textContent = item.id;
      el.style.cssText = `border:1px solid;grid-column:${item.x + 1} / span ${item.w};grid-row:${item.y + 1} / span ${item.h}`;
      board.append(el);
    }
  }
  render();
}