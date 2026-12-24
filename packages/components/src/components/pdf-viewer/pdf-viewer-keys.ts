/** Keyboard shortcuts that work anywhere inside the viewer. */
import type { PdfViewerApi } from './pdf-viewer-api.js';

/** Ctrl or Cmd shortcuts: find, print and zoom. True when isHandled. */
function handleCommandKey(host: PdfViewerApi, key: string): boolean {
  if (key === 'f' && !host.disableSearch) void host.openSearch();
  else if (key === 'p' && !host.disablePrint) void host.print();
  else if (key === '+' || key === '=') host.zoomIn();
  else if (key === '-') host.zoomOut();
  else if (key === '0') host.setZoom(100);
  else return false;
  return true;
}

/** Page keys while the focus is on the pages. True when isHandled. */
function handlePageKey(
  host: PdfViewerApi,
  key: string,
  viewport: HTMLElement,
): boolean {
  if (key === 'Home') host.goToPage(1);
  else if (key === 'End') host.goToPage(host.pageCount);
  else if (key === 'ArrowLeft' || key === 'ArrowRight') {
    // A wide page scrolls sideways first.
    if (viewport.scrollWidth > viewport.clientWidth + 1) return false;
    const forward = (key === 'ArrowRight') !== host.isRtl;
    if (forward) host.nextPage();
    else host.previousPage();
  } else return false;
  return true;
}

/** Runs the shortcut of a key pressed inside the viewer. */
export function handleViewerKey(
  host: PdfViewerApi,
  event: KeyboardEvent,
): void {
  if (event.defaultPrevented || host.viewerState !== 'ready') return;
  const origin = event.composedPath()[0] as HTMLElement;
  let isHandled = false;
  if (event.ctrlKey || event.metaKey) {
    if (!event.altKey)
      isHandled = handleCommandKey(host, event.key.toLowerCase());
  } else if (event.key === 'Escape' && host.isSearchOpen) {
    host.closeSearch();
    isHandled = true;
  } else if (origin.classList?.contains('viewport'))
    isHandled = handlePageKey(host, event.key, origin);
  if (isHandled) event.preventDefault();
}
