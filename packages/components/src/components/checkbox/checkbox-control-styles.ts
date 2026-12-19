import { css } from 'lit';

/** Control box, indicator and focus ring of the checkbox. */
export const checkboxControlStyles = css`
  [part='control'] {
    display: inline-flex;
    align-items: center;
    gap: var(--war-space-sm, 0.5rem);
    min-inline-size: var(--war-checkbox-hit-target, 40px);
    min-block-size: var(--war-checkbox-hit-target, 40px);
    padding: 0;
    border: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    cursor: pointer;
    transition: color var(--war-checkbox-motion, 120ms) ease;
  }
  :host([focus-ring]) [part='control']:focus-visible {
    outline: 2px solid var(--war-color-focus, currentColor);
    outline-offset: 2px;
  }
  [part='indicator'] {
    display: inline-grid;
    place-items: center;
    box-sizing: border-box;
    inline-size: 1.15em;
    block-size: 1.15em;
    border: 1px solid currentColor;
    border-radius: 0.2em;
    font-size: 0.9em;
    line-height: 1;
    transition:
      background-color var(--war-checkbox-motion, 120ms) ease,
      color var(--war-checkbox-motion, 120ms) ease,
      border-color var(--war-checkbox-motion, 120ms) ease,
      transform var(--war-checkbox-motion, 120ms) ease;
  }
  [part='control'][aria-checked='true'] [part='indicator'],
  [part='control'][aria-checked='mixed'] [part='indicator'] {
    background: var(
      --war-checkbox-accent,
      var(--war-color-primary, currentColor)
    );
    color: var(--war-checkbox-on-accent, var(--war-color-on-primary, Canvas));
  }
  [part='control']:not(:disabled):hover [part='indicator'] {
    filter: brightness(0.94);
  }
  [part='control']:active:not(:disabled) [part='indicator'] {
    transform: scale(0.94);
  }
  :host([size='sm']) [part='indicator'] {
    inline-size: 1em;
    block-size: 1em;
  }
  :host([size='md']) [part='indicator'] {
    inline-size: 1.15em;
    block-size: 1.15em;
  }
  :host([size='lg']) [part='indicator'] {
    inline-size: 1.35em;
    block-size: 1.35em;
  }
  :host([shape='square']) [part='indicator'] {
    border-radius: 0;
  }
  :host([shape='rounded']) [part='indicator'] {
    border-radius: 0.2em;
  }
  :host([shape='circle']) [part='indicator'] {
    border-radius: 50%;
  }
  :host([density='compact']) {
    --war-checkbox-gap: var(--war-space-2xs, 0.25rem);
  }
  :host([density='comfortable']) {
    --war-checkbox-gap: var(--war-space-sm, 0.5rem);
  }
  :host([density='spacious']) {
    --war-checkbox-gap: var(--war-space-md, 0.75rem);
  }
  :host([color='primary']) {
    --war-checkbox-accent: var(
      --war-checkbox-brand-primary,
      var(--war-checkbox-accent-primary)
    );
    --war-checkbox-on-accent: var(--war-color-on-primary, Canvas);
  }
  :host([color='success']) {
    --war-checkbox-accent: var(
      --war-checkbox-brand-success,
      var(--war-checkbox-accent-success)
    );
    --war-checkbox-on-accent: var(--war-color-on-success, Canvas);
  }
  :host([color='warning']) {
    --war-checkbox-accent: var(
      --war-checkbox-brand-warning,
      var(--war-checkbox-accent-warning)
    );
    --war-checkbox-on-accent: var(--war-color-on-warning, Canvas);
  }
`;
