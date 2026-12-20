import { css } from 'lit';

/** Styles (layout) for WarBackdrop. */
export const BACKDROP_LAYOUT_STYLES = css`
      :host {
        display: contents;
      }
      [part='base'] {
        display: none;
        position: fixed;
        inset: 0;
        overflow: hidden;
        overscroll-behavior: contain;
      }
      [part='base'].through,
      [part='base'].through [part='dim'] {
        pointer-events: none;
      }
      [part='base'].through .close {
        pointer-events: auto;
      }
      [part='base'].align-start [part='content'] {
        justify-items: start;
      }
      [part='base'].align-end [part='content'] {
        justify-items: end;
      }
      [part='base'].align-top [part='content'] {
        align-content: start;
      }
      [part='base'].align-bottom [part='content'] {
        align-content: end;
      }
      [part='content'] {
        overflow: auto;
        overscroll-behavior: contain;
      }
      button:focus-visible {
        outline: var(--war-focus-ring-width, 2px) solid
          var(--war-color-focus-ring, currentColor);
        outline-offset: 2px;
      }
      .hint {
        position: absolute;
        z-index: 2;
        padding: var(--war-space-xs) var(--war-space-sm);
        border-radius: var(--war-radius-sm);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        font-size: var(--war-font-size-sm);
        pointer-events: none;
      }
      .hint[hidden] {
        display: none;
      }
      .hint.top-end {
        inset-block-start: 3rem;
        inset-inline-end: 0.5rem;
      }
      .hint.top-start {
        inset-block-start: 3rem;
        inset-inline-start: 0.5rem;
      }
      .hint.bottom-end {
        inset-block-end: 3rem;
        inset-inline-end: 0.5rem;
      }
      .hint.bottom-start {
        inset-block-end: 3rem;
        inset-inline-start: 0.5rem;
      }
      [part='text-alt']:not(.sr) {
        position: absolute;
        inset-block-start: 0.5rem;
        inset-inline-start: 0.5rem;
        color: var(--war-backdrop-foreground, var(--war-color-surface));
      }
      :host([motion='reduce']) *,
      :host([motion='reduce']) *::before {
        animation: none !important;
        transition: none !important;
      }
      @media (pointer: coarse) {
        [part='status'] button,
        [part='tour'] button,
        .close {
          min-inline-size: 2.75rem;
          min-block-size: 2.75rem;
        }
      }
      @media (forced-colors: active) {
        [part='status'] button,
        [part='tour'] button,
        .close {
          border: 2px solid ButtonText;
          background: ButtonFace;
          color: ButtonText;
        }
        button:focus-visible {
          outline: 3px solid Highlight;
          outline-offset: 3px;
        }
        [part='tour'],
        .hint {
          border: 1px solid CanvasText;
          background: Canvas;
          color: CanvasText;
        }
        [part='progress'] {
          border: 1px solid CanvasText;
        }
        [part='steps'] li[aria-current='step'] {
          text-decoration: underline;
        }
      }
      .close {
        position: absolute;
        z-index: 1;
        inline-size: 2rem;
        block-size: 2rem;
        border: 0;
        border-radius: 50%;
        cursor: pointer;
        font-size: 1.25rem;
      }
      .close.top-end {
        inset-block-start: 0.5rem;
        inset-inline-end: 0.5rem;
      }
      .close.top-start {
        inset-block-start: 0.5rem;
        inset-inline-start: 0.5rem;
      }
      .close.bottom-end {
        inset-block-end: 0.5rem;
        inset-inline-end: 0.5rem;
      }
      .close.bottom-start {
        inset-block-end: 0.5rem;
        inset-inline-start: 0.5rem;
      }
      [part='status'] {
        position: absolute;
        inset: 0;
        display: grid;
        place-content: center;
        justify-items: center;
        gap: var(--war-backdrop-gap, var(--_gap, var(--war-space-sm)));
        font-family: var(--war-backdrop-font-family, inherit);
        font-size: var(--war-backdrop-font-size, var(--_font, inherit));
        font-weight: var(--war-backdrop-font-weight, inherit);
        font-variant-numeric: var(--war-backdrop-number-variant, tabular-nums);
        color: var(--war-backdrop-foreground, var(--war-color-surface));
        pointer-events: none;
        text-align: center;
      }
      [part='status'] button {
        pointer-events: auto;
        cursor: pointer;
      }
      [part='spinner'] {
        inline-size: var(--war-backdrop-spinner-size, 2rem);
        block-size: var(--war-backdrop-spinner-size, 2rem);
        border: 3px solid var(--war-backdrop-spinner-color, currentColor);
        border-inline-end-color: transparent;
        border-radius: 50%;
        animation: war-backdrop-spin 0.8s linear infinite;
      }
      @keyframes war-backdrop-spin {
        to {
          transform: rotate(360deg);
        }
      }
      [part='success'] {
        font-size: 2rem;
      }
      [part='detail'] {
        font-size: 0.85em;
        opacity: 0.8;
      }
      :host([density='compact']) {
        --_gap: var(--war-space-xs);
        --_pad: var(--war-space-sm);
      }
      :host([density='spacious']) {
        --_gap: var(--war-space-md);
        --_pad: var(--war-space-lg);
      }
      :host([size='sm']) {
        --_font: var(--war-font-size-sm);
      }
      :host([size='lg']) {
        --_font: var(--war-font-size-lg);
      }
      :host([data-war-theme='high-contrast']) [part='dim'] {
        background-image: repeating-linear-gradient(
          45deg,
          var(--war-backdrop-foreground, CanvasText) 0 1px,
          transparent 1px var(--war-backdrop-pattern-size, 8px)
        );
      }
      :host([data-war-theme='high-contrast']) button,
      :host([data-war-theme='high-contrast']) [part='tour'] {
        border: 2px solid var(--war-backdrop-foreground, CanvasText);
      }
      :host([data-war-theme='high-contrast']) button:focus-visible {
        outline-width: 3px;
        outline-offset: 3px;
      }
      [part='status'],
      [part='tour'],
      [part='hint'] {
        writing-mode: var(--_writing-mode, horizontal-tb);
        line-height: var(--war-backdrop-line-height, 1.5);
        overflow-wrap: anywhere;
      }
      :host([writing-mode='vertical-rl']) {
        --_writing-mode: vertical-rl;
      }
      :host([writing-mode='vertical-lr']) {
        --_writing-mode: vertical-lr;
      }
      [part='message'],
      [part='detail'],
      [part='eta'],
      [part='amount'],
      [part='pending'] {
        unicode-bidi: isolate;
        text-align: start;
      }
      :host(:dir(rtl)) .edge-start [part='content'] {
        animation-name: war-backdrop-edge-end;
      }
      :host(:dir(rtl)) .edge-end [part='content'] {
        animation-name: war-backdrop-edge-start;
      }
      [part='progress'] {
        position: relative;
        display: block;
        inline-size: min(16rem, 80%);
        block-size: var(--war-backdrop-progress-size, 0.5rem);
        border-radius: 999px;
        background: var(--war-backdrop-track, var(--war-color-surface-variant));
        overflow: hidden;
      }
`;
