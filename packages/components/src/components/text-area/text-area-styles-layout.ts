import { css } from 'lit';

/** Stylesheet of the text area: layout rules. */
export const textAreaLayoutStyles = css`
      [data-bidi='isolate'] {
        unicode-bidi: isolate;
      }

      [data-bidi='plaintext'] {
        unicode-bidi: plaintext;
      }

      [data-bidi='none'] {
        unicode-bidi: normal;
      }

      .base.writing-vertical-rl,
      .base.writing-vertical-lr {
        flex-direction: row;
        align-items: flex-start;
      }

      .base.writing-vertical-rl > .label {
        writing-mode: vertical-rl;
        text-orientation: mixed;
        overflow: visible;
        line-height: max(1.65, var(--_line-height, 1.5));
      }

      .base.writing-vertical-lr > .label {
        writing-mode: vertical-lr;
        text-orientation: mixed;
        overflow: visible;
        line-height: max(1.65, var(--_line-height, 1.5));
      }

      .base.writing-vertical-rl > .container,
      .base.writing-vertical-lr > .container {
        flex: 1 1 auto;
        min-inline-size: 0;
      }

      .container.writing-vertical-rl .label,
      .container.writing-vertical-lr .label {
        overflow: visible;
        text-overflow: clip;
        white-space: normal;
        line-height: max(1.65, var(--_line-height, 1.5));
      }

      .meta-date {
        font-size: var(--war-font-size-xs, 0.75rem);
        color: var(--war-color-on-surface-muted, var(--_ta-theme-muted));
        white-space: nowrap;
      }

      .container.placement-floating.floated .label,
      .container.placement-floating:has(.textarea:autofill) .label {
        transform: translateY(calc(-1 * var(--_pad-y) - 0.15rem)) scale(0.82);
        color: var(
          --war-textarea-floating-label-color,
          var(
            --war-text-area-floating-label-color,
            var(--war-color-primary, Highlight)
          )
        );
      }

      .container.placement-floating:not(.floated) .textarea::placeholder {
        color: transparent;
      }

      .field-row {
        position: relative;
        display: flex;
        align-items: stretch;
        inline-size: 100%;
        min-inline-size: 0;
      }

      .adornment {
        display: inline-flex;
        align-items: center;
        gap: var(--war-space-xs, 0.25rem);
        flex: 0 0 auto;
        max-inline-size: 100%;
        padding-block: var(--_pad-y);
        color: var(--war-color-on-surface-muted, GrayText);
      }

      .adornment-prefix {
        align-self: var(--war-textarea-prefix-align, flex-start);
        padding-inline-start: var(--_pad-x);
      }

      .adornment-suffix {
        align-self: var(--war-textarea-suffix-align, flex-end);
        padding-inline-end: var(--_pad-x);
      }

      .corner-actions {
        display: inline-flex;
        align-items: flex-start;
        gap: var(--war-space-2xs, 0.125rem);
        flex: 0 0 auto;
        padding-block: var(--war-space-xs, 0.25rem);
        padding-inline-end: var(--war-space-xs, 0.375rem);
      }

      .corner-actions.is-chat {
        align-items: flex-end;
      }

      .action-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: var(--war-space-2xs, 0.125rem);
        min-inline-size: var(--_control-min, 24px);
        min-block-size: var(--_control-min, 24px);
        padding-block: var(--war-space-2xs, 0.125rem);
        padding-inline: var(--war-space-xs, 0.375rem);
        border: var(--war-border-width, 1px) solid transparent;
        border-radius: var(--war-radius-sm, 0.25rem);
        background: transparent;
        color: var(--war-color-on-surface-muted, GrayText);
        font: inherit;
        font-size: var(--war-font-size-xs, 0.75rem);
        line-height: 1;
        cursor: pointer;
      }

      .action-btn:hover:not(:disabled) {
        background: var(--war-color-surface-subtle, var(--war-color-surface));
        color: var(--war-color-on-surface);
        border-color: var(--war-color-border-subtle, var(--war-color-border));
      }

      .action-btn:focus-visible {
        outline: 2px solid var(--war-color-primary, Highlight);
        outline-offset: 1px;
      }

      .action-btn:disabled {
        opacity: var(--war-opacity-disabled, 0.5);
        cursor: not-allowed;
      }

      .action-btn.is-primary {
        background: var(--war-color-primary, Highlight);
        color: var(--war-color-on-primary, Canvas);
        border-color: var(--war-color-primary, Highlight);
      }

      .action-btn.is-primary:hover:not(:disabled) {
        background: var(--war-color-primary-hover, var(--war-color-primary, Highlight));
        color: var(--war-color-on-primary, Canvas);
      }

      .action-btn.is-copied {
        color: var(--war-color-success);
        border-color: var(--war-color-success);
      }

      .gutter {
        flex: 0 0 auto;
        min-inline-size: max(2.25rem, 3ch);
        padding-block: calc(var(--_pad-y) + var(--_floating-offset, 0px))
          var(--_pad-y);
        padding-inline: var(--war-space-xs, 0.375rem);
        border-inline-end: var(--war-border-width, 1px) solid
          var(--war-color-border-subtle, var(--_ta-theme-border-subtle));
        background: var(
          --war-text-area-gutter-bg,
          var(
            --war-textarea-gutter-bg,
            var(--war-color-surface-subtle, var(--_ta-theme-surface-subtle))
          )
        );
        color: var(
          --war-text-area-gutter-color,
          var(
            --war-textarea-gutter-color,
            var(--war-color-on-surface-muted, var(--_ta-theme-on-surface-muted))
          )
        );
        font-family: var(--_font-family);
        font-size: var(--_font-size);
        line-height: var(--_line-height);
        text-align: end;
        overflow: hidden;
        user-select: none;
        pointer-events: none;
      }

      .gutter-line {
        display: flex;
        align-items: flex-start;
        justify-content: flex-end;
        gap: var(--war-space-2xs, 0.125rem);
        font-variant-numeric: var(--war-text-area-numeric, tabular-nums);
      }

      .gutter-marker {
        font-weight: var(--war-font-weight-semibold, 600);
      }

      .gutter-marker.tone-error {
        color: var(--war-color-danger);
      }

      .gutter-marker.tone-warning {
        color: var(--war-color-warning);
      }

      .gutter-marker.tone-success {
        color: var(--war-color-success);
      }

      .gutter-marker.tone-info {
        color: var(--war-color-primary);
      }

      .textarea-wrapper {
        position: relative;
        display: block;
        flex: 1 1 8rem;
        min-inline-size: 0;
        inline-size: 100%;
      }

      .scroll-fade {
        position: absolute;
        inset-inline: 0;
        block-size: var(--war-textarea-scroll-fade-size, 0.75rem);
        z-index: 2;
        pointer-events: none;
        opacity: 0;
        transition: opacity var(--war-duration-fast, 150ms) ease;
      }
    `;
