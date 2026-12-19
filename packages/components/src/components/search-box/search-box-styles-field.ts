import { css } from 'lit';

/** Host, controls, input, clear/submit buttons, and suggestion popup styles for WarSearchBox. */
export const searchBoxFieldStyles = css`
    :host {
      display: inline-block;
      position: relative;
      max-inline-size: 100%;
      --_pad: var(--war-search-box-padding, 0.4em 0.55em);
      --_height: var(--war-search-box-min-height, 44px);
      --_radius: var(--war-search-box-radius, var(--war-radius-sm, 4px));
      --_border: var(
        --war-search-box-border,
        var(--war-color-border, GrayText)
      );
      --_bg: var(--war-search-box-background, var(--war-color-surface, Canvas));
      font-size: var(--war-search-box-font-size, 1em);
    }
    :host([size='sm']) {
      --_height: 32px;
      --_pad: 0.25em 0.45em;
      font-size: 0.875em;
    }
    :host([size='lg']) {
      --_height: 56px;
      --_pad: 0.6em 0.8em;
      font-size: 1.125em;
    }
    :host([hidden]) {
      display: none;
    }
    .root {
      position: relative;
    }
    label {
      display: block;
    }
    .controls {
      display: flex;
      gap: var(--war-space-xs, 4px);
      align-items: stretch;
    }
    .field {
      position: relative;
      display: flex;
      flex: 1;
      min-inline-size: 0;
    }
    input,
    button,
    select {
      font: inherit;
      color: inherit;
      background: var(--_bg);
      border: 1px solid var(--_border);
      border-radius: var(--_radius);
      padding: var(--_pad);
      min-block-size: var(--_height);
    }
    input {
      flex: 1;
      min-inline-size: 0;
      position: relative;
      background: transparent;
    }
    .field::before {
      content: '';
      position: absolute;
      inset: 0;
      background: var(--_bg);
      border-radius: var(--_radius);
    }
    .ghost {
      position: absolute;
      inset-block: 0;
      inset-inline: calc(1px + 0.55em);
      display: flex;
      align-items: center;
      color: var(--war-color-on-disabled, GrayText);
      white-space: pre;
      overflow: hidden;
      pointer-events: none;
    }
    .ghost span {
      visibility: hidden;
    }
    :host([variant='filled']) {
      --_bg: var(
        --war-search-box-background,
        var(--war-color-surface-subtle, Canvas)
      );
    }
    :host([variant='filled']) input,
    :host([variant='filled']) button,
    :host([variant='filled']) select {
      border-color: transparent;
    }
    :host([variant='underline']) input,
    :host([variant='underline']) button,
    :host([variant='underline']) select {
      border-width: 0 0 2px;
      border-radius: 0;
    }
    input::-webkit-search-cancel-button {
      display: none;
    }
    button {
      min-inline-size: var(--_height);
      cursor: pointer;
    }
    button:disabled,
    input:disabled {
      color: var(--war-color-on-disabled, GrayText);
      cursor: not-allowed;
    }
    .busy {
      align-self: center;
      color: var(--war-color-on-disabled, GrayText);
    }
    .busy::before {
      content: '';
      display: inline-block;
      inline-size: 1em;
      block-size: 1em;
      border: 2px solid currentcolor;
      border-inline-end-color: transparent;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
      vertical-align: -0.15em;
    }
    @keyframes spin {
      to {
        transform: rotate(360deg);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .busy::before {
        animation: none;
      }
    }
    .hint,
    .summary,
    .did-you-mean {
      margin-block-start: var(--war-space-xs, 4px);
      font-size: 0.875em;
      color: var(--war-color-on-disabled, GrayText);
    }
    .popup {
      position: absolute;
      inset-inline: 0;
      z-index: var(--war-search-box-z-index, 10);
      margin: 2px 0 0;
      padding: var(--war-space-xs, 4px) 0;
      list-style: none;
      max-block-size: var(--war-search-box-popup-max-height, 16rem);
      overflow: auto;
      background: var(--war-color-surface, Canvas);
      border: 1px solid var(--_border);
      border-radius: var(--_radius);
      box-shadow: var(
        --war-shadow-md,
        0 4px 12px color-mix(in srgb, CanvasText 20%, transparent)
      );
    }
    :host([popup='top']) .popup {
      inset-block-end: 100%;
      margin: 0 0 2px;
    }
    .group {
      padding: 0.35em 0.75em 0.15em;
      font-size: 0.75em;
      font-weight: 600;
      text-transform: uppercase;
      color: var(--war-color-on-disabled, GrayText);
    }
    .option {
      display: flex;
      gap: 0.5em;
      justify-content: space-between;
      align-items: center;
      padding: 0.45em 0.75em;
      cursor: pointer;
    }
    .option[aria-selected='true'],
    .option:hover {
      background: var(--war-color-primary, Highlight);
      color: var(--war-color-on-primary, HighlightText);
    }
    .option .detail {
      font-size: 0.85em;
      opacity: 0.75;
    }
    .option .remove {
      min-block-size: 0;
      min-inline-size: 0;
      padding: 0 0.4em;
      border: 0;
      background: transparent;
    }
    mark {
      background: transparent;
      color: inherit;
      font-weight: 700;
      text-decoration: underline;
    }
    .state {
      padding: 0.5em 0.75em;
      color: var(--war-color-on-disabled, GrayText);
    }
    .state[role='alert'] {
      color: var(--war-color-on-danger, inherit);
    }
`;
