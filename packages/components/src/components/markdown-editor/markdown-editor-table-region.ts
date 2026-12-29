/** A preview table is a tab stop only while it has something to scroll. */

const watchers = new WeakMap<HTMLElement, ResizeObserver>();

/** Sets or drops the tab stop of one table's scroll box. */
function applyTabStop(box: HTMLElement): void {
  if (box.scrollWidth > box.clientWidth) box.tabIndex = 0;
  else box.removeAttribute('tabindex');
}

/** Watches the tables just written into a preview. */
export function setTableWatch(preview: HTMLElement): void {
  let watcher = watchers.get(preview);
  watcher?.disconnect();
  const boxes = preview.querySelectorAll<HTMLElement>('.table-scroll');
  if (!boxes.length || typeof ResizeObserver === 'undefined') return;
  if (!watcher)
    watchers.set(
      preview,
      (watcher = new ResizeObserver((entries) => {
        for (const entry of entries) applyTabStop(entry.target as HTMLElement);
      })),
    );
  for (const box of boxes) watcher.observe(box);
}
