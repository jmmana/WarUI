/** Adding, removing and replacing panels without losing the keyboard's place. */
import type { KeyboardContext } from './dashboard-keyboard-context.js';
import { focusContainer, focusTileById } from './dashboard-keyboard-focus.js';
import { getSuccessor } from './dashboard-keyboard-geometry.js';
import { closeGrab } from './dashboard-keyboard-grab.js';
import type { DashboardItem } from './dashboard-layout-types.js';

/** The focused element, through every shadow root. */
export function getDeepFocus(document: Document): HTMLElement | null {
  let node = document.activeElement;
  while (node?.shadowRoot?.activeElement) node = node.shadowRoot.activeElement;
  return node === document.body ? null : (node as HTMLElement | null);
}

/** Adds panels; only the last one added takes the focus. Says how many went in. */
export function createPanels(
  ctx: KeyboardContext,
  items: readonly DashboardItem[],
  options: { focus?: boolean } = {},
): number {
  const trigger = getDeepFocus(ctx.element.ownerDocument);
  const restore = ctx.setQuiet();
  // The drawn view lags behind: the declared panels say what is there.
  const added = items.filter((item) => {
    if (ctx.host.declared().some((p) => p.id === item.id)) return false;
    ctx.element.addItem(item);
    return true;
  });
  const last = added.at(-1);
  if (!last) {
    restore();
    ctx.refuse('add', items[0]?.id ?? '', 'rejected', 'dashKbRejected');
    return 0;
  }
  const policy =
    options.focus === false || ctx.host.drag
      ? 'none'
      : (ctx.options.focusOnAdd ?? 'new-panel');
  void ctx.element.updateComplete.then(() => {
    restore();
    const placed = ctx.element.getPanel(last.id) ?? last;
    ctx.say('dashKbAdded', ctx.getValues(last.id, placed));
    for (const item of added) ctx.emit('war-panel-add', { id: item.id });
    if (policy === 'new-panel') {
      ctx.hasFocus = true;
      focusTileById(ctx, last.id);
    } else if (policy === 'trigger') trigger?.focus();
  });
  return added.length;
}

/** Removes panels; a focused one hands the focus to its successor. */
export function applyRemoval(
  ctx: KeyboardContext,
  ids: string | readonly string[],
): boolean {
  const list = [ids]
    .flat()
    .filter((id) => ctx.host.declared().some((p) => p.id === id));
  if (!list.length) return false;
  const before = ctx.items.map((p) => ({ ...p }));
  const focused = before.find((p) => p.id === ctx.host.focusId);
  const isFocusGone = ctx.hasFocus && !!focused && list.includes(focused.id);
  const titles = list.map((id) => ctx.getTitle(id));
  if (ctx.host.drag && list.includes(ctx.host.drag.id))
    closeGrab(ctx, 'removed');
  const next = isFocusGone
    ? getSuccessor(before, new Set(list), focused, ctx.options.focusOnRemove)
    : undefined;
  // Cleared first, so the draw that follows does not choose again.
  if (focused && list.includes(focused.id)) ctx.host.focusId = next?.id ?? '';
  const restore = ctx.setQuiet();
  list.forEach((id) => ctx.element.removeItem(id));
  void ctx.element.updateComplete.then(restore);
  for (const [i, id] of list.entries()) {
    ctx.say('dashKbRemoved', { title: titles[i] ?? id });
    ctx.emit('war-panel-remove', { id });
  }
  if (isFocusGone)
    void ctx.element.updateComplete.then(() => {
      if (next) focusTileById(ctx, next.id);
      else {
        focusContainer(ctx);
        if (!ctx.host.declared().length) ctx.say('dashEmpty');
      }
    });
  return true;
}

/** The remove key: asks first when the page wants that. */
export async function handleRemoveKey(
  ctx: KeyboardContext,
  id: string,
): Promise<void> {
  const panel = ctx.getPanel(id);
  if (!panel) return;
  if (panel.static || panel.locked || ctx.host.locked)
    return ctx.refuse(
      'remove',
      id,
      panel.static ? 'static' : 'locked',
      'dashKbRejected',
    );
  const ask = ctx.options.confirmRemove;
  const view = ctx.element.ownerDocument.defaultView;
  const isConfirmed =
    typeof ask === 'function'
      ? await ask(panel)
      : !ask ||
        (view?.confirm(
          `${ctx.getText('dashKbMenuRemove')}: ${ctx.getTitle(id)}?`,
        ) ??
          true);
  if (ctx.isClosed()) return;
  if (isConfirmed) applyRemoval(ctx, id);
  else focusTileById(ctx, id);
}

/** Replaces the layout; a focused panel that moved says where it is now. */
export function setKeyboardLayout(
  ctx: KeyboardContext,
  layout: readonly DashboardItem[],
): void {
  closeGrab(ctx, 'layout');
  const id = ctx.host.focusId;
  const before = ctx.getPanel(id);
  ctx.applyQuietly(() => ctx.element.setLayout(layout));
  void ctx.element.updateComplete.then(() => {
    const after = ctx.getPanel(id);
    if (!ctx.hasFocus || !before || !after) return;
    if (before.x === after.x && before.y === after.y) return;
    ctx.say('dashKbMoved', ctx.getValues(id, after));
  });
}
