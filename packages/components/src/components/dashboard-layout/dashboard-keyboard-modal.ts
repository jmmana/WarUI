/** A modal over the page that gives the focus back to where it came from. */
import type { KeyboardContext } from './dashboard-keyboard-context.js';
import { focusTileById } from './dashboard-keyboard-focus.js';
import { getSuccessor } from './dashboard-keyboard-geometry.js';
import { getDeepFocus } from './dashboard-keyboard-panels.js';
import type { DashboardSettingsHandle } from './dashboard-keyboard-types.js';
import type { DashboardItem } from './dashboard-layout-types.js';

type Reason = 'save' | 'cancel' | 'escape' | 'backdrop' | 'api';

const TABBABLE =
  'a[href],button,input,select,textarea,[tabindex]:not([tabindex="-1"])';

const closers = new WeakMap<KeyboardContext, (reason: Reason) => void>();

/** Closes the open modal. */
export function closeModal(
  ctx: KeyboardContext,
  reason: Reason = 'api',
): boolean {
  const close = closers.get(ctx);
  close?.(reason);
  return !!close;
}

/** The backdrop, the dialog and its heading. */
function createDialog(document: Document, title: string) {
  const backdrop = document.createElement('div');
  const dialog = document.createElement('div');
  const heading = document.createElement('h2');
  const count = document.querySelectorAll('[data-war-dash-modal]').length;
  backdrop.setAttribute('data-war-dash-modal', '');
  backdrop.style.cssText =
    'position:fixed;inset:0;z-index:2000;display:grid;place-items:center;background:color-mix(in srgb, CanvasText 40%, transparent)';
  dialog.style.cssText =
    'background:Canvas;color:CanvasText;padding:1rem;max-width:90vw';
  heading.id = `war-dash-modal-${count}`;
  heading.textContent = title;
  dialog.setAttribute('role', 'dialog');
  dialog.setAttribute('aria-modal', 'true');
  dialog.setAttribute('aria-labelledby', heading.id);
  dialog.tabIndex = -1;
  dialog.append(heading);
  backdrop.append(dialog);
  return { backdrop, dialog };
}

/** Escape and Tab inside the dialog. */
function handleDialogKey(
  event: KeyboardEvent,
  dialog: HTMLElement,
  close: (reason: Reason) => void,
): void {
  if (event.defaultPrevented) return;
  if (event.key === 'Escape') {
    event.preventDefault();
    close('escape');
  } else if (event.key === 'Tab') {
    const list = [...dialog.querySelectorAll<HTMLElement>(TABBABLE)];
    const at = list.indexOf(event.target as HTMLElement);
    event.preventDefault();
    list[(at + (event.shiftKey ? -1 : 1) + list.length) % list.length]?.focus();
  }
}

/** The element that takes the focus back: the trigger, its rebuilt twin, or the panel. */
function getReturnTarget(
  ctx: KeyboardContext,
  id: string,
  trigger: HTMLElement | null,
  before: DashboardItem[],
): HTMLElement | undefined {
  if (!ctx.element.getPanel(id)) {
    const panel = before.find((p) => p.id === id);
    const next =
      panel &&
      getSuccessor(before, new Set([id]), panel, ctx.options.focusOnRemove);
    const grid = ctx.root.querySelector<HTMLElement>('.grid') ?? undefined;
    if (!next && grid) grid.tabIndex = -1;
    return next ? ctx.getTile(next.id) : grid;
  }
  if (trigger?.isConnected) return trigger;
  const tile = ctx.getTile(id);
  // A rebuilt panel: the control with the same `id` or `data-action`.
  const action = trigger?.dataset['action'];
  const twin =
    tile &&
    ctx
      .getContent(tile)
      .find(
        (n) =>
          (!!trigger?.id && n.id === trigger.id) ||
          (!!action && n.dataset['action'] === action),
      );
  return twin ?? tile;
}

/** After the modal is gone and the panels are drawn: returns the focus and says so. */
async function handleReturn(
  ctx: KeyboardContext,
  id: string,
  trigger: HTMLElement | null,
  before: DashboardItem[],
  reason: Reason,
  isOwn: boolean,
): Promise<void> {
  await ctx.element.updateComplete;
  let target = getReturnTarget(ctx, id, trigger, before);
  if (target) target = ctx.options.onBeforeFocusReturn?.(target, id) || target;
  if (isOwn && target) {
    ctx.hasFocus = true;
    if (target.classList.contains('tile'))
      focusTileById(ctx, target.dataset['id'] ?? '');
    else target.focus();
  }
  ctx.emit('war-panel-settings-close', {
    id,
    reason,
    returnFocusTarget: target,
  });
}

/** Opens a modal for a panel, with the content the caller builds. */
export function openModal(
  ctx: KeyboardContext,
  id: string,
  title: string,
  render: (handle: DashboardSettingsHandle) => Node,
  trigger?: HTMLElement,
): boolean {
  const panel = ctx.getPanel(id);
  if (!panel) return false;
  closeModal(ctx);
  const document = ctx.element.ownerDocument;
  const from = trigger ?? getDeepFocus(document);
  const before = ctx.items.map((p) => ({ ...p }));
  const { backdrop, dialog } = createDialog(document, title);
  const siblings = [...document.body.children].filter(
    (n) => !n.hasAttribute('inert') && !n.hasAttribute('aria-live'),
  );
  const close = (reason: Reason) => {
    if (!closers.delete(ctx)) return;
    const active = getDeepFocus(document);
    const isOwn = !active || backdrop.contains(active);
    backdrop.remove();
    for (const node of siblings) node.removeAttribute('inert');
    void handleReturn(ctx, id, from, before, reason, isOwn);
  };
  dialog.append(render({ panel, close: (reason = 'cancel') => close(reason) }));
  backdrop.addEventListener('keydown', (e) =>
    handleDialogKey(e, dialog, close),
  );
  backdrop.addEventListener(
    'pointerdown',
    (e) => e.target === backdrop && close('backdrop'),
  );
  closers.set(ctx, close);
  document.body.append(backdrop);
  for (const node of siblings) node.setAttribute('inert', '');
  (dialog.querySelector<HTMLElement>(TABBABLE) ?? dialog).focus();
  return true;
}

/** The settings modal of a panel, with the page's own content. */
export function openSettings(
  ctx: KeyboardContext,
  id: string,
  trigger?: HTMLElement,
): boolean {
  const { settings } = ctx.options;
  if (!settings) return false;
  const title = ctx.getText('dashKbSettings', { title: ctx.getTitle(id) });
  return openModal(
    ctx,
    id,
    title,
    (handle) => settings(handle.panel, handle),
    trigger,
  );
}

/** A small form with two numbers, for an exact place or size. */
export function openNumberForm(
  ctx: KeyboardContext,
  id: string,
  title: string,
  fields: readonly [string, number][],
  apply: (first: number, second: number) => void,
): boolean {
  return openModal(ctx, id, title, (handle) => {
    const document = ctx.element.ownerDocument;
    const form = document.createElement('form');
    const inputs = fields.map(([key, value]) => {
      const label = document.createElement('label');
      const input = document.createElement('input');
      input.type = 'number';
      input.min = '1';
      input.value = String(value);
      label.append(`${ctx.getText(key)} `, input);
      form.append(label);
      return input;
    });
    const button = document.createElement('button');
    button.textContent = ctx.getText('dashKbApply');
    form.append(button);
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const [first, second] = inputs.map((input) =>
        Math.max(1, Math.round(Number(input.value))),
      );
      apply(first ?? 1, second ?? 1);
      handle.close('save');
    });
    return form;
  });
}
