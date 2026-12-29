/** Roving focus, names, the content of panels and focus through changes. */
import { devWarn } from '../../base/dev-warn.js';
import type { KeyboardContext } from './dashboard-keyboard-context.js';
import {
  getReadingOrder,
  getSuccessor,
} from './dashboard-keyboard-geometry.js';
import { formatKeyShortcuts } from './dashboard-keyboard-shortcuts.js';
import type { DashboardShortcutAction } from './dashboard-keyboard-types.js';
import type { DashboardItem } from './dashboard-layout-types.js';

const VIEW_KEYS: DashboardShortcutAction[] = [
  'left',
  'right',
  'up',
  'down',
  'firstInRow',
  'lastInRow',
  'first',
  'last',
  'toggleEdit',
  'enterContent',
  'maximize',
  'openMenu',
];
const EDIT_KEYS: DashboardShortcutAction[] = [
  'grab',
  'cancel',
  'remove',
  'resizeLeft',
  'resizeRight',
  'resizeUp',
  'resizeDown',
];

export interface FocusMemory {
  items: DashboardItem[];
  /** The `aria-description` the element wrote, and what was written over it. */
  own: WeakMap<Element, string>;
  written: WeakMap<Element, string>;
  isWarned: boolean;
}

/** An empty memory for one dashboard. */
export const createFocusMemory = (): FocusMemory => ({
  items: [],
  own: new WeakMap(),
  written: new WeakMap(),
  isWarned: false,
});

/** The panel that is in the Tab order. */
export function getStopId(ctx: KeyboardContext, memory: FocusMemory): string {
  const { focusId } = ctx.host;
  if (focusId && ctx.getPanel(focusId)) return focusId;
  const asked = ctx.options.initialFocusPanelId;
  if (asked && ctx.getPanel(asked)) return asked;
  if (asked && !memory.isWarned && ctx.items.length) {
    memory.isWarned = true;
    devWarn(
      'dashboard-layout',
      `initialFocusPanelId "${asked}" is not a panel`,
    );
  }
  return getReadingOrder(ctx.items)[0]?.id ?? '';
}

/** Focuses a panel, scrolled into view with its ring. */
export function focusTileById(
  ctx: KeyboardContext,
  id: string,
  options: { preventScroll?: boolean } = {},
): boolean {
  const tile = ctx.getTile(id);
  if (!tile) return false;
  ctx.host.focusId = id;
  for (const other of ctx.host.tiles())
    other.tabIndex =
      other === tile || ctx.options.rovingFocus === false ? 0 : -1;
  tile.focus({ preventScroll: true });
  if (!options.preventScroll)
    tile.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  return true;
}

/** Writes the panel's description with what the keyboard adds to it. */
function setDescription(
  ctx: KeyboardContext,
  memory: FocusMemory,
  tile: HTMLElement,
): void {
  const now = tile.getAttribute('aria-description') ?? '';
  if (now !== memory.written.get(tile)) memory.own.set(tile, now);
  const id = tile.dataset['id'] ?? '';
  const { drag } = ctx.host;
  const extra =
    drag?.keyboard && drag.id === id
      ? ctx.getText('dashKbGrabbedHint', {
          drop: ctx.bindings.drop[0] ?? '',
          cancel: ctx.bindings.cancel[0] ?? '',
        })
      : ctx.getContent(tile).length
        ? ctx.getText('dashKbEnterHint')
        : '';
  const next = [memory.own.get(tile), extra].filter(Boolean).join('. ');
  memory.written.set(tile, next);
  if (next !== now) tile.setAttribute('aria-description', next);
}

/** Tab order, content and names of every panel. */
function syncTiles(ctx: KeyboardContext, memory: FocusMemory): void {
  const stop = getStopId(ctx, memory);
  const isRoving = ctx.options.rovingFocus !== false;
  const isNatural = ctx.options.contentFocusMode === 'natural-tab';
  const edge = ctx.host.view?.columns ?? 0;
  for (const tile of ctx.host.tiles()) {
    const id = tile.dataset['id'] ?? '';
    const panel = ctx.getPanel(id);
    tile.tabIndex = !isRoving || id === stop ? 0 : -1;
    tile.setAttribute('aria-haspopup', 'menu');
    tile.toggleAttribute(
      'data-edge',
      !!panel && (panel.x === 0 || panel.y === 0 || panel.x + panel.w >= edge),
    );
    const isOpen = isNatural || id === ctx.enteredId || id === ctx.maximizedId;
    for (const node of ctx.getContent(tile)) ctx.setTabbable(node, isOpen);
    setDescription(ctx, memory, tile);
  }
}

/** Role, keys and the empty stop of the container; the page's toggle button. */
function syncContainer(ctx: KeyboardContext): void {
  const grid = ctx.root.querySelector<HTMLElement>('.grid');
  if (!grid) return;
  const isEdit = ctx.element.editable;
  grid.setAttribute('role', isEdit ? 'application' : 'region');
  grid.setAttribute(
    'aria-roledescription',
    ctx.getText(isEdit ? 'dashKbEditable' : 'dashRole'),
  );
  const keys = isEdit ? [...VIEW_KEYS, ...EDIT_KEYS] : VIEW_KEYS;
  grid.setAttribute(
    'aria-keyshortcuts',
    formatKeyShortcuts(ctx.bindings, keys),
  );
  if (!ctx.items.length) grid.tabIndex = 0;
  else if (grid !== ctx.root.activeElement) grid.removeAttribute('tabindex');
  const button = ctx.options.toggleButton;
  button?.setAttribute('aria-pressed', String(isEdit));
  button?.toggleAttribute('disabled', ctx.options.canEdit === false);
}

/** Focuses the dashboard itself, for when no panel should take the focus. */
export function focusContainer(ctx: KeyboardContext): void {
  const grid = ctx.root.querySelector<HTMLElement>('.grid');
  if (!grid) return;
  if (!grid.hasAttribute('tabindex')) grid.tabIndex = -1;
  grid.focus();
}

/** After the focused panel left the layout: says so and moves to its successor. */
function syncLostFocus(ctx: KeyboardContext, memory: FocusMemory): void {
  const id = ctx.host.focusId;
  if (!id || ctx.getPanel(id) || ctx.element.getPanel(id)) return;
  const before = memory.items.find((p) => p.id === id);
  ctx.host.focusId = '';
  if (!before) return;
  ctx.emit('war-focus-lost', { id });
  if (!ctx.hasFocus || ctx.options.preserveFocus === false) return;
  const gone = new Set(
    memory.items.filter((p) => !ctx.getPanel(p.id)).map((p) => p.id),
  );
  const next = getSuccessor(
    memory.items,
    gone,
    before,
    ctx.options.focusOnRemove,
  );
  if (next) focusTileById(ctx, next.id);
  else focusContainer(ctx);
}

/** True when nothing on the page holds the focus. */
export function isFocusDropped(ctx: KeyboardContext): boolean {
  const { activeElement, body } = ctx.element.ownerDocument;
  return !ctx.root.activeElement && (!activeElement || activeElement === body);
}

/** Brings the drawn panels in line, after each draw of the element. */
export function syncDashboard(ctx: KeyboardContext, memory: FocusMemory): void {
  if (!ctx.bindings) return;
  syncLostFocus(ctx, memory);
  const ids = ctx.items.map((p) => p.id);
  const isDuplicated = new Set(ids).size !== ids.length;
  if (isDuplicated)
    devWarn(
      'dashboard-layout',
      'two panels share an id; focus is not restored',
    );
  syncTiles(ctx, memory);
  syncContainer(ctx);
  memory.items = ctx.items.map((p) => ({ ...p }));
  // A redraw that moved or rebuilt the node dropped the focus.
  const { focusId } = ctx.host;
  if (
    ctx.hasFocus &&
    focusId &&
    !isDuplicated &&
    ctx.options.preserveFocus !== false &&
    isFocusDropped(ctx)
  )
    ctx.getTile(focusId)?.focus({ preventScroll: true });
}

/** Clamps a ring width token below 2px, and says so once. */
export function applyRingClamp(element: HTMLElement): void {
  const view = element.ownerDocument.defaultView;
  const value = view
    ?.getComputedStyle(element)
    .getPropertyValue('--war-dash-focus-width')
    .trim();
  if (!value || !(parseFloat(value) < 2)) return;
  devWarn(
    'dashboard-layout',
    `--war-dash-focus-width ${value} is below 2px; 2px is used`,
  );
  element.style.setProperty('--war-dash-focus-width', '2px');
}

/** Gives back what `syncDashboard` changed. */
export function closeFocusRules(
  ctx: KeyboardContext,
  memory: FocusMemory,
): void {
  for (const tile of ctx.host.tiles()) {
    for (const node of ctx.getContent(tile)) ctx.setTabbable(node, true);
    tile.removeAttribute('aria-haspopup');
    tile.removeAttribute('data-edge');
    tile.setAttribute('aria-description', memory.own.get(tile) ?? '');
  }
  const grid = ctx.root.querySelector<HTMLElement>('.grid');
  grid?.setAttribute('role', 'region');
  grid?.removeAttribute('aria-keyshortcuts');
  grid?.removeAttribute('tabindex');
}
