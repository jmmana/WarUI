/**
 * Opt-in keyboard rules for a dashboard layout: roving focus, spatial arrows,
 * a shortcut map, grab, move and resize, content, maximize, settings and menus.
 */
import { devWarn } from '../../base/dev-warn.js';
import {
  openPanelMenu,
  setEditMode,
  updatePosition,
  updateSize,
} from './dashboard-keyboard-actions.js';
import { KeyboardContext } from './dashboard-keyboard-context.js';
import {
  applyRingClamp,
  closeFocusRules,
  createFocusMemory,
  focusTileById,
  isFocusDropped,
  syncDashboard,
} from './dashboard-keyboard-focus.js';
import { closeGrab, getGrab } from './dashboard-keyboard-grab.js';
import { handleContentKey, handlePanelKey } from './dashboard-keyboard-keys.js';
import { closeMaximized, openMaximized, syncMaximized } from './dashboard-keyboard-maximize.js';
import { closeMenu } from './dashboard-keyboard-menu.js';
import { closeModal, openSettings } from './dashboard-keyboard-modal.js';
import { applyRemoval, createPanels, getDeepFocus, setKeyboardLayout } from './dashboard-keyboard-panels.js';
import { applyShortcutMap, DASHBOARD_DEFAULT_SHORTCUTS } from './dashboard-keyboard-shortcuts.js';
import { dashboardKeyboardStyles } from './dashboard-keyboard-styles.js';
import type {
  DashboardKeyboard,
  DashboardKeyboardOptions,
  DashboardShortcutMap,
} from './dashboard-keyboard-types.js';
import type { WarDashboardLayout } from './war-dashboard-layout.js';

export { DASHBOARD_DEFAULT_SHORTCUTS } from './dashboard-keyboard-shortcuts.js';
export { DASHBOARD_KEYBOARD_PARITY } from './dashboard-keyboard-parity.js';
export type * from './dashboard-keyboard-types.js';

type Detail = { id: string; keyboard?: boolean };

/** Lays the page's bindings over `base` and warns about the ones refused. */
function applyBindings(
  ctx: KeyboardContext,
  base: Parameters<typeof applyShortcutMap>[0],
  map: DashboardShortcutMap,
): string[] {
  const { bindings, rejected } = applyShortcutMap(base, map);
  ctx.bindings = bindings;
  if (rejected.length)
    devWarn('dashboard-layout', `shortcuts that would trap the keyboard: ${rejected.join(', ')}`);
  ctx.host.requestUpdate();
  return rejected;
}

/** Keys, focus and pointer on the element and its shadow root. */
function handleInput(ctx: KeyboardContext): void {
  const { signal } = ctx.abort;
  const capture = { signal, capture: true };
  let previousId = '';
  ctx.root.addEventListener('keydown', (e) => handlePanelKey(ctx, e as KeyboardEvent), capture);
  ctx.element.addEventListener('keydown', (e) => handleContentKey(ctx, e), { signal });
  ctx.root.addEventListener(
    'pointerdown',
    () => {
      ctx.host.modality = 'pointer';
      closeGrab(ctx, 'pointer');
    },
    capture,
  );
  ctx.element.addEventListener(
    'focusin',
    (event) => {
      const path = event.composedPath() as Element[];
      const tile = path.find((n) => n instanceof HTMLElement && n.getRootNode() === ctx.root && n.matches(".tile"));
      ctx.hasFocus = true;
      const isEmptyGrid = !ctx.items.length && (path[0] as Element).matches?.('.grid');
      if (isEmptyGrid) ctx.say('dashEmpty');
      if (!tile) return;
      const id = (tile as HTMLElement).dataset['id'] ?? '';
      const entered = tile === path[0] ? '' : id;
      if (entered !== ctx.enteredId) {
        ctx.enteredId = entered;
        ctx.host.requestUpdate();
      }
      if (id === previousId) return;
      const source = ctx.host.modality === 'none' ? 'api' : ctx.host.modality;
      ctx.emit('war-focus-change', { previousId, id, source });
      previousId = id;
    },
    { signal },
  );
  ctx.element.addEventListener('focusout', () => setTimeout(() => handleLeave(ctx)), { signal });
}

/** Focus that left for good ends a grab; a redraw that only moved the node does not. */
function handleLeave(ctx: KeyboardContext): void {
  if (ctx.isClosed()) return;
  const active = ctx.element.ownerDocument.activeElement;
  if (ctx.root.activeElement || ctx.element.contains(active)) return;
  const id = ctx.host.focusId;
  if (getGrab(ctx)) closeGrab(ctx, 'focus');
  else if (id && !ctx.getTile(id)) return;
  ctx.hasFocus = false;
  ctx.enteredId = '';
}

/** The element's own events the rules follow. */
function handleElementEvents(ctx: KeyboardContext): void {
  const { signal } = ctx.abort;
  const on = (type: string, handle: (detail: Detail) => void) =>
    ctx.element.addEventListener(
      type,
      (e) => e.target === ctx.element && handle((e as CustomEvent<Detail>).detail),
      { signal },
    );
  let pointerId = '';
  for (const type of ['war-drag-start', 'war-resize-start'])
    on(type, ({ id, keyboard }) => (pointerId = keyboard ? '' : id));
  for (const type of ['war-drag-end', 'war-resize-end'])
    on(type, ({ id }) => {
      if (id !== pointerId) return;
      pointerId = '';
      void ctx.element.updateComplete.then(() => focusTileById(ctx, id, { preventScroll: true }));
    });
  for (const type of ['war-breakpoint-change', 'war-stack-change'])
    on(type, () => closeGrab(ctx, 'breakpoint'));
  on('war-edit-mode-change', () => !ctx.element.editable && closeGrab(ctx, 'mode'));
  on('war-panel-action', (detail) => {
    const { id, action } = detail as Detail & { action: string };
    const trigger = getDeepFocus(ctx.element.ownerDocument) ?? undefined;
    if (action === 'maximize') openMaximized(ctx, id, trigger);
    else if (action === 'settings') openSettings(ctx, id, trigger);
  });
}

/** The page's button that switches edit mode. */
function handleToggleButton(ctx: KeyboardContext): void {
  ctx.options.toggleButton?.addEventListener(
    'click',
    (event) =>
      setEditMode(ctx, !ctx.element.editable, (event as MouseEvent).detail ? 'pointer' : 'keyboard'),
    { signal: ctx.abort.signal },
  );
}

/** A grabbed panel whose flags no longer allow the move goes back. */
function handleRevokedGrab(ctx: KeyboardContext): void {
  const drag = getGrab(ctx);
  if (!drag || ctx.host.view.stacked || drag.mode !== 'move') return;
  const item = ctx.getPanel(drag.id);
  if (item && !ctx.applyQuietly(() => ctx.host.canDrag(item))) closeGrab(ctx, 'revoked');
}

/** Draws the ring and follows each draw of the element. */
function createDraw(ctx: KeyboardContext) {
  const memory = createFocusMemory();
  const style = ctx.element.ownerDocument.createElement('style');
  style.textContent = dashboardKeyboardStyles;
  ctx.root.append(style);
  const controller = {
    hostUpdated() {
      // A grabbed panel that was removed takes its grab with it.
      const { drag } = ctx.host;
      if (drag && !ctx.host.declared().some((p) => p.id === drag.id)) {
        ctx.host.drag = null;
        ctx.say('dashKbRemoved', { title: drag.origin.title ?? drag.id });
        ctx.emit('war-panel-grab-cancel', { id: drag.id, reason: 'removed' });
      } else handleRevokedGrab(ctx);
      syncDashboard(ctx, memory);
      syncMaximized(ctx);
      // Only on a change: the element draws again for each attribute written.
      const mode = ctx.options.focusIndicatorMode ?? 'focus-visible';
      if (ctx.element.dataset['focusMode'] !== mode) ctx.element.dataset['focusMode'] = mode;
    },
  };
  ctx.element.addController(controller);
  return () => {
    ctx.element.removeController(controller);
    closeFocusRules(ctx, memory);
    delete ctx.element.dataset['focusMode'];
    style.remove();
  };
}

/** Focus by id; false when there is no such panel to go to. */
function focusPanel(
  ctx: KeyboardContext,
  id: string,
  options: Parameters<DashboardKeyboard['focusPanel']>[1] = {},
): boolean {
  if (!ctx.getPanel(id)) return false;
  const active = getDeepFocus(ctx.element.ownerDocument);
  if (!options.force && active?.matches('input,textarea,select,[contenteditable="true"]')) return false;
  closeGrab(ctx, 'focus');
  if (ctx.maximizedId && ctx.maximizedId !== id) closeMaximized(ctx);
  ctx.host.modality = 'none';
  ctx.hasFocus = true;
  if (!focusTileById(ctx, id, options)) return false;
  if (options.announce) ctx.emitAnnouncement(ctx.element.getPanelPositionText(id));
  return true;
}

/** The handle's methods over one context. */
function createHandle(ctx: KeyboardContext, close: () => void): DashboardKeyboard {
  const initial = ctx.element.getLayout();
  return {
    setOptions(options: DashboardKeyboardOptions) {
      ctx.options = { ...ctx.options, ...options };
      if (options.shortcuts) applyBindings(ctx, DASHBOARD_DEFAULT_SHORTCUTS, options.shortcuts);
      if (options.canEdit === false) setEditMode(ctx, false);
      ctx.host.requestUpdate();
    },
    setShortcuts: (map) => applyBindings(ctx, ctx.bindings, map),
    getShortcuts: () => structuredClone(ctx.bindings),
    setEditMode: (isEdit, trigger) => setEditMode(ctx, isEdit, trigger),
    focusPanel: (id, options) => focusPanel(ctx, id, options),
    getFocusedPanelId: () => ctx.element.getFocusedPanelId(),
    isGrabbed: (id) => getGrab(ctx)?.id === id,
    updatePosition: (id, x, y) => updatePosition(ctx, id, x, y),
    updateSize: (id, w, h) => updateSize(ctx, id, w, h),
    createPanel: (item, options) => createPanels(ctx, [item], options) === 1,
    createPanels: (items, options) => createPanels(ctx, items, options),
    applyRemoval: (ids) => applyRemoval(ctx, ids),
    setLayout: (layout) => setKeyboardLayout(ctx, layout),
    applyInitialLayout: () => setKeyboardLayout(ctx, initial),
    openMaximized: (id, trigger) => openMaximized(ctx, id, trigger),
    closeMaximized: () => closeMaximized(ctx),
    get maximizedPanelId() {
      return ctx.maximizedId;
    },
    openSettings: (id, trigger) => openSettings(ctx, id, trigger),
    closeSettings: (reason) => closeModal(ctx, reason),
    openMenu: (id) => openPanelMenu(ctx, id),
    closeMenu: () => closeMenu(ctx),
    emitAnnouncement: (message) => ctx.emitAnnouncement(message),
    close,
  };
}

/** Puts the keyboard rules on a dashboard that is in the page; `close()` takes them off. */
export function createDashboardKeyboard(
  element: WarDashboardLayout,
  options: DashboardKeyboardOptions = {},
): DashboardKeyboard {
  if (!element.shadowRoot) throw new Error('war-dashboard-layout: connect the element first');
  const ctx = new KeyboardContext(element, options);
  applyBindings(ctx, DASHBOARD_DEFAULT_SHORTCUTS, options.shortcuts ?? {});
  // Mouse focus before the rules came is not the keyboard's.
  ctx.hasFocus = !isFocusDropped(ctx) && element.matches(':focus-within');
  const closeDraw = createDraw(ctx);
  handleInput(ctx);
  handleElementEvents(ctx);
  handleToggleButton(ctx);
  applyRingClamp(element);
  if (options.canEdit === false && element.editable) element.setMode('view');
  element.requestUpdate();
  return createHandle(ctx, () => {
    if (ctx.isClosed()) return;
    closeGrab(ctx, 'closed');
    closeMenu(ctx, false);
    closeModal(ctx);
    closeMaximized(ctx);
    ctx.abort.abort();
    closeDraw();
  });
}
