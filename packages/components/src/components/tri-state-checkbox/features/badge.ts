/**
 * State badge shown beside the label (`showStateBadge`).
 * Roadmap IDs: TRIS-A04 (state badge).
 */
import { css, html, nothing } from 'lit';
import type { WarTriStateCheckbox } from '../war-tri-state-checkbox.js';

export const styles = css`
  [part='badge'] {
    margin-inline-start: 0.5em;
    padding: 0 0.4em;
    border: 1px solid currentColor;
    border-radius: 1em;
    font-size: 0.75em;
  }
`;

export function render(host: WarTriStateCheckbox, state: string) {
  return host.showStateBadge
    ? html`<span part="badge">${state}</span>`
    : nothing;
}
