import type { SplitterHost } from './splitter-host.js';
import type { WarSplitter } from './war-splitter.js';

/** Executes syncScroll for WarSplitter. */
export function syncScroll(host: SplitterHost, event: Event): void {
  const source = event.target as HTMLElement;
  const group = source.dataset?.sync;
  if (!group || host.syncing) return;
  host.syncing = true;
  for (const other of host.querySelectorAll<HTMLElement>(
    `[data-sync="${group}"]`,
  ))
    if (other !== source) {
      other.scrollTop = source.scrollTop;
      other.scrollLeft = source.scrollLeft;
    }
  requestAnimationFrame(() => (host.syncing = false));
}

/** Executes keyboardInset for WarSplitter. */
export function keyboardInset(host: SplitterHost): number {
  const view = host.ownerDocument.defaultView;
  const viewport = view?.visualViewport;
  if (!host.keyboardAvoidance || !view || !viewport) return 0;
  return Math.max(
    0,
    Math.round(view.innerHeight - viewport.height - viewport.offsetTop),
  );
}

/** Executes followKeyboard for WarSplitter. */
export function followKeyboard(host: SplitterHost): void {
  host.style?.setProperty('--_keyboard', `${host.keyboardInset()}px`);
  host.measure();
}

/** Executes measure for WarSplitter. */
export function measure(host: SplitterHost): void {
  const box = host.renderRoot?.querySelector<HTMLElement>('.panes');
  if (!box) return;
  const width = box.clientWidth;
  const height = box.clientHeight;
  if (width === host.extent.width && height === host.extent.height) return;
  host.extent = { width, height };
  host.autoCollapse();
  host.requestUpdate();
}

/** Executes autoCollapse for WarSplitter. */
export function autoCollapse(host: SplitterHost): void {
  const narrow =
    host.collapseBelow > 0 && host.extent.width < host.collapseBelow;
  const candidates = host.items.filter(
    (item) => item.data.priority !== undefined,
  );
  host.auto.clear();
  if (!narrow) return;
  for (const item of candidates)
    if (item.data.priority! > 1) host.auto.add(item.key);
}

/** Executes stampLazy for WarSplitter. */
export function stampLazy(host: SplitterHost): void {
  host.shown.forEach((item, i) => {
    const element = item.element;
    if (!element?.hasAttribute('data-lazy') || (host.pixels[i] ?? 0) <= 0)
      return;
    const template = element.querySelector(':scope > template');
    if (!template) return;
    element.append((template as HTMLTemplateElement).content.cloneNode(true));
    template.remove();
  });
}

/** Executes reportSizes for WarSplitter. */
export function reportSizes(host: SplitterHost): void {
  const vertical = host.currentOrientation === 'vertical';
  host.shown.forEach((item, i) => {
    const size = Math.round(host.pixels[i] ?? 0);
    const width = vertical ? Math.round(host.extent.width) : size;
    const height = vertical ? size : Math.round(host.extent.height);
    const key = `${width}x${height}`;
    if (host.reported[item.key] === key || !host.extent.width) return;
    host.reported[item.key] = key;
    host.send('pane-resize', { pane: item.key, width, height });
  });
}
