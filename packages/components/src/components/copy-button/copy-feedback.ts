/** Small helpers for the visual feedback of WarCopyButton (preview, toast). */

import { applyNonceSheet, inheritPortalTheme } from './copy-theming.js';

export const TOAST_POSITIONS = [
  'top-start',
  'top',
  'top-end',
  'bottom-start',
  'bottom',
  'bottom-end',
] as const;
export type WarCopyToastPosition = (typeof TOAST_POSITIONS)[number];

const MASK = '•'.repeat(8);
const MAX_TOASTS = 5;

/**
 * One-line preview of copied text: whitespace collapsed, cut by code points
 * (never in the middle of an emoji) and closed with an ellipsis. A mask hides
 * the content and its length. `limit` <= 0 or non-finite means no preview.
 */
export function previewText(
  text: string,
  limit: number,
  mask: boolean,
): string {
  if (!Number.isFinite(limit) || limit <= 0) return '';
  const flat = text.replace(/\s+/g, ' ').trim();
  if (!flat) return '';
  if (mask) return MASK;
  const chars = Array.from(flat);
  const max = Math.min(Math.floor(limit), 500);
  return chars.length > max ? `${chars.slice(0, max).join('')}…` : flat;
}

const TOAST_CSS = `
.war-copy-toast-stack {
  position: fixed;
  z-index: 2147483000;
  display: flex;
  flex-direction: column;
  gap: var(--war-space-sm, 0.5rem);
  pointer-events: none;
  max-inline-size: min(24rem, 90vw);
}
.war-copy-toast-stack[data-toast-block='top'] { inset-block-start: 1rem; }
.war-copy-toast-stack[data-toast-block='bottom'] { inset-block-end: 1rem; }
.war-copy-toast-stack[data-toast-side='start'] { inset-inline-start: 1rem; }
.war-copy-toast-stack[data-toast-side='end'] { inset-inline-end: 1rem; }
.war-copy-toast-stack[data-toast-side='center'] {
  inset-inline-start: 50%;
  transform: translateX(-50%);
}
.war-copy-toast {
  padding: 0.5rem 0.75rem;
  border-radius: var(--war-copy-toast-radius, var(--war-radius-md, 0.375rem));
  background: var(--war-copy-toast-background, var(--war-color-on-surface));
  color: var(--war-copy-toast-foreground, var(--war-color-surface));
  font: var(--war-font-size-sm, 0.875rem) var(--war-font-family, system-ui, sans-serif);
  overflow-wrap: anywhere;
}
`;

function stack(
  doc: Document,
  position: WarCopyToastPosition,
  nonce?: string,
): HTMLElement {
  applyNonceSheet(doc, 'war-copy-toast-styles', TOAST_CSS, nonce);
  const id = `war-copy-toasts-${position}`;
  const found = doc.getElementById(id);
  if (found) return found;
  const [block, side = 'center'] = position.split('-') as [
    'top' | 'bottom',
    ('start' | 'end')?,
  ];
  const box = doc.createElement('div');
  box.id = id;
  box.className = 'war-copy-toast-stack';
  box.dataset.toastBlock = block;
  box.dataset.toastSide = side;
  box.setAttribute('aria-hidden', 'true'); // the button's live region already announces
  doc.body.append(box);
  return box;
}

export interface ShowToastOptions {
  owner?: Element;
  nonce?: string;
}

/**
 * Shows a transient, non-interactive notice stacked with the others in the
 * same corner (at most five). Style it with `--war-copy-toast-background`,
 * `--war-copy-toast-foreground` and `--war-copy-toast-radius` set on the page. Uses `textContent` only. There is no animation,
 * so it is instant under reduced motion. Returns a function that removes it.
 */
export function showToast(
  doc: Document,
  text: string,
  position: WarCopyToastPosition,
  duration: number,
  options: ShowToastOptions = {},
): () => void {
  if (!doc.body || !text) return () => undefined;
  const box = stack(doc, position, options.nonce);
  const toast = doc.createElement('div');
  toast.className = 'war-copy-toast';
  toast.dataset.warCopyToast = '';
  toast.textContent = text;
  const cleanupPortal = options.owner
    ? inheritPortalTheme(options.owner, toast, options.nonce)
    : undefined;
  box.append(toast);
  while (box.childElementCount > MAX_TOASTS) box.firstElementChild?.remove();
  const remove = (): void => {
    clearTimeout(timer);
    cleanupPortal?.();
    toast.remove();
    if (!box.childElementCount) box.remove();
  };
  const timer = setTimeout(remove, duration > 0 ? duration : 2000);
  return remove;
}
