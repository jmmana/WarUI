import { css } from 'lit';

/** messages actions rules of the spinner component. */
export const SPINNER_MESSAGES_ACTIONS_STYLES = css`
  .mark {
    inline-size: var(--war-spinner-size);
    block-size: var(--war-spinner-size);
    fill: none;
    stroke: currentColor;
    stroke-width: 2.5;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .message {
    font-size: var(--war-spinner-label-size, var(--war-font-size-sm));
    color: var(--war-spinner-label-color, var(--war-color-on-surface));
    overflow-wrap: anywhere;
  }
  .message:empty {
    display: none;
  }
  .eta {
    font-size: var(--war-font-size-xs, 0.75rem);
    font-variant-numeric: tabular-nums;
    color: var(--war-color-on-surface-muted, var(--war-color-on-surface));
  }
  .with-tip {
    display: inline-flex;
    flex-direction: column;
    align-items: center;
    gap: var(--war-space-xs);
    max-inline-size: 100%;
  }
  .tip {
    font-family: var(--war-spinner-label-font, var(--war-font-sans, inherit));
    font-size: var(--war-spinner-label-size, var(--war-font-size-sm));
    color: var(--war-color-on-surface-muted, var(--war-color-on-surface));
    overflow-wrap: anywhere;
    max-inline-size: 100%;
    text-align: center;
    line-height: 1.35;
    animation: war-spinner-tip-fade var(--war-duration-normal, 250ms) ease;
  }
  .tip:is(:lang(ar), :lang(he), :lang(ja), :lang(zh), :lang(ko)) {
    line-height: 1.55;
  }
  @keyframes war-spinner-tip-fade {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }
  .retry,
  .cancel {
    font: inherit;
    font-size: var(--war-font-size-sm);
    padding-block: var(--war-space-xs);
    padding-inline: var(--war-space-sm);
    color: var(--war-color-on-surface);
    background: var(--war-color-surface);
    border: var(--war-border-width) solid var(--war-color-border-subtle);
    border-radius: var(--war-radius-md);
    cursor: pointer;
  }
  .cancel {
    min-inline-size: 44px;
    min-block-size: 44px;
    max-inline-size: 100%;
    margin-inline-start: var(--war-space-xs);
    overflow-wrap: anywhere;
  }
  :host([data-idle]:not([data-layer]):not([button-mode][data-wrapped])) {
    display: none !important;
  }
  :host([button-mode]) {
    --war-spinner-size: 1em;
    vertical-align: middle;
    min-inline-size: 0;
    max-inline-size: 100%;
  }
  :host([button-mode]:not([color]):not([variant='neutral']):not([variant='success']):not([variant='warning']):not([variant='danger']):not([variant='inverse'])) {
    --war-spinner-variant-color: currentColor;
    --war-spinner-variant-track: color-mix(in srgb, currentColor 22%, transparent);
    color: inherit;
  }
  .button-wrap {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--war-spinner-gap, var(--war-space-xs));
    min-inline-size: 0;
    max-inline-size: 100%;
  }
  .button-spinner[hidden],
  .button-content[hidden] {
    display: none;
  }
  .button-label {
    min-inline-size: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;
