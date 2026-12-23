import { css } from 'lit';

/** Chips, meta summary, finder, overlay, variant/size, motion, and high-contrast styles. */
export const searchBoxLayoutStyles = css`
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
`;
