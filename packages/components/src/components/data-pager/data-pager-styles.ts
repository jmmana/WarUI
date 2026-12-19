import { css } from 'lit';

/** Layout, buttons, states and screen-reader rules of the data pager. */
export const dataPagerStyles = css`
      :host {
        display: block;
      }
      nav {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--war-data-pager-gap, var(--war-space-sm, 0.5rem));
        font-size: var(--war-font-size-sm);
      }
      nav {
        color: var(--war-data-pager-color, inherit);
        font-family: var(--war-data-pager-font-family, inherit);
        font-size: calc(
          var(--war-font-size-sm, 0.875rem) *
            var(--war-data-pager-font-scale, 1)
        );
      }
      button {
        min-inline-size: var(--war-control-block-size, 2rem);
        min-block-size: var(--war-control-block-size, 2rem);
        border: var(--war-border-width, 1px) solid
          var(--war-data-pager-border, var(--war-color-border));
        border-radius: var(--war-data-pager-radius, var(--war-radius-md));
        background: var(--war-data-pager-background, var(--war-color-surface));
        color: inherit;
        cursor: pointer;
      }
      button:disabled {
        color: var(--war-color-on-disabled);
        cursor: not-allowed;
      }
      .group,
      .pages {
        display: inline-flex;
        align-items: center;
        gap: var(--war-data-pager-gap, var(--war-space-sm, 0.5rem));
      }
      [data-appearance='ghost'] button {
        border-color: transparent;
        background: transparent;
      }
      [data-appearance='segmented'] .group,
      [data-appearance='segmented'] .pages {
        gap: 0;
      }
      [data-appearance='segmented'] button {
        border-radius: 0;
        margin-inline-start: calc(var(--war-border-width, 1px) * -1);
      }
      button[aria-current='page'] {
        background: var(
          --war-data-pager-current-background,
          var(--war-color-primary)
        );
        color: var(--war-data-pager-current-color, var(--war-color-on-primary));
      }
      [aria-invalid='true'] {
        border-color: var(--war-color-danger);
      }
      .spinner {
        inline-size: 1em;
        block-size: 1em;
        border: 2px solid currentColor;
        border-inline-end-color: transparent;
        border-radius: 50%;
        animation: war-pager-spin 0.8s linear infinite;
      }
      .spinner[data-idle] {
        visibility: hidden;
      }
      @media (prefers-reduced-motion: reduce) {
        .spinner {
          animation-duration: 3s;
        }
      }
      @keyframes war-pager-spin {
        to {
          transform: rotate(360deg);
        }
      }
      [part='error'] {
        color: var(--war-color-danger);
      }
      .sentinel {
        inline-size: 1px;
        block-size: 1px;
      }
      [aria-current='page'] {
        font-weight: var(--war-font-weight-semibold);
      }
      :host([size='sm']) button {
        min-inline-size: 1.5rem;
        min-block-size: 1.5rem;
      }
      :host([size='lg']) button {
        min-inline-size: 2.5rem;
        min-block-size: 2.5rem;
      }
      :host([density='compact']) nav,
      :host([density='compact']) .group {
        gap: var(--war-data-pager-gap, 0.125rem);
      }
      :host([density='spacious']) nav,
      :host([density='spacious']) .group {
        gap: var(--war-data-pager-gap, 1rem);
      }
      :host([touch-targets]) :is(button, select, input) {
        min-inline-size: 2.75rem;
        min-block-size: 2.75rem;
      }
      :host([theme='light']) {
        color-scheme: light;
      }
      :host([theme='dark']) {
        color-scheme: dark;
      }
      :host([theme='auto']) {
        color-scheme: light dark;
      }
      :host([theme='dark']) nav {
        background: Canvas;
        color: CanvasText;
      }
      :host([theme='dark']) button:not([aria-current='page']) {
        background: Canvas;
        color: CanvasText;
      }
      :host([theme='high-contrast']) button {
        border: 3px solid CanvasText;
        background: Canvas;
        color: CanvasText;
      }
      :host([theme='high-contrast']) button[aria-current='page'] {
        background: Highlight;
        color: HighlightText;
        text-decoration: underline;
      }
      :host([theme='high-contrast']) :focus-visible {
        outline: 4px solid Highlight;
        outline-offset: 3px;
      }
      :host([palette='sequential']) {
        --war-data-pager-current-background: color-mix(
          in srgb,
          var(--war-color-primary) 70%,
          CanvasText
        );
      }
      :host([palette='diverging']) {
        --war-data-pager-current-background: var(--war-color-info);
        --war-data-pager-border: var(--war-color-warning);
      }
      :host([palette='categorical']) {
        --war-data-pager-current-background: var(--war-color-success);
        --war-data-pager-border: var(--war-color-success);
      }
      :host([motion='reduce']) .spinner {
        animation: none;
      }
      :host([motion='full']) .spinner {
        animation-duration: 0.8s;
      }
      @media (forced-colors: active) {
        button {
          border-color: ButtonText;
        }
        button[aria-current='page'] {
          forced-color-adjust: none;
          background: Highlight;
          color: HighlightText;
        }
        button:disabled {
          border-color: GrayText;
          color: GrayText;
        }
      }
      [data-bidi='isolate'] span {
        unicode-bidi: isolate;
      }
      [data-bidi='plaintext'] span {
        unicode-bidi: plaintext;
      }
      :host([writing-mode='vertical-rl']) nav {
        writing-mode: vertical-rl;
      }
      :host([writing-mode='vertical-lr']) nav {
        writing-mode: vertical-lr;
      }
      :host([lazy-parts]) {
        content-visibility: auto;
        contain-intrinsic-block-size: auto 3rem;
      }
      [part='tooltip'] {
        padding: var(--war-space-xs, 0.25rem);
        border: var(--war-border-width, 1px) solid var(--war-color-border);
        border-radius: var(--war-radius-md);
        background: var(--war-color-surface);
      }
      .live {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
`;
