/** Styles of the variants, sizes, densities, label placements and named themes. */
import { css } from 'lit';
import { themeTokens } from '../text-box-theme.js';
import type { TextBoxHost } from '../text-box-host.js';

export const styles = css`
  :host([theme='light']) {
    color-scheme: light;
  }
  :host([theme='dark']) {
    color-scheme: dark;
  }
  :host([variant='filled']) .field {
    background: var(--war-color-surface-muted, ButtonFace);
    border-color: transparent;
  }
  :host([variant='underlined']) .field,
  :host([variant='borderless']) .field {
    border-color: transparent;
    border-radius: 0;
  }
  :host([variant='underlined']) .field {
    border-block-end: 2px solid var(--war-color-border, GrayText);
  }
  :host([size='xs']) .field {
    min-block-size: 1.5rem;
    font-size: 0.75rem;
  }
  :host([size='sm']) .field {
    min-block-size: 2rem;
    font-size: 0.875rem;
  }
  :host([size='lg']) .field {
    min-block-size: 3rem;
    font-size: 1.125rem;
  }
  :host([size='xl']) .field {
    min-block-size: 3.5rem;
    font-size: 1.25rem;
  }
  :host([density='compact']) {
    --war-density-scale: 0.8;
  }
  :host([density='comfortable']) {
    --war-density-scale: 1.2;
  }
  .root[data-placement='left'],
  .root[data-placement='inline'] {
    grid-template-columns:
      var(--war-textbox-label-width, max-content)
      minmax(0, 1fr);
    column-gap: var(--war-space-sm, 8px);
    align-items: center;
  }
  .root[data-placement='inline'] {
    grid-template-columns: auto minmax(0, 1fr);
  }
  .root[data-placement='left'] > :not(.label-row),
  .root[data-placement='inline'] > :not(.label-row) {
    grid-column: 2;
  }
  .root[data-placement='floating'] {
    position: relative;
  }
  .root[data-placement='floating'] .label-row {
    position: absolute;
    z-index: 1;
    inset-inline-start: var(--war-space-sm, 8px);
    inset-block-start: var(--war-textbox-label-float-offset, 0.55rem);
    pointer-events: none;
    transform-origin: 0 0;
    transition: transform
      calc(var(--war-motion-label-duration, 150ms) * var(--war-motion-scale, 1))
      var(--war-motion-label-easing, ease);
  }
  .root[data-floated] .label-row {
    transform: translateY(-1.1rem)
      scale(var(--war-textbox-label-float-scale, 0.8));
  }
  .root[data-placement='floating'] .field {
    margin-block-start: 0.6rem;
  }
  .root[data-placement='floating'] .label-row {
    margin-block-start: 0.6rem;
  }
  .root[data-placement='floating'] input::placeholder {
    opacity: 0;
  }
  .root[data-floated] input::placeholder {
    opacity: 1;
  }
  :host([theme='high-contrast']) .field {
    background: Canvas;
    color: CanvasText;
    border: var(--war-textbox-border-width-hc, 2px) solid CanvasText;
  }
`;

/** Applies the theme tokens to the host and removes the previous ones. */
export function applyTheme(host: TextBoxHost): void {
  for (const token of host.themed) host.style.removeProperty(token);
  const tokens = themeTokens(host.theme);
  host.themed = Object.keys(tokens);
  for (const [token, value] of Object.entries(tokens))
    host.style.setProperty(token, value);
}
