import type { WarToastType } from './toast-store.js';
import { createToaster } from './toast-store.js';

export interface WarToastServerMessage {
  id: string;
  message: string;
  type?: WarToastType;
  /** Where the no-JS dismiss form posts; omitted renders no button. */
  dismissAction?: string;
}

const escapeHtml = (value: string): string =>
  value.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

/**
 * Static, accessible HTML for server-rendered flash messages. Readable and
 * dismissible (form post) without JavaScript; `hydrateServerToasts` takes it
 * over when scripts load.
 */
export function renderToastHtml(
  toasts: readonly WarToastServerMessage[],
  label = 'Notifications',
): string {
  const items = toasts
    .map((toast) => {
      const type = toast.type ?? 'neutral';
      const dismiss = toast.dismissAction
        ? `<form method="post" action="${escapeHtml(toast.dismissAction)}"><input type="hidden" name="toast" value="${escapeHtml(toast.id)}"><button type="submit" aria-label="Dismiss">&times;</button></form>`
        : '';
      return `<div data-war-toast-ssr data-id="${escapeHtml(toast.id)}" data-type="${escapeHtml(type)}" role="${type === 'error' ? 'alert' : 'status'}"><span>${escapeHtml(toast.message)}</span>${dismiss}</div>`;
    })
    .join('');
  return `<section data-war-toast-ssr-region role="region" aria-label="${escapeHtml(label)}">${items}</section>`;
}

/**
 * Adopts server markup: registers each message in the store (once, keyed by
 * its id) and removes the static copy so nothing is shown twice.
 */
export function hydrateServerToasts(
  root: ParentNode,
  toasterId = 'default',
): number {
  const store = createToaster({ id: toasterId });
  let adopted = 0;
  for (const node of root.querySelectorAll<HTMLElement>(
    '[data-war-toast-ssr]',
  )) {
    const id = node.dataset['id'];
    const text = node.querySelector('span')?.textContent ?? '';
    if (!id || store.getAll().some((toast) => toast.id === `ssr-${id}`)) {
      node.remove();
      continue;
    }
    store.show(text, {
      type: (node.dataset['type'] ?? 'neutral') as WarToastType,
      id: `ssr-${id}`,
    });
    node.remove();
    adopted += 1;
  }
  for (const region of root.querySelectorAll('[data-war-toast-ssr-region]'))
    if (region.children.length === 0) region.remove();
  return adopted;
}
