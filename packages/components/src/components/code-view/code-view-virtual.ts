import type { CodeViewHost } from './code-view-host.js';

/** Row height for the code view. */
export function getRowHeight(host: CodeViewHost): number {
  return host.rowH || 21;
}

/** Set window for the code view. */
export function setWindow(
  host: CodeViewHost,
  top: number,
  height: number,
): void {
  const row = getRowHeight(host);
  const over = 40;
  const n = host.rawLines.length;
  const start = Math.max(0, Math.floor(top / row) - over);
  const end = Math.min(n, Math.ceil((top + (height || 600)) / row) + over);
  if (start !== host._vStart || end !== host._vEnd) {
    host._vStart = start;
    host._vEnd = end;
  }
}

/** Sync overflow for the code view. */
export function syncOverflow(host: CodeViewHost, sc: HTMLElement): void {
  sc.toggleAttribute('data-overflow-start', sc.scrollLeft > 0);
  sc.toggleAttribute(
    'data-overflow-end',
    sc.scrollWidth - sc.clientWidth - sc.scrollLeft > 1,
  );
}

/** On scroll for the code view. */
export function handleScroll(host: CodeViewHost, e: Event): void {
  const sc = e.currentTarget as HTMLElement;
  host.isPinned = sc.scrollHeight - sc.scrollTop - sc.clientHeight < 8;
  syncOverflow(host, sc);
  if (host.virtualActive) setWindow(host, sc.scrollTop, sc.clientHeight);
}
