/** What each shortcut and menu item does to a panel. */
import type { KeyboardContext } from './dashboard-keyboard-context.js';
import { focusTileById } from './dashboard-keyboard-focus.js';
import {
  getOrderedNeighbour,
  getReadingOrder,
  getRowEnd,
  getSpatialNeighbour,
  type DashboardArrow,
} from './dashboard-keyboard-geometry.js';
import {
  closeGrab,
  createGrab,
  getGrab,
  getLogicalStep,
} from './dashboard-keyboard-grab.js';
import {
  closeMaximized,
  openMaximized,
} from './dashboard-keyboard-maximize.js';
import {
  createMenu,
  type DashboardMenuEntry,
} from './dashboard-keyboard-menu.js';
import { openNumberForm, openSettings } from './dashboard-keyboard-modal.js';
import { handleRemoveKey } from './dashboard-keyboard-panels.js';
import type { DashboardItem } from './dashboard-layout-types.js';

/** The arrow keys over the panels: by place, by order, or down the one column. */
export function focusNeighbour(
  ctx: KeyboardContext,
  id: string,
  arrow: DashboardArrow,
): void {
  const from = ctx.getPanel(id);
  if (!from) return;
  const [dx] = getLogicalStep(ctx, arrow);
  const logical: DashboardArrow = dx === 0 ? arrow : dx < 0 ? 'left' : 'right';
  const isStacked = ctx.host.view.stacked;
  const find =
    isStacked || ctx.options.navigationStrategy === 'dom-order'
      ? getOrderedNeighbour
      : getSpatialNeighbour;
  if (isStacked && dx !== 0)
    return ctx.refuse('navigate', id, 'single-column', 'dashKbSingle');
  const next = find(ctx.items, from, logical, ctx.options.wrapNavigation);
  if (!next || next.id === id) return;
  focusTileById(ctx, next.id);
  ctx.emit('war-panel-navigate', { from: id, to: next.id, direction: arrow });
  if (isStacked) {
    const order = getReadingOrder(ctx.items);
    ctx.say('dashKbPosition', {
      pos: order.indexOf(next) + 1,
      count: order.length,
    });
  }
}

/** Home, End and the two ends of the dashboard. */
export function focusEnd(
  ctx: KeyboardContext,
  id: string,
  isLast: boolean,
  isRow: boolean,
): void {
  const from = ctx.getPanel(id);
  if (!from) return;
  const order = getReadingOrder(ctx.items);
  const next = isRow
    ? getRowEnd(ctx.items, from, isLast, ctx.options.rowDefinition)
    : order.at(isLast ? -1 : 0);
  if (next) focusTileById(ctx, next.id);
}

/** Moves the keyboard into a panel's content. */
export function openContent(ctx: KeyboardContext, id: string): void {
  const tile = ctx.getTile(id);
  const panel = ctx.getPanel(id);
  if (!tile || !panel) return;
  const content = ctx.getContent(tile);
  if (!content.length) {
    ctx.options.onPrimaryAction?.(panel);
    return;
  }
  ctx.enteredId = id;
  for (const node of content) ctx.setTabbable(node, true);
  content[0]?.focus();
  ctx.emit('war-panel-content-enter', { id });
}

/** Back from the content to the panel. */
export function closeContent(ctx: KeyboardContext): boolean {
  const id = ctx.enteredId;
  if (!id) return false;
  ctx.enteredId = '';
  focusTileById(ctx, id);
  ctx.host.requestUpdate();
  ctx.emit('war-panel-content-exit', { id });
  return true;
}

/** Switches edit mode, keeping the focused panel. */
export function setEditMode(
  ctx: KeyboardContext,
  isEdit: boolean,
  trigger: 'keyboard' | 'pointer' | 'api' = 'api',
): boolean {
  if (isEdit && ctx.options.canEdit === false) return false;
  if (isEdit === ctx.element.editable) return true;
  closeGrab(ctx, 'mode');
  const id = ctx.host.focusId;
  const hadPanel = !!ctx.root.activeElement?.closest('.tile');
  const mode = isEdit ? 'edit' : 'view';
  if (!ctx.element.setMode(mode)) return false;
  ctx.emit('war-keyboard-mode-change', { mode, trigger });
  if (hadPanel)
    void ctx.element.updateComplete.then(() => focusTileById(ctx, id));
  return true;
}

/** Moves a panel to a cell; false, and said, when it may not. */
export function updatePosition(
  ctx: KeyboardContext,
  id: string,
  x: number,
  y: number,
): boolean {
  const isDone = ctx.applyQuietly(() => ctx.element.moveItem(id, x, y));
  const panel = ctx.element.getPanel(id);
  if (isDone && panel) ctx.say('dashKbMoved', ctx.getValues(id, panel));
  else ctx.refuse('move', id, 'rejected', 'dashKbRejected');
  return isDone;
}

/** Resizes a panel; false, and said, when it may not. */
export function updateSize(
  ctx: KeyboardContext,
  id: string,
  w: number,
  h: number,
): boolean {
  const isDone = ctx.applyQuietly(() => ctx.element.resizeItem(id, w, h));
  const panel = ctx.element.getPanel(id);
  if (isDone && panel) ctx.say('dashKbDrop', ctx.getValues(id, panel));
  else ctx.refuse('resize', id, 'rejected', 'dashKbRejected');
  return isDone;
}

/** A built-in item of the panel menu. */
function getEntry(
  ctx: KeyboardContext,
  name: string,
  isDisabled: boolean,
  run: () => void,
): DashboardMenuEntry {
  return { id: name, label: ctx.getText(`dashKbMenu${name}`), isDisabled, run };
}

/** The two entries that ask for exact numbers: a place, and a size. */
function getFormEntries(
  ctx: KeyboardContext,
  id: string,
  isOff: boolean,
): DashboardMenuEntry[] {
  const panel = ctx.getPanel(id) as DashboardItem;
  const form = (
    name: string,
    fields: [string, number][],
    apply: (first: number, second: number) => void,
  ) => {
    setEditMode(ctx, true);
    openNumberForm(ctx, id, ctx.getText(`dashKbMenu${name}`), fields, apply);
  };
  const place: [string, number][] = [
    ['dashKbColumn', panel.x + 1],
    ['dashKbRow', panel.y + 1],
  ];
  const size: [string, number][] = [
    ['dashKbWidth', panel.w],
    ['dashKbHeight', panel.h],
  ];
  return [
    getEntry(ctx, 'MoveTo', isOff || panel.draggable === false, () =>
      form('MoveTo', place, (x, y) => updatePosition(ctx, id, x - 1, y - 1)),
    ),
    getEntry(ctx, 'Resize', isOff || panel.resizable === false, () =>
      form('Resize', size, (w, h) => updateSize(ctx, id, w, h)),
    ),
  ];
}

/** The layout actions of the menu, disabled where the panel does not allow them. */
function getLayoutEntries(
  ctx: KeyboardContext,
  id: string,
): DashboardMenuEntry[] {
  const panel = ctx.getPanel(id);
  if (!panel) return [];
  const isFixed =
    !!(panel.static || panel.locked || ctx.host.locked) ||
    ctx.options.canEdit === false;
  const isStacked = ctx.host.view.stacked;
  return [
    getEntry(ctx, 'Move', isFixed || panel.draggable === false, () => {
      if (setEditMode(ctx, true))
        void ctx.element.updateComplete.then(() => createGrab(ctx, id));
    }),
    ...getFormEntries(ctx, id, isFixed || isStacked),
    getEntry(ctx, 'Remove', isFixed, () => void handleRemoveKey(ctx, id)),
  ];
}

/** Opens the action menu of a panel. */
export function openPanelMenu(ctx: KeyboardContext, id: string): boolean {
  const panel = ctx.getPanel(id);
  if (!panel) return false;
  const custom = (ctx.options.panelMenuItems ?? []).map((item) => ({
    id: item.id,
    label: item.label,
    isDisabled: !!item.isDisabled?.(panel),
    run: () => item.run(panel),
  }));
  const restore = {
    id: 'Restore',
    label: ctx.getText('dashKbRestore'),
    isDisabled: false,
  };
  return createMenu(ctx, id, [
    ...getLayoutEntries(ctx, id),
    ctx.maximizedId === id
      ? { ...restore, run: () => void closeMaximized(ctx) }
      : getEntry(ctx, 'Maximize', false, () => openMaximized(ctx, id)),
    getEntry(ctx, 'Content', false, () => openContent(ctx, id)),
    ...(ctx.options.settings
      ? [getEntry(ctx, 'Settings', false, () => openSettings(ctx, id))]
      : []),
    getEntry(ctx, 'Edit', ctx.options.canEdit === false, () =>
      setEditMode(ctx, !ctx.element.editable, 'keyboard'),
    ),
    ...custom,
  ]);
}

/** True when the remove key was for this mode. */
export function handleRemoveShortcut(
  ctx: KeyboardContext,
  id: string,
): boolean {
  if (!ctx.element.editable || getGrab(ctx)) return false;
  void handleRemoveKey(ctx, id);
  return true;
}
