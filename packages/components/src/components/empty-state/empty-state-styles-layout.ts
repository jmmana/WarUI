import { css } from 'lit';

/** Styles (layout) for WarEmptyState. */
export const EMPTY_STATE_LAYOUT_STYLES = css`
      :host {
        display: block;
      }
      :host([hidden]) {
        display: none;
      }
      section {
        text-align: center;
        overflow-wrap: anywhere;
        padding: var(--war-space-md);
      }
      section {
        display: grid;
        gap: var(--war-empty-state-gap, var(--war-space-sm));
        justify-items: center;
      }
      :host([variant='page']) section {
        min-block-size: 65vh;
        min-block-size: 65svh;
        align-content: center;
        padding: var(--war-space-xl);
      }
      :host([variant='inline']) section,
      :host([for='table']) section {
        padding: var(--war-space-sm);
      }
      :host([layout='horizontal']) section {
        grid-template-columns: auto minmax(0, 1fr);
        align-items: center;
      }
      :host([layout='horizontal']) .image {
        grid-row: span 3;
      }
      :host([size='xs']) section,
      :host([size='sm']) section {
        font-size: var(--war-font-size-sm);
        padding: var(--war-space-xs);
      }
      :host([size='lg']) section,
      :host([size='xl']) section {
        font-size: var(--war-font-size-lg);
        padding: var(--war-space-lg);
      }
      :host([align='start']) section {
        justify-items: start;
        text-align: start;
      }
      :host([align='end']) section {
        justify-items: end;
        text-align: end;
      }
      :host([appearance='outlined']) section {
        border-style: dashed;
      }
      .message {
        max-inline-size: var(--war-empty-state-max-width, 65ch);
        text-wrap: pretty;
      }
      :host([sticky]) {
        position: sticky;
        inset-block-start: var(--war-empty-state-sticky-offset, 0px);
      }
      :host([responsive]) {
        container-type: inline-size;
      }
      @container (max-width: 24rem) {
        :host([responsive][layout='horizontal']) section {
          grid-template-columns: minmax(0, 1fr);
        }
        :host([responsive]) .actions {
          flex-direction: column;
        }
        :host([responsive]) svg {
          max-inline-size: 2rem;
        }
      }
      :host([resize-mode='compact']) .compact {
        grid-template-columns: minmax(0, 1fr);
        grid-template-rows: auto;
      }
      :host([resize-mode='compact']) .compact .image {
        grid-row: auto;
      }
      :host([resize-mode='compact']) .compact svg {
        max-inline-size: 1.5rem;
      }
      .loading-announcement {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      .skeleton {
        inline-size: min(18ch, 100%);
        block-size: 1em;
        background: var(--war-color-border-subtle);
        border-radius: var(--war-radius-md);
      }
      :host([transition]) section {
        min-block-size: 7rem;
      }
      :host([transition]) .message,
      :host([transition]) .skeleton,
      :host([transition]) .filled {
        animation: appear 160ms ease-out;
      }
      @keyframes appear {
        from {
          opacity: 0;
        }
        to {
          opacity: 1;
        }
      }
      :host([transition][motion='reduce']) .message,
      :host([transition][motion='reduce']) .skeleton,
      :host([transition][motion='reduce']) .filled {
        animation: none;
      }
      @media (prefers-reduced-motion: reduce) {
        :host([transition]:not([motion='full'])) .message,
        :host([transition]:not([motion='full'])) .skeleton,
        :host([transition]:not([motion='full'])) .filled {
          animation: none;
        }
      }
      section {
        background: var(--war-empty-state-background, var(--war-color-surface));
        color: var(--war-empty-state-color, var(--war-color-on-surface));
        border-color: var(--war-empty-state-border, var(--war-color-border));
        padding: var(
          --war-empty-state-padding,
          var(--war-control-padding-inline, var(--war-space-md))
        );
        border-radius: var(--war-empty-state-radius, 0);
        font-family: var(--war-empty-state-font-family, inherit);
        box-shadow: var(--war-empty-state-elevation, var(--war-elevation-none));
        font-size: var(--war-empty-state-font-size, var(--war-font-size-md));
      }
      :host([appearance]) section {
        background: var(
          --war-empty-state-background,
          var(--war-empty-state-fill)
        );
        color: var(--war-empty-state-color, var(--war-empty-state-text));
        border-color: var(
          --war-empty-state-border,
          var(--war-empty-state-stroke)
        );
      }
      h2 {
        font-weight: var(
          --war-empty-state-font-weight,
          var(--war-font-weight-semibold)
        );
      }
      time {
        font-variant-numeric: tabular-nums;
      }
      .image {
        color: var(
          --war-empty-state-illustration-color,
          var(--war-empty-state-stroke, currentColor)
        );
      }
      :host([density='compact']) section {
        padding: var(--war-empty-state-padding, var(--war-space-xs));
      }
      :host([density='comfortable']) section {
        padding: var(--war-empty-state-padding, var(--war-space-md));
      }
      :host([density='spacious']) section {
        padding: var(--war-empty-state-padding, var(--war-space-xl));
      }
      :host([font-scale='small']) section {
        font-size: var(--war-empty-state-font-size, var(--war-font-size-sm));
      }
      :host([font-scale='large']) section {
        font-size: var(--war-empty-state-font-size, var(--war-font-size-lg));
      }
      :host([theme='high-contrast']) section {
        border: 2px solid var(--war-empty-state-border, var(--war-color-border));
      }
      :host([theme='high-contrast']) :focus-visible {
        outline-width: 3px;
      }
      :host([palette='sequential']) {
        --war-empty-state-palette-art: var(--war-color-primary);
        --war-empty-state-palette-action: var(--war-color-secondary);
      }
      :host([palette='diverging']) {
        --war-empty-state-palette-art: var(--war-color-warning);
        --war-empty-state-palette-action: var(--war-color-info);
      }
      :host([palette='categorical']) {
        --war-empty-state-palette-art: var(--war-color-info);
        --war-empty-state-palette-action: var(--war-color-primary);
      }
      :host([palette]) .image {
        color: var(
          --war-empty-state-illustration-color,
          var(--war-empty-state-palette-art)
        );
      }
      :host([palette]) button {
        border-color: var(--war-empty-state-palette-action);
      }
      :host(:hover) {
        --war-empty-state-hovered: 1;
      }
      :host(:focus-within) {
        --war-empty-state-focused: 1;
      }
      :host([writing-mode='vertical-rl']) section {
        writing-mode: vertical-rl;
      }
      :host([writing-mode='vertical-lr']) section {
        writing-mode: vertical-lr;
      }
      section {
        line-height: var(
          --war-empty-state-line-height,
          var(--war-line-height-normal)
        );
      }
      :host([layout='horizontal']) [dir='rtl'] .image {
        grid-column: 1;
      }
      @media print {
        :host([print-mode='hide']) {
          display: none;
        }
        :host([print-mode='message']) .actions,
        :host([print-mode='message']) .guidance {
          display: none;
        }
      }
      @media print {
        :host([sticky]) {
          position: static;
        }
      }
`;
