import { css } from 'lit';

/** Stylesheet of the text area: limits rules. */
export const textAreaLimitsStyles = css`
      @media (pointer: coarse) {
        .base {
          --_control-min: var(--war-textarea-touch-min-size, 44px);
        }
      }

      .textarea.fixed-cols {
        inline-size: auto;
        max-inline-size: 100%;
      }

      .textarea.wrap-off {
        white-space: pre;
        overflow-x: auto;
        overflow-wrap: normal;
      }

      .textarea.wrap-on {
        white-space: pre-wrap;
        overflow-wrap: anywhere;
      }

      .textarea::placeholder {
        color: var(
          --war-text-area-placeholder-color,
          var(--war-color-on-surface-muted, var(--_ta-theme-on-surface-muted))
        );
      }

      .textarea:disabled {
        cursor: not-allowed;
        color: var(
          --war-text-area-disabled-color,
          var(--war-color-on-disabled, var(--_ta-theme-on-disabled))
        );
      }

      .textarea:read-only:not(:disabled) {
        cursor: text;
      }

      .resize-handle {
        position: absolute;
        inset-block-end: 0;
        inset-inline-end: 0;
        z-index: 2;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        inline-size: max(1.25rem, var(--_control-min, 24px));
        block-size: max(1.25rem, var(--_control-min, 24px));
        padding: 0;
        border: 0;
        background: transparent;
        color: var(--war-color-on-surface-muted, GrayText);
        touch-action: none;
        user-select: none;
      }

      .resize-handle:focus-visible {
        outline: 2px solid var(--war-color-primary, Highlight);
        outline-offset: -2px;
      }

      .resize-handle.dir-vertical {
        cursor: ns-resize;
      }

      .resize-handle.dir-horizontal {
        cursor: ew-resize;
      }

      .resize-handle.dir-both {
        cursor: nwse-resize;
      }

      :host(:dir(rtl)) .resize-handle.dir-both,
      [part='base'][dir='rtl'] .resize-handle.dir-both {
        cursor: nesw-resize;
      }

      .resize-grip {
        inline-size: 0.625rem;
        block-size: 0.625rem;
        border-inline-end: 2px solid currentColor;
        border-block-end: 2px solid currentColor;
        opacity: 0.7;
      }

      .footer {
        display: flex;
        flex-wrap: wrap;
        align-items: flex-start;
        justify-content: space-between;
        gap: var(--war-space-xs, 0.25rem) var(--war-space-sm, 0.5rem);
      }

      .messages {
        display: flex;
        flex-direction: column;
        gap: var(--war-space-2xs, 0.125rem);
        flex: 1 1 12rem;
        min-inline-size: 0;
      }

      .message {
        display: flex;
        align-items: flex-start;
        gap: var(--war-space-xs, 0.25rem);
        margin: 0;
        font-size: var(--war-font-size-sm, 0.875rem);
        line-height: var(--war-line-height-normal, 1.4);
        text-align: start;
        overflow-wrap: anywhere;
      }

      .message-icon {
        flex: 0 0 auto;
        inline-size: 0.9rem;
        block-size: 0.9rem;
        margin-block-start: 0.125rem;
      }

      .message-error {
        color: var(--war-color-danger);
      }

      .message-warning {
        color: var(--war-color-warning);
      }

      .message-success {
        color: var(--war-color-success);
      }

      .message-hint {
        color: var(--war-color-on-surface-muted, GrayText);
      }

      .message-busy {
        color: var(--war-color-primary);
      }

      .busy-spinner {
        flex: 0 0 auto;
        inline-size: 0.85rem;
        block-size: 0.85rem;
        margin-block-start: 0.15rem;
        border: 2px solid var(--war-color-border-subtle);
        border-block-start-color: currentColor;
        border-radius: var(--war-radius-full, 9999px);
        animation: war-ta-spin 0.7s linear infinite;
      }

      @keyframes war-ta-spin {
        to {
          transform: rotate(360deg);
        }
      }

      .counter {
        display: inline-flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--war-space-xs, 0.25rem);
        margin-inline-start: auto;
        font-size: var(--war-font-size-xs, 0.75rem);
        line-height: var(--war-line-height-normal, 1.4);
        color: var(
          --war-text-area-counter-color,
          var(--war-color-on-surface-muted, var(--_ta-theme-on-surface-muted))
        );
        font-variant-numeric: var(--war-text-area-numeric, tabular-nums);
      }

      .limit-meter {
        display: inline-flex;
        align-items: center;
        gap: var(--war-space-2xs, 0.125rem);
        padding-block: 0.05rem;
        padding-inline: var(--war-space-xs, 0.35rem);
        border-radius: var(--war-radius-sm, 0.25rem);
        border: 1px solid
          var(--war-text-area-limit-ok-color, var(--war-palette-1, var(--war-color-primary, var(--_ta-theme-primary))));
        color: var(--war-color-on-surface, var(--_ta-theme-on-surface));
        font-size: var(--war-font-size-xs, 0.75rem);
        font-variant-numeric: var(--war-text-area-numeric, tabular-nums);
      }

      .limit-meter.limit-near {
        border-color: var(
          --war-text-area-limit-near-color,
          var(--war-palette-3, var(--war-color-warning, var(--_ta-theme-warning)))
        );
        border-style: dashed;
      }

      .limit-meter.limit-over {
        border-color: var(
          --war-text-area-limit-over-color,
          var(--war-palette-5, var(--war-color-danger, var(--_ta-theme-danger)))
        );
        border-width: 2px;
      }

      .limit-swatch {
        display: inline-block;
        inline-size: 0.55rem;
        block-size: 0.55rem;
        border-radius: var(--war-radius-full, 9999px);
        background: var(
          --war-text-area-limit-ok-color,
          var(--war-palette-1, var(--war-color-primary, var(--_ta-theme-primary)))
        );
      }

      .limit-meter.limit-near .limit-swatch {
        border-radius: 0;
        background: var(
          --war-text-area-limit-near-color,
          var(--war-palette-3, var(--war-color-warning, var(--_ta-theme-warning)))
        );
      }

      .limit-meter.limit-over .limit-swatch {
        border-radius: 2px;
        background: var(
          --war-text-area-limit-over-color,
          var(--war-palette-5, var(--war-color-danger, var(--_ta-theme-danger)))
        );
      }
    `;
