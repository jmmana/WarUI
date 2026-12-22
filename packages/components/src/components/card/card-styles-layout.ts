import { css } from 'lit';

/** Layout styles for WarCard. */
export const CARD_LAYOUT_STYLES = css`
      .head {
        display: flex;
        gap: var(--war-space-sm);
        align-items: flex-start;
      }
      .titles {
        flex: 1;
        min-width: 0;
      }
      [part~='title'] {
        font-weight: var(
          --war-card-title-weight,
          var(--war-font-weight-semibold, 600)
        );
        font-size: var(--war-card-title-size, var(--war-font-size-lg));
      }
      [part~='subtitle'],
      [part~='meta'] {
        color: var(
          --war-card-subtitle-color,
          var(--war-color-on-surface-subtle)
        );
        font-size: var(--war-font-size-sm);
      }
      [part~='toggle'] {
        flex: none;
        font: inherit;
        color: inherit;
        background: transparent;
        border: 1px solid var(--war-color-border-subtle);
        border-radius: var(--war-radius-sm);
        min-width: 2rem;
        min-height: 2rem;
        cursor: pointer;
      }
      [part~='toggle'] span {
        display: inline-block;
        transition: transform var(--war-card-duration, 0.15s)
          var(--war-card-easing, ease);
      }
      [part~='toggle'][aria-expanded='true'] span {
        transform: rotate(180deg);
      }
      [part~='footer'] {
        color: var(
          --war-card-subtitle-color,
          var(--war-color-on-surface-subtle)
        );
      }
      [part~='actions'] {
        display: flex;
        flex-wrap: wrap;
        gap: var(--war-card-gap, var(--_d-gap, var(--war-space-sm)));
        justify-content: var(--_ja-actions, flex-end);
      }
      [data-pending] {
        min-height: var(--war-card-action-min-size, 2.25rem);
      }
      .slotted {
        display: contents;
      }
      :host(:dir(rtl)) [part~='tooltip'] {
        transform: translateX(50%);
      }
      [hidden] {
        display: none !important;
      }
      [part~='empty'] {
        display: flex;
        align-items: center;
        justify-content: center;
        text-align: center;
        color: var(--war-color-on-surface-subtle);
      }
      :host([empty-align='stretch']) [part~='empty'] {
        align-items: stretch;
        justify-content: stretch;
        flex: 1;
        text-align: start;
      }
      [part~='overlay'] {
        position: absolute;
        inset: 0;
        pointer-events: none;
      }
      [part~='overlay'] > * {
        position: absolute;
        pointer-events: auto;
        display: flex;
        gap: var(--war-space-xs);
        padding: var(--war-space-sm);
        max-width: 100%;
      }
      .top-start {
        inset-block-start: 0;
        inset-inline-start: 0;
      }
      .top-end {
        inset-block-start: 0;
        inset-inline-end: 0;
      }
      .bottom-start {
        inset-block-end: 0;
        inset-inline-start: 0;
      }
      .bottom-end {
        inset-block-end: 0;
        inset-inline-end: 0;
      }
      :host([data-deterministic]),
      :host([data-deterministic]) *,
      :host([data-deterministic]) *::before,
      :host([data-deterministic]) *::after {
        animation: none !important;
        transition: none !important;
      }
      [part~='deferred'] {
        min-block-size: 3rem;
      }
      [part~='fallback'] {
        display: flex;
        align-items: center;
        gap: var(--war-space-sm);
        padding: var(--war-space-sm);
        color: var(--war-color-danger);
      }
      [part~='retry'] {
        font: inherit;
        cursor: pointer;
      }
      .badge-text {
        padding: 0 var(--war-space-sm);
        border-radius: var(--war-radius-full);
        background: var(--war-color-primary);
        color: var(--war-color-on-primary);
        font-size: var(--war-font-size-sm);
      }
      .bar {
        height: 0.75rem;
        margin-block-end: var(--war-space-sm);
        border-radius: var(--war-radius-sm);
        background: var(--war-color-border-subtle);
        animation: pulse 1.2s ease-in-out infinite;
      }
      .bar.block {
        height: 100%;
        min-height: 8rem;
        margin: 0;
        border-radius: 0;
      }
      @keyframes pulse {
        50% {
          opacity: 0.45;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        :host(:not([respect-reduced-motion='false'])) .bar {
          animation: none;
        }
      }
      .sr-only {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      @media (forced-colors: active) {
        article,
        .region[data-divider] {
          border-color: currentColor;
        }
      }
`;
