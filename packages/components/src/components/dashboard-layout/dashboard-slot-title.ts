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
  const handles = all.filter((n) => n.hasAttribute('data-drag-handle'));
  if (nodes.length && !handles.length)
    devWarn('dashboard-layout', 'a custom header has no data-drag-handle');
  for (const handle of handles) applyKeyboardGrab(handle as HTMLElement);
}

const prepared = new WeakSet<Element>();

/** Makes a drag handle focusable; Space or Enter on it picks its panel up, like on the panel. */
function applyKeyboardGrab(handle: HTMLElement): void {
  if (prepared.has(handle)) return;
  prepared.add(handle);
  if (!handle.hasAttribute('tabindex')) handle.tabIndex = 0;
  handle.addEventListener('keydown', (event) => {
    if (event.key !== ' ' && event.key !== 'Enter') return;
    const slot = handle.closest('[slot]')!.assignedSlot;
    const tile = slot?.closest<HTMLElement>('.tile');
    if (!tile) return;
    event.preventDefault();
    tile.focus();
    tile.dispatchEvent(new KeyboardEvent('keydown', { key: event.key }));
  });
}
