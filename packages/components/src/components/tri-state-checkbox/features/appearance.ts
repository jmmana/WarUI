/**
 * Theme, density, variant and label layout styles (`theme`, `density`,
 * `variant`, `labelPosition`, `labelAlign`).
 * Roadmap IDs: TRIS-A06 (appearance).
 */
import { css } from 'lit';

export const styles = css`
  :host([theme='light']) {
    color-scheme: light;
  }
  :host([theme='dark']) {
    color-scheme: dark;
  }
  :host([theme='high-contrast']) {
    --war-tris-border-color: CanvasText;
    --war-tris-checked-bg: Highlight;
    --war-tris-indicator-color: HighlightText;
    --war-tris-focus-ring-color: CanvasText;
  }
  :host([theme='high-contrast']) [part='indicator'] {
    border-width: 2px;
  }
  :host([density='compact']) {
    --_gap: var(--war-tris-gap, 0.25em);
  }
  :host([density='spacious']) {
    --_gap: var(--war-tris-gap, 0.85em);
  }
  :host([density='spacious']) button {
    padding: 0.35em;
  }
  :host([label-position='start']) button {
    flex-direction: row-reverse;
  }
  :host([label-align='top']) button {
    align-items: flex-start;
  }
  :host([variant='accent']) {
    --war-tris-checked-bg: var(--war-color-primary, Highlight);
    --war-tris-indicator-color: var(--war-color-on-primary, HighlightText);
  }
  :host([variant='subtle']) [part='indicator'] {
    border-color: color-mix(in srgb, currentColor 40%, transparent);
  }
`;
