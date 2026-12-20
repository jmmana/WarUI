import { css } from 'lit';

/** Styles of the pivot grid: focus, selection and conditional formatting. */
export const pivotGridStateStyles = css`
    .a11y-live {
      position: absolute;
      inline-size: 1px;
      block-size: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }
    .a11y-menu {
      position: absolute;
      z-index: 20;
      margin: 0;
      padding: 0.25rem;
      list-style: none;
      background: var(--war-pivot-menu-bg, Canvas);
      color: var(--war-pivot-menu-fg, CanvasText);
      border: 1px solid currentColor;
    }
    .a11y-menu button {
      display: block;
      inline-size: 100%;
      text-align: start;
      min-block-size: 24px;
    }
    :host([data-density='compact']) .toggle,
    :host([data-density='compact']) .resize-handle {
      min-inline-size: 24px;
      min-block-size: 24px;
    }
    :host([data-density='standard']) .toggle {
      min-inline-size: 32px;
      min-block-size: 32px;
    }
    :host([data-density='comfortable']) .toggle {
      min-inline-size: 40px;
      min-block-size: 40px;
    }
    :host([data-reduced-motion]) *,
    :host([data-reduced-motion]) *::before {
      animation: none !important;
      transition: none !important;
      scroll-behavior: auto !important;
    }
    th:focus-visible,
    td:focus-visible {
      outline: var(--war-focus-ring-width, 2px) solid
        var(--war-focus-ring-color, Highlight);
      outline-offset: calc(
        -1 *
          var(--war-focus-ring-width, 2px) - var(--war-focus-ring-offset, 0px)
      );
    }
    :host([data-focus-always]) th:focus,
    :host([data-focus-always]) td:focus {
      outline: var(--war-focus-ring-width, 2px) solid
        var(--war-focus-ring-color, Highlight);
      outline-offset: calc(-1 * var(--war-focus-ring-width, 2px));
    }
    .scroller {
      scroll-padding-block-start: var(--war-pivot-scroll-padding, 3rem);
      scroll-padding-inline-start: var(--war-pivot-scroll-padding-inline, 6rem);
    }
    .live {
      position: absolute;
      inline-size: 1px;
      block-size: 1px;
      overflow: hidden;
      clip-path: inset(50%);
    }
    .cf-pattern-0 {
      background-image: repeating-linear-gradient(
        45deg,
        color-mix(in srgb, var(--_text) 55%, transparent) 0 2px,
        transparent 2px 6px
      );
    }
    .cf-pattern-1 {
      background-image: repeating-linear-gradient(
        135deg,
        color-mix(in srgb, var(--_text) 55%, transparent) 0 2px,
        transparent 2px 6px
      );
    }
    .cf-pattern-2 {
      background-image: radial-gradient(
        color-mix(in srgb, var(--_text) 55%, transparent) 1px,
        transparent 1.5px
      );
      background-size: 6px 6px;
    }
    .cf-pattern-3 {
      background-image: repeating-linear-gradient(
        0deg,
        color-mix(in srgb, var(--_text) 55%, transparent) 0 2px,
        transparent 2px 6px
      );
    }
    @media (forced-colors: active) {
      td:focus-visible,
      th:focus-visible,
      :host([data-focus-always]) td:focus,
      :host([data-focus-always]) th:focus {
        outline: 2px solid Highlight;
      }
      td[data-selected],
      td[data-active] {
        background: Highlight;
        color: HighlightText;
        forced-color-adjust: none;
      }
      tr[data-kind='subtotal'] > *,
      tr[data-kind='grand'] > * {
        font-weight: 700;
        border-block-start: 2px solid CanvasText;
      }
      .toggle svg,
      .toggle {
        color: ButtonText;
        forced-color-adjust: auto;
      }
      :host([data-preserve-colors]) td[data-rules],
      :host([data-preserve-colors]) td.has-bar {
        forced-color-adjust: none;
        color: CanvasText;
        background-color: Canvas;
      }
      td[data-rules] {
        border-inline-start: 3px double CanvasText;
      }
    }
    td[data-selected] {
      background-image: linear-gradient(
        color-mix(in srgb, var(--_accent) 22%, transparent),
        color-mix(in srgb, var(--_accent) 22%, transparent)
      );
    }
    td[data-active] {
      outline: 2px solid var(--_accent);
      outline-offset: -2px;
    }
    td[data-flash] {
      outline: 2px dashed var(--_accent);
      outline-offset: -2px;
    }
    @media (prefers-reduced-motion: no-preference) {
      td[data-flash] {
        animation: pivot-flash 0.8s ease-out;
      }
    }
`;
