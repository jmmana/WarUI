import { devWarn } from '../../base/dev-warn.js';

/**
 * Names a panel after the `data-title` element of a custom header, and gives it
 * its own name back when that content leaves. Loaded on the first slot change.
 */
export function applySlotTitle(slot: HTMLSlotElement): void {
  const tile = slot.closest<HTMLElement>('.tile');
  if (!tile) return;
  const nodes = slot.assignedElements();
  const all = nodes.flatMap((n) => [n, ...n.querySelectorAll('*')]);
  const title = all.find((n) => n.hasAttribute('data-title'));
  if (title) {
    tile.removeAttribute('aria-labelledby');
    tile.setAttribute('aria-label', title.textContent.trim());
  } else if (!tile.hasAttribute('aria-labelledby')) {
    tile.removeAttribute('aria-label');
    tile.setAttribute('aria-labelledby', `t-${tile.dataset['id']!}`);
  }
  if (nodes.length && !all.some((n) => n.hasAttribute('data-drag-handle')))
    devWarn('dashboard-layout', 'a custom header has no data-drag-handle');
}
