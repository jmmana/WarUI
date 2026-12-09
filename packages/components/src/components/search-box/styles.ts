import { css } from 'lit';
import { WarElement } from '../../base/war-element.js';

export const searchBoxStyles = [
  WarElement.styles,
  css`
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
    .chips,
    .meta {
      display: flex;
      flex-wrap: wrap;
      gap: var(--war-space-xs, 4px);
      align-items: center;
      margin-block-start: var(--war-space-xs, 4px);
    }
    .chip {
      display: inline-flex;
      align-items: center;
      gap: 0.25em;
      min-block-size: 0;
      padding: 0.1em 0.25em 0.1em 0.6em;
      border-radius: 999px;
    }
    .chip button {
      min-block-size: 0;
      min-inline-size: 0;
      border: 0;
      padding: 0 0.4em;
      background: transparent;
    }
    .find {
      display: flex;
      align-items: center;
      gap: var(--war-space-xs, 4px);
    }
    .sr {
      position: absolute;
      inline-size: 1px;
      block-size: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }
    .backdrop {
      position: fixed;
      inset: 0;
      background: var(
        --war-color-backdrop,
        color-mix(in srgb, CanvasText 40%, transparent)
      );
    }
    :host([mode='overlay'][open]) .panel,
    :host([mode='palette'][open]) .panel {
      position: fixed;
      inset-block-start: 15vh;
      inset-inline: 0;
      margin-inline: auto;
      inline-size: min(36rem, 92vw);
      z-index: calc(var(--war-search-box-z-index, 10) + 1);
      padding: 0.75em;
      background: var(--war-color-surface, Canvas);
      border-radius: var(--_radius);
      box-shadow: var(
        --war-shadow-lg,
        0 8px 24px color-mix(in srgb, CanvasText 30%, transparent)
      );
    }
    :host([mode='palette']) .popup {
      position: static;
      box-shadow: none;
    }
    kbd {
      font: inherit;
      font-size: 0.8em;
      padding: 0 0.35em;
      border: 1px solid var(--_border);
      border-radius: 3px;
    }
    .tool {
      position: relative;
      display: inline-flex;
    }
    .tooltip {
      position: absolute;
      inset-block-end: 100%;
      inset-inline-end: 0;
      z-index: var(--war-search-box-z-index, 10);
      white-space: nowrap;
      padding: 0.2em 0.5em;
      background: var(--war-color-surface, Canvas);
      border: 1px solid var(--_border);
      border-radius: var(--_radius);
    }
    button[aria-pressed='true'] {
      background: var(--war-color-primary-container, Highlight);
      color: var(--war-color-on-primary-container, HighlightText);
    }
    .badge {
      align-self: center;
      padding: 0 0.5em;
      border-radius: 999px;
      background: var(--war-color-primary, Highlight);
      color: var(--war-color-on-primary, HighlightText);
      font-size: 0.8em;
    }
    ol.chips {
      list-style: none;
      padding: 0;
    }
    li.chip {
      border: 1px solid var(--_border);
    }
    [part='image-preview'] {
      max-block-size: 3rem;
      max-inline-size: 6rem;
    }
    .builder {
      border: 1px solid var(--_border);
      border-radius: var(--_radius);
    }
    .builder input {
      background: var(--_bg);
    }
    pre {
      max-block-size: 12rem;
      overflow: auto;
      font-size: 0.8em;
    }
    .marker {
      margin-inline-end: 0.35em;
      color: var(--war-color-primary, CanvasText);
    }
    :host([palette='sequential']) .marker[data-slot='1'] {
      opacity: 0.8;
    }
    :host([palette='sequential']) .marker[data-slot='2'] {
      opacity: 0.65;
    }
    :host([palette='sequential']) .marker[data-slot='3'] {
      opacity: 0.5;
    }
    :host([palette='categorical']) .marker[data-slot='1'] {
      color: var(--war-color-success, CanvasText);
    }
    :host([palette='categorical']) .marker[data-slot='2'] {
      color: var(--war-color-warning, CanvasText);
    }
    :host([palette='categorical']) .marker[data-slot='3'] {
      color: var(--war-color-danger, CanvasText);
    }
    :host([palette='diverging']) .marker[data-slot='0'] {
      color: var(--war-color-danger, CanvasText);
    }
    :host([palette='diverging']) .marker[data-slot='1'] {
      color: var(--war-color-on-surface-subtle, GrayText);
    }
    :host([writing-mode='vertical-rl']) label,
    :host([writing-mode='vertical-rl']) .group {
      writing-mode: vertical-rl;
    }
    :host([writing-mode='vertical-lr']) label,
    :host([writing-mode='vertical-lr']) .group {
      writing-mode: vertical-lr;
    }
    label,
    .option,
    input {
      line-height: var(--war-search-box-line-height, 1.6);
    }
    :host([theme='high-contrast']) {
      --_border: CanvasText;
      --_bg: Canvas;
      color: CanvasText;
    }
    :host([theme='high-contrast']) input,
    :host([theme='high-contrast']) button,
    :host([theme='high-contrast']) select,
    :host([theme='high-contrast']) .popup {
      border: 2px solid CanvasText;
      background: Canvas;
      color: CanvasText;
    }
    :host([theme='high-contrast']) :focus-visible {
      outline: 4px solid Highlight;
    }
    :host([theme='high-contrast']) .option[aria-selected='true'] {
      background: Highlight;
      color: HighlightText;
      text-decoration: underline;
    }
    :host([theme='high-contrast']) .marker {
      color: CanvasText;
      opacity: 1;
    }
    :host([animated]) .option {
      animation: appear 0.15s ease-out;
    }
    @keyframes appear {
      from {
        opacity: 0;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      :host([animated]:not([motion='full'])) .option {
        animation: none;
      }
      :host([motion='full']) .busy::before {
        animation: spin 0.8s linear infinite;
      }
    }
    :host([motion='reduce']) .busy::before,
    :host([motion='reduce']) .option {
      animation: none;
    }
    @media (forced-colors: active) {
      button[aria-pressed='true'],
      .badge {
        border: 2px solid Highlight;
      }
      .option[aria-selected='true'] {
        outline: 2px solid Highlight;
        forced-color-adjust: none;
        background: Highlight;
        color: HighlightText;
      }
    }
  `,
];
