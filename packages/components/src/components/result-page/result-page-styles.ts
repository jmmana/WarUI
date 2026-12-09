import { css } from 'lit';

const on = css`:host(:not([unstyled]))`;

export const resultPageStyles = css`
  :host {
    display: block;
    inline-size: 100%;
    min-inline-size: 0;
    container-type: inline-size;
    contain-intrinsic-inline-size: var(--war-resu-intrinsic-width, 36rem);
  }
  :host([hidden]) {
    display: none;
  }
  .sr {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  [hidden] {
    display: none !important;
  }

  ${on} {
    color: var(--war-resu-color, var(--war-color-on-surface));
    font-family: var(--war-resu-font-family, var(--war-font-family));
    --_pad: var(--war-resu-padding, 2rem);
    --_gap: var(--war-resu-gap, 0.75rem);
    --_icon: var(--war-resu-icon-size, 4rem);
  }
  ${on} .base {
    --_tone: var(
      --war-resu-info-color,
      var(--war-color-info, var(--war-color-primary))
    );
  }
  :host([data-status='success']:not([unstyled])) .base {
    --_tone: var(
      --war-resu-success-color,
      var(--war-color-success, var(--war-color-primary))
    );
  }
  :host([data-status='warning']:not([unstyled])) .base {
    --_tone: var(
      --war-resu-warning-color,
      var(--war-color-warning, var(--war-color-primary))
    );
  }
  :host([data-status='error']:not([unstyled])) .base {
    --_tone: var(
      --war-resu-error-color,
      var(--war-color-danger, var(--war-color-primary))
    );
  }
  :host([data-density='compact']:not([unstyled])) {
    --_pad: var(--war-resu-padding, 1rem);
    --_gap: var(--war-resu-gap, 0.375rem);
    --_icon: var(--war-resu-icon-size, 3rem);
  }
  :host([data-density='spacious']:not([unstyled])) {
    --_pad: var(--war-resu-padding, 3rem);
    --_gap: var(--war-resu-gap, 1.25rem);
    --_icon: var(--war-resu-icon-size, 5rem);
  }
  :host([full-page]:not([unstyled])) {
    display: grid;
    align-items: safe center;
    min-block-size: var(--war-resu-full-height, 100dvh);
  }
  ${on} .base {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--_gap);
    padding: var(--_pad);
    text-align: center;
    background: var(--war-resu-background, transparent);
    overflow-wrap: anywhere;
  }
  ${on} .icon {
    display: grid;
    place-items: center;
    flex: none;
    inline-size: var(--_icon);
    block-size: var(--_icon);
    font-size: calc(var(--_icon) * 0.7);
    line-height: 1;
    color: var(--_tone);
  }
  ${on} .icon svg,
  ${on} .icon ::slotted(*) {
    inline-size: 100%;
    block-size: 100%;
  }
  ${on} .content {
    display: flex;
    flex-direction: column;
    align-items: inherit;
    gap: var(--_gap);
    min-inline-size: 0;
    inline-size: 100%;
  }
  ${on} .message {
    display: flex;
    flex-direction: column;
    align-items: inherit;
    gap: var(--_gap);
    max-inline-size: var(--war-resu-max-width, 36rem);
  }
  ${on} .heading {
    margin: 0;
    font-size: var(--war-resu-heading-size, 1.5rem);
    line-height: 1.3;
  }
  ${on} .subtitle {
    margin: 0;
    color: var(
      --war-resu-subtitle-color,
      var(--war-color-on-surface-subtle, var(--war-color-on-surface))
    );
  }
  ${on} .code-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
  }
  ${on} .code {
    padding: 0.125rem 0.5rem;
    border: 1px solid var(--_tone);
    border-radius: var(--war-resu-code-radius, 0.375rem);
    font-family: var(--war-resu-mono-font, ui-monospace, monospace);
    font-size: 0.875rem;
  }
  ${on} button,
  ${on} a.action {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    min-block-size: var(--war-resu-target-size, 44px);
    min-inline-size: var(--war-resu-target-size, 44px);
    padding: 0.5rem 1rem;
    border: 1px solid var(--war-resu-action-border, var(--war-color-border));
    border-radius: var(--war-resu-action-radius, 0.5rem);
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
    font: inherit;
    text-decoration: none;
    cursor: pointer;
  }
  ${on} .action[data-variant='primary'] {
    border-color: var(--war-resu-primary-bg, var(--war-color-primary));
    background: var(--war-resu-primary-bg, var(--war-color-primary));
    color: var(--war-resu-primary-color, var(--war-color-on-primary));
  }
  ${on} .action[data-variant='ghost'] {
    border-color: transparent;
    background: transparent;
    color: var(--war-color-primary);
  }
  ${on} button:disabled,
  ${on} .action[aria-disabled='true'] {
    cursor: not-allowed;
    opacity: 0.6;
  }
  ${on} .spinner {
    inline-size: 1em;
    block-size: 1em;
    border: 2px solid currentColor;
    border-block-start-color: transparent;
    border-radius: 50%;
    animation: war-resu-spin 0.8s linear infinite;
  }
  @keyframes war-resu-spin {
    to {
      transform: rotate(1turn);
    }
  }
  ${on} .actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    align-self: stretch;
    gap: var(--_gap);
  }
  :host([actions-align='start']:not([unstyled])) .actions {
    justify-content: flex-start;
  }
  :host([actions-align='end']:not([unstyled])) .actions {
    justify-content: flex-end;
  }
  :host([actions-align='stretch']:not([unstyled])) .actions > * {
    flex: 1 1 8rem;
  }
  ${on} dl {
    display: grid;
    grid-template-columns: auto auto;
    gap: 0.25rem 1rem;
    margin: 0;
    text-align: start;
  }
  ${on} dt {
    color: var(--war-color-on-surface-subtle, var(--war-color-on-surface));
  }
  ${on} dd {
    margin: 0;
  }
  ${on} pre {
    align-self: stretch;
    max-block-size: var(--war-resu-details-height, 16rem);
    margin: 0;
    padding: 0.75rem;
    overflow: auto;
    border: 1px solid var(--war-color-border-subtle, var(--war-color-border));
    border-radius: 0.5rem;
    font-family: var(--war-resu-mono-font, ui-monospace, monospace);
    font-size: 0.8125rem;
    text-align: left;
    white-space: pre-wrap;
  }

  :host([layout='compact']:not([unstyled])) .base {
    --_icon: var(--war-resu-icon-size, 2.5rem);
    padding: var(--war-resu-padding, 0.75rem);
  }
  :host([layout='compact']:not([unstyled])) .heading {
    font-size: var(--war-resu-heading-size, 1.125rem);
  }
  :host([variant='card']:not([unstyled])) .base {
    border: 1px solid var(--war-color-border-subtle, var(--war-color-border));
    border-radius: var(--war-resu-radius, 0.75rem);
    background: var(--war-resu-background, var(--war-color-surface));
    box-shadow: var(
      --war-resu-shadow,
      0 1px 3px color-mix(in srgb, currentColor 15%, transparent)
    );
  }
  :host([variant='banner']:not([unstyled])) .base {
    --_icon: var(--war-resu-icon-size, 2rem);
    flex-direction: row;
    align-items: flex-start;
    padding: var(--war-resu-padding, 1rem);
    border-inline-start: 4px solid var(--_tone);
    background: var(--war-resu-background, var(--war-color-surface));
    text-align: start;
  }
  :host([variant='banner']:not([unstyled])) .content,
  :host([variant='banner']:not([unstyled])) .message {
    align-items: flex-start;
  }
  :host([variant='banner']:not([unstyled])) .actions {
    justify-content: flex-start;
  }
  :host([variant='banner']:not([unstyled])) .heading {
    font-size: var(--war-resu-heading-size, 1.125rem);
  }

  @container (max-width: 30rem) {
    .base {
      padding-inline: min(1rem, 4cqi);
    }
    .actions {
      flex-direction: column;
      align-items: stretch;
    }
    .actions > * {
      flex: none !important;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .spinner {
      animation: none !important;
    }
  }
  @media (forced-colors: active) {
    ${on} .icon,
    ${on} .code {
      color: CanvasText;
      border-color: CanvasText;
    }
    ${on} button,
    ${on} a.action {
      border-color: ButtonText;
    }
  }
  @media print {
    .actions,
    .copy,
    .details-toggle {
      display: none !important;
    }
    ${on} pre.details[hidden] {
      display: block !important;
    }
    ${on} pre.details {
      max-block-size: none;
    }
    ${on} .base {
      box-shadow: none;
      break-inside: avoid;
    }
  }
`;
