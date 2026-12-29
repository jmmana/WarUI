/** One panel over the others, with the focus held inside it. */
import type { KeyboardContext } from './dashboard-keyboard-context.js';
import { focusTileById } from './dashboard-keyboard-focus.js';
import { closeGrab } from './dashboard-keyboard-grab.js';
import { getDeepFocus } from './dashboard-keyboard-panels.js';

const triggers = new WeakMap<KeyboardContext, HTMLElement | null>();

/** The button that restores, inside the maximized panel. */
function createRestoreButton(ctx: KeyboardContext): HTMLButtonElement {
  const button = ctx.element.ownerDocument.createElement('button');
  button.type = 'button';
  button.className = 'war-dash__restore';
  button.textContent = ctx.getText('dashKbRestore');
  button.addEventListener('click', () => closeMaximized(ctx));
  return button;
}

/** Keeps the other panels inert while one is maximized; runs after each draw. */
export function syncMaximized(ctx: KeyboardContext): void {
  const id = ctx.maximizedId;
  if (!id) return;
  if (!ctx.element.getPanel(id)) {
    closeMaximized(ctx);
    return;
  }
  const presentation = ctx.options.maximizePresentation ?? 'overlay';
  for (const tile of ctx.host.tiles()) {
    const isThis = tile.dataset['id'] === id;
    tile.toggleAttribute('inert', !isThis);
    if (!isThis) continue;
    tile.setAttribute('data-maximized', presentation);
    tile.setAttribute('role', presentation === 'overlay' ? 'dialog' : 'group');
    if (presentation === 'overlay') tile.setAttribute('aria-modal', 'true');
    if (!tile.querySelector('.war-dash__restore'))
      tile.append(createRestoreButton(ctx));
  }
}

/** Maximizes a panel and remembers what asked for it. */
export function openMaximized(
  ctx: KeyboardContext,
  id: string,
  trigger?: HTMLElement,
): boolean {
  if (!ctx.getPanel(id) || !ctx.getTile(id)) return false;
  if (ctx.maximizedId === id) return true;
  closeMaximized(ctx);
  closeGrab(ctx, 'maximize');
  triggers.set(ctx, trigger ?? getDeepFocus(ctx.element.ownerDocument));
  ctx.maximizedId = id;
  ctx.hasFocus = true;
  syncMaximized(ctx);
  focusTileById(ctx, id, { preventScroll: true });
  ctx.host.requestUpdate();
  ctx.emit('war-panel-maximize', { id });
  return true;
}

/** Restores the panel and returns the focus. */
export function closeMaximized(ctx: KeyboardContext): boolean {
  const id = ctx.maximizedId;
  if (!id) return false;
  ctx.maximizedId = '';
  for (const tile of ctx.host.tiles()) {
    tile.removeAttribute('inert');
    if (!tile.hasAttribute('data-maximized')) continue;
    tile.removeAttribute('data-maximized');
    tile.removeAttribute('aria-modal');
    tile.setAttribute('role', 'group');
    tile.querySelector('.war-dash__restore')?.remove();
  }
  const trigger = triggers.get(ctx);
  if (ctx.options.maximizeReturnFocus !== 'panel' && trigger?.isConnected)
    trigger.focus();
  else focusTileById(ctx, id);
  ctx.host.requestUpdate();
  ctx.emit('war-panel-restore', { id });
  return true;
}

/** Tab goes round the maximized panel, its content and the restore button. */
export function handleMaximizedTab(
  ctx: KeyboardContext,
  event: KeyboardEvent,
): void {
  const tile = ctx.getTile(ctx.maximizedId);
  if (!tile) return;
  const restore = tile.querySelector<HTMLElement>('.war-dash__restore');
  const list = [tile, ...ctx.getContent(tile), ...(restore ? [restore] : [])];
  const active = getDeepFocus(ctx.element.ownerDocument);
  const at = active ? list.indexOf(active) : -1;
  event.preventDefault();
  list[(at + (event.shiftKey ? -1 : 1) + list.length) % list.length]?.focus();
}
