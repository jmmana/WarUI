/**
 * BottomSheet bottom-edge swipe reveal handle.
 * Roadmap IDs: BSHT-A04-F01, BSHT-A04-F02.
 */
import { css, html, nothing } from 'lit';
import type { WarBottomSheet } from '../war-bottom-sheet.js';
import type { BottomSheetInternals } from './internals.js';

const internal = (host: WarBottomSheet) =>
  host as unknown as BottomSheetInternals;

export const styles = css`
  .edge {
    position: fixed;
    inset-inline: 0;
    bottom: 0;
    touch-action: none;
    cursor: n-resize;
    background: color-mix(in srgb, currentColor 8%, transparent);
  }
  :host([contained]) .edge {
    position: absolute;
  }
`;

function onEdgeDown(host: WarBottomSheet, event: PointerEvent): void {
  const self = internal(host);
  if (event.button !== 0 || self.edge) return;
  (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
  self.edge = { pointer: event.pointerId, y: event.clientY, travel: 0 };
}

function onEdgeMove(host: WarBottomSheet, event: PointerEvent): void {
  const self = internal(host);
  if (self.edge?.pointer !== event.pointerId) return;
  self.edge.travel = Math.max(0, self.edge.y - event.clientY);
  (event.currentTarget as HTMLElement).style.height =
    `${host.edgeSize + self.edge.travel}px`;
}

function handleEdgeUp(host: WarBottomSheet, event: PointerEvent): void {
  const self = internal(host);
  if (self.edge?.pointer !== event.pointerId) return;
  const { travel } = self.edge;
  self.edge = null;
  (event.currentTarget as HTMLElement).style.height = `${host.edgeSize}px`;
  if (event.type === 'pointerup' && travel >= host.edgeSize * 2)
    void self.handleValue(true, 'drag', 'user');
}

/** Renders the value. */
export function render(host: WarBottomSheet) {
  const self = internal(host);
  if (!host.edgeReveal || self.phase !== 'closed') return nothing;
  return html`<div
    class="edge"
    part="edge"
    data-edge
    aria-hidden="true"
    @pointerdown=${(event: PointerEvent) => onEdgeDown(host, event)}
    @pointermove=${(event: PointerEvent) => onEdgeMove(host, event)}
    @pointerup=${(event: PointerEvent) => handleEdgeUp(host, event)}
    @pointercancel=${(event: PointerEvent) => handleEdgeUp(host, event)}
  ></div>`;
}
