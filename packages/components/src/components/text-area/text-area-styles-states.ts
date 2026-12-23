import { css } from 'lit';

/** Stylesheet of the text area: states rules. */
export const textAreaStatesStyles = css`
      .counter.warning {
        color: var(--war-color-warning);
        font-weight: var(--war-font-weight-semibold, 600);
      }

      .counter.danger {
        color: var(--war-color-danger);
        font-weight: var(--war-font-weight-semibold, 600);
      }

      .reason {
        margin: 0;
        font-size: var(--war-font-size-xs, 0.75rem);
        color: var(--war-color-on-surface-muted, GrayText);
        line-height: var(--war-line-height-normal, 1.4);
        text-align: start;
      }

      @media (prefers-reduced-motion: reduce) {
        .base:not(.motion-full) *,
        .base:not(.motion-full) .label,
        .base:not(.motion-full) .container,
        .base:not(.motion-full) .textarea,
        .base:not(.motion-full) .scroll-fade {
          transition: none;
          scroll-behavior: auto;
        }
        .base:not(.motion-full) .busy-spinner {
          animation: none;
          border-color: currentColor;
        }
      }

      .base.motion-reduced *,
      .base.motion-reduced .label,
      .base.motion-reduced .container,
      .base.motion-reduced .textarea,
      .base.motion-reduced .scroll-fade {
        transition: none;
        scroll-behavior: auto;
      }

      .base.motion-reduced .busy-spinner {
        animation: none;
        border-color: currentColor;
      }

      .tooltip {
        position: relative;
        align-self: flex-start;
        max-inline-size: min(24rem, 100%);
        padding-block: var(--war-space-xs, 0.25rem);
        padding-inline: var(--war-space-sm, 0.5rem);
        border: 1px solid var(--war-color-border, var(--_ta-theme-border));
        border-radius: var(--war-radius-sm, 0.25rem);
        background: var(
          --war-text-area-tooltip-bg,
          var(--war-color-surface-elevated, var(--_ta-theme-surface-elevated))
        );
        color: var(
          --war-text-area-tooltip-color,
          var(--war-color-on-surface, var(--_ta-theme-on-surface))
        );
        font-size: var(--war-font-size-xs, 0.75rem);
        line-height: var(--war-line-height-normal, 1.4);
        overflow-wrap: anywhere;
        white-space: normal;
        box-shadow: var(
          --war-text-area-popover-shadow,
          var(--war-shadow-sm, var(--_ta-scale-elevation-sm, none))
        );
        z-index: var(--war-z-tooltip, 20);
      }

      .text-alternative {
        margin: 0;
        padding-block: var(--war-space-xs, 0.25rem);
        padding-inline: var(--war-space-sm, 0.5rem);
        border: 1px dashed var(--war-color-border-subtle, var(--war-color-border));
        border-radius: var(--war-radius-sm, 0.25rem);
        background: var(--war-color-surface-subtle, var(--war-color-surface));
        color: var(--war-color-on-surface, CanvasText);
        font-size: var(--war-font-size-xs, 0.75rem);
        line-height: var(--war-line-height-normal, 1.4);
        overflow-wrap: anywhere;
      }

      .message-prefix {
        font-weight: var(--war-font-weight-semibold, 600);
        margin-inline-end: var(--war-space-2xs, 0.125rem);
      }

      .hl-error,
      .hl-blocklist {
        text-decoration: underline wavy currentColor;
      }

      .hl-warning {
        text-decoration: underline dashed currentColor;
      }

      .hl-match {
        text-decoration: underline solid currentColor;
      }

      @media (forced-colors: active) {
        .container,
        .container.variant-filled,
        .container.variant-borderless {
          border: 1px solid CanvasText;
          background: Canvas;
          color: CanvasText;
        }

        .container.variant-underline {
          border: 0;
          border-block-end: 2px solid CanvasText;
        }

        .container.focused,
        .container.focus-visible {
          outline: 2px solid Highlight;
          border-color: Highlight;
        }

        .container.disabled,
        .textarea:disabled {
          border-style: dashed;
          border-color: GrayText;
          color: GrayText;
        }

        .container.state-error {
          border-color: Highlight;
        }

        .textarea::selection {
          background: Highlight;
          color: HighlightText;
        }

        .action-btn,
        .tool-btn,
        .review-star,
        .review-tag,
        .pattern-tab,
        .prompt-chip {
          border: 1px solid ButtonText;
          color: ButtonText;
          background: ButtonFace;
        }

        .action-btn:focus-visible,
        .tool-btn:focus-visible,
        .resize-handle:focus-visible,
        .emoji-option:focus-visible,
        .snippet-option:focus-visible {
          outline: 2px solid Highlight;
        }

        .attachment-thumb,
        .tooltip,
        .text-alternative {
          border: 1px solid CanvasText;
          background: Canvas;
          color: CanvasText;
        }

        .hl-error,
        .hl-warning,
        .hl-match,
        .hl-blocklist {
          background: Mark;
          color: MarkText;
        }
      }

      :host([forced-colors]) {
        forced-color-adjust: none;
      }

      :host([forced-colors]) .base,
      :host([forced-colors]) .label,
      :host([forced-colors]) .reason,
      :host([forced-colors]) .counter,
      :host([forced-colors]) .message {
        color: CanvasText;
      }

      :host([forced-colors]) .container,
      :host([forced-colors]) .container.variant-filled,
      :host([forced-colors]) .container.variant-borderless {
        border: 1px solid CanvasText;
        background: Canvas;
        color: CanvasText;
      }

      :host([forced-colors]) .container.variant-underline {
        border: 0;
        border-block-end: 2px solid CanvasText;
      }

      :host([forced-colors]) .container.focused,
      :host([forced-colors]) .container.focus-visible {
        outline: 2px solid Highlight;
        border-color: Highlight;
      }

      :host([forced-colors]) .container.disabled,
      :host([forced-colors]) .textarea:disabled {
        border-style: dashed;
        border-color: GrayText;
        color: GrayText;
      }

      :host([forced-colors]) .textarea {
        color: CanvasText;
        caret-color: CanvasText;
      }

      :host([forced-colors]) .textarea::selection {
        background: Highlight;
        color: HighlightText;
      }

        :host([forced-colors]) .action-btn,
      :host([forced-colors]) .tool-btn,
      :host([forced-colors]) .review-star,
      :host([forced-colors]) .review-tag,
      :host([forced-colors]) .pattern-tab,
      :host([forced-colors]) .prompt-chip {
        border: 1px solid ButtonText;
        color: ButtonText;
        background: ButtonFace;
      }
    `;
