/**
 * AlertDialog surface treatments, density presets, header tint and button order.
 * Roadmap IDs: ALERT-A06-F02, ALERT-A06-F08, ALERT-A06-F09, ALERT-A06-F10, ALERT-A06-F11.
 */
import { css } from 'lit';

export const styles = css`
  :host([density='compact']) {
    --_gap: 0.25rem;
  }
  :host([density='spacious']) {
    --_gap: 1.25rem;
  }
  :host([header-style='tint']) war-modal::part(header) {
    background: color-mix(in srgb, var(--_accent) 18%, transparent);
  }
  :host([elevated]) war-modal::part(dialog),
  :host([surface='elevated']) war-modal::part(dialog) {
    background: var(--war-color-surface-variant);
    box-shadow: var(--war-shadow-lg);
  }
  :host([surface='flat']) war-modal::part(dialog) {
    border-color: transparent;
    box-shadow: none;
  }
  :host([surface='glass']) war-modal::part(dialog) {
    background: color-mix(in srgb, var(--war-color-surface) 75%, transparent);
    backdrop-filter: blur(12px);
  }
  :host([density='compact']) war-modal::part(body) {
    padding-block: 0.25rem;
  }
  :host([button-order='start']) .actions {
    justify-content: flex-start;
  }
  :host([button-order='split']) .actions {
    justify-content: space-between;
  }
  :host([button-order='stacked']) .actions {
    flex-direction: column-reverse;
    align-items: stretch;
  }
`;
