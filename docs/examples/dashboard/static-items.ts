/**
 * Live example for DASH-A01-F19: static banner and ad slot among movable items.
 * Controls: static toggle, move buttons, compactType selector.
 */
import type { CollisionConfig } from '../../../packages/core/src/dashboard/collision-modes.js';
import {
  isUserMovable,
  moveWithStatics,
  normalizeStaticItems,
  type PinnableItem,
} from '../../../packages/core/src/dashboard/static-items.js';

export function mount(root: HTMLElement): void {
  const cfg: CollisionConfig = { columns: 6, compact: 'vertical', collisionMode: 'push' };
  let items = normalizeStaticItems(
    [
      { id: 'banner', label: 'Banner', x: 0, y: 0, w: 6, h: 1, static: true },
      { id: 'w1', label: 'Widget 1', x: 0, y: 1, w: 2, h: 2 },
      { id: 'w2', label: 'Widget 2', x: 2, y: 1, w: 2, h: 1 },
      { id: 'ad', label: 'Ad slot', x: 4, y: 2, w: 2, h: 2, static: true },
      { id: 'w3', label: 'Widget 3', x: 0, y: 3, w: 2, h: 1 },
    ],
    cfg,
  ).items;
  let selected = 'w1';

  const board = document.createElement('div');
  board.style.cssText =
    'display:grid;grid-template-columns:repeat(6,1fr);grid-auto-rows:36px;gap:4px';
  const controls = document.createElement('div');
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  root.append(controls, board, status);

  const button = (text: string, onClick: () => void) => {
    const el = document.createElement('button');
    el.textContent = text;
    el.addEventListener('click', onClick);
    controls.append(el);
    return el;
  };
  const move = (dx: number, dy: number) => {
    const t = items.find((o) => o.id === selected);
    if (!t) return;
    const r = moveWithStatics(items, cfg, selected, t.x + dx, t.y + dy);
    if (r.rejected) status.textContent = `${t.label ?? t.id} is a pinned widget; move disabled.`;
    else {
      items = r.items;
      status.textContent = r.relocatedTo
        ? `Jumped past a static item to (${r.relocatedTo.x}, ${r.relocatedTo.y}).`
        : '';
    }
    render();
  };
  const moves = [
    button('Left', () => move(-1, 0)),
    button('Right', () => move(1, 0)),
    button('Up', () => move(0, -1)),
    button('Down', () => move(0, 1)),
  ];
  button('Toggle static', () => {
    items = items.map((o): PinnableItem =>
      o.id === selected ? { ...o, static: o.static !== true } : o,
    );
    render();
  });
  const compact = document.createElement('select');
  for (const value of ['vertical', 'none']) compact.add(new Option(value, value));
  compact.setAttribute('aria-label', 'compactType');
  compact.addEventListener('change', () => {
    cfg.compact = compact.value === 'none' ? 'none' : 'vertical';
  });
  controls.append(compact);

  function render(): void {
    board.replaceChildren();
    const current = items.find((o) => o.id === selected);
    for (const m of moves) m.disabled = !current || !isUserMovable(current);
    for (const item of items) {
      const el = document.createElement('button');
      el.textContent = (item.label ?? item.id) + (item.static ? ' (static)' : '');
      el.style.gridColumn = `${item.x + 1} / span ${item.w}`;
      el.style.gridRow = `${item.y + 1} / span ${item.h}`;
      el.setAttribute('aria-pressed', String(item.id === selected));
      if (item.static) el.setAttribute('aria-roledescription', 'pinned widget');
      el.addEventListener('click', () => {
        selected = item.id;
        render();
      });
      board.append(el);
    }
  }
  render();
}