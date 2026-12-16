/**
 * Window drag-and-drop target handling and highlight styles.
 * Roadmap IDs: WIND-A05-F09.
 */
import { css } from 'lit';
import type { WarWindow, WarWindowDropDetail } from '../war-window.js';
import type { WindowInternals } from './internals.js';

let dragged: WarWindow | null = null;

export const styles = css`
  :host([data-drop-over]) .body {
    outline: 2px dashed var(--war-color-focus-ring);
    outline-offset: -4px;
  }
`;

export function onDragStart(event: Event): void {
  dragged = event.currentTarget as WarWindow;
}

export function onDragOver(host: WarWindow, event: DragEvent): void {
  if (!host.dropTarget) return;
  event.preventDefault();
  host.setAttribute('data-drop-over', '');
}

export function onDragLeave(host: WarWindow, event: DragEvent): void {
  if (!host.contains(event.relatedTarget as Node | null))
    host.removeAttribute('data-drop-over');
}

export function onDrop(host: WarWindow, event: DragEvent): void {
  if (!host.dropTarget) return;
  event.preventDefault();
  host.removeAttribute('data-drop-over');
  (host as unknown as WindowInternals).emit<WarWindowDropDetail>('drop', {
    data: event.dataTransfer?.getData('text/plain') ?? '',
    source: dragged,
    originalEvent: event,
  });
  dragged = null;
}
