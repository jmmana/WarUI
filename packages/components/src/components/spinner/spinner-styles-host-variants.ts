import { css } from 'lit';

/** host variants rules of the spinner component. */
export const SPINNER_HOST_VARIANTS_STYLES = css`
  :host {
    position: relative;
    display: inline-flex;
    align-items: center;
    vertical-align: middle;
    max-inline-size: 100%;
    box-sizing: border-box;
    color: var(
      --war-spinner-color,
      var(--war-spinner-variant-color, var(--war-color-primary))
    );
    --war-spinner-size: 2rem;
    --war-spinner-duration: var(--war-spinner-speed, 1s);
  }
  :host([data-resolved-theme='light']) {
    color-scheme: light;
  }
  :host([data-resolved-theme='dark']) {
    color-scheme: dark;
  }
  @media print {
    :host(:not([print-mode='as-is'])) .unit,
    :host(:not([print-mode='as-is'])) .layer {
      visibility: hidden !important;
    }
  }
  :host([variant='neutral']) {
    --war-spinner-variant-color: var(--war-color-on-surface);
    --war-spinner-variant-track: color-mix(
      in srgb,
      var(--war-color-on-surface) 18%,
      transparent
    );
  }
  :host([variant='success']) {
    --war-spinner-variant-color: var(--war-color-success);
    --war-spinner-variant-track: color-mix(
      in srgb,
      var(--war-color-success) 22%,
      transparent
    );
  }
  :host([variant='warning']) {
    --war-spinner-variant-color: var(--war-color-warning);
    --war-spinner-variant-track: color-mix(
      in srgb,
      var(--war-color-warning) 22%,
      transparent
    );
  }
  :host([variant='danger']) {
    --war-spinner-variant-color: var(--war-color-danger);
    --war-spinner-variant-track: color-mix(
      in srgb,
      var(--war-color-danger) 22%,
      transparent
    );
  }
  :host([variant='inverse']) {
    --war-spinner-variant-color: var(--war-color-surface);
    --war-spinner-variant-track: color-mix(
      in srgb,
      var(--war-color-surface) 30%,
      transparent
    );
  }
  :host([color='primary']) {
    --war-spinner-variant-color: var(--war-color-primary);
    --war-spinner-variant-track: var(--war-color-border-subtle);
  }
  :host([color='neutral']) {
    --war-spinner-variant-color: var(--war-color-on-surface);
    --war-spinner-variant-track: color-mix(
      in srgb,
      var(--war-color-on-surface) 18%,
      transparent
    );
  }
  :host([color='success']) {
    --war-spinner-variant-color: var(--war-color-success);
    --war-spinner-variant-track: color-mix(
      in srgb,
      var(--war-color-success) 22%,
      transparent
    );
  }
  :host([color='warning']) {
    --war-spinner-variant-color: var(--war-color-warning);
    --war-spinner-variant-track: color-mix(
      in srgb,
      var(--war-color-warning) 22%,
      transparent
    );
  }
  :host([color='danger']) {
    --war-spinner-variant-color: var(--war-color-danger);
    --war-spinner-variant-track: color-mix(
      in srgb,
      var(--war-color-danger) 22%,
      transparent
    );
  }
  :host([color='current']) {
    --war-spinner-variant-color: currentColor;
    --war-spinner-variant-track: color-mix(
      in srgb,
      currentColor 22%,
      transparent
    );
    color: inherit;
  }
`;
