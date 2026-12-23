import { css } from 'lit';

/** Stylesheet of the text area: toolbar rules. */
export const textAreaToolbarStyles = css`
      .scroll-fade-top {
        inset-block-start: 0;
        background: linear-gradient(
          to bottom,
          var(--war-textarea-scroll-fade-color, var(--war-color-surface)),
          transparent
        );
      }

      .scroll-fade-bottom {
        inset-block-end: 0;
        background: linear-gradient(
          to top,
          var(--war-textarea-scroll-fade-color, var(--war-color-surface)),
          transparent
        );
      }

      .textarea-wrapper.can-scroll-top .scroll-fade-top,
      .textarea-wrapper.can-scroll-bottom .scroll-fade-bottom {
        opacity: 1;
      }

      .backdrop {
        position: absolute;
        inset: 0;
        z-index: 0;
        pointer-events: none;
        overflow: hidden;
        padding-block: calc(var(--_pad-y) + var(--_floating-offset, 0px))
          var(--_pad-y);
        padding-inline: var(--_pad-x);
        font-family: var(--_font-family);
        font-size: var(--_font-size);
        line-height: var(--_line-height);
        letter-spacing: inherit;
        tab-size: inherit;
        text-align: start;
        color: transparent;
        white-space: pre-wrap;
        overflow-wrap: anywhere;
        word-break: break-word;
      }

      .backdrop.is-syntax {
        color: var(
          --war-textarea-color,
          var(--war-text-area-color, var(--war-color-on-surface))
        );
      }

      .backdrop.wrap-off {
        white-space: pre;
        overflow-wrap: normal;
        word-break: normal;
      }

      .backdrop mark {
        color: transparent;
        border-radius: var(--war-radius-sm, 0.25rem);
      }

      .backdrop mark.hl-overflow {
        background: var(--war-color-warning-container);
        border-block-end: 2px solid var(--war-color-warning);
      }

      .backdrop mark.hl-error,
      .backdrop mark.hl-blocklist {
        background: var(--war-color-danger-container);
        border-block-end: 2px solid var(--war-color-danger);
      }

      .backdrop mark.hl-find {
        background: var(--war-color-primary-container);
        border-block-end: 1px solid var(--war-color-primary);
      }

      .backdrop mark.hl-find-current {
        background: var(--war-color-warning-container);
        border-block-end: 2px solid var(--war-color-warning);
      }

      .backdrop mark.hl-syntax {
        background: transparent;
        color: inherit;
        border-radius: 0;
      }

      .backdrop mark.hl-syntax-keyword {
        color: var(--war-color-primary);
        font-weight: var(--war-font-weight-semibold, 600);
      }

      .backdrop mark.hl-syntax-mention {
        color: var(--war-color-primary);
        background: var(--war-color-primary-container);
      }

      .backdrop mark.hl-syntax-hashtag {
        color: var(--war-color-accent, var(--war-color-primary));
        background: var(--war-color-surface-subtle, var(--war-color-surface));
      }

      .backdrop mark.hl-syntax-string {
        color: var(--war-color-success);
      }

      .backdrop mark.hl-syntax-number {
        color: var(--war-color-warning);
      }

      .backdrop mark.hl-syntax-operator,
      .backdrop mark.hl-syntax-url {
        color: var(--war-color-info, var(--war-color-primary));
      }

      .backdrop mark.hl-syntax-comment {
        color: var(--war-color-on-surface-muted, GrayText);
      }

      .backdrop mark.hl-syntax-accent {
        color: var(--war-color-primary);
      }

      .backdrop mark.hl-deco-underline {
        border-block-end: 1px solid currentColor;
      }

      .backdrop mark.hl-deco-dashed {
        border-block-end: 1px dashed currentColor;
      }

      .backdrop mark.hl-deco-pill {
        border-radius: var(--war-radius-sm, 0.25rem);
        outline: 1px solid currentColor;
      }

      .container.drag-over {
        border-style: dashed;
        border-color: var(--war-color-primary, Highlight);
        background: var(
          --war-color-primary-container,
          var(--war-color-surface-subtle, var(--war-color-surface))
        );
      }

      .toolbar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--war-space-2xs, 0.125rem);
        padding-block: var(--war-space-2xs, 0.125rem);
        padding-inline: var(--war-space-xs, 0.375rem);
        border-block-end: var(--war-border-width, 1px) solid
          var(--war-color-border-subtle, var(--war-color-border));
        background: var(
          --war-color-surface-subtle,
          var(--war-color-surface)
        );
      }

      .toolbar.toolbar-footer {
        border-block-end: 0;
        border-block-start: var(--war-border-width, 1px) solid
          var(--war-color-border-subtle, var(--war-color-border));
      }

      .toolbar-divider {
        inline-size: 1px;
        block-size: 1rem;
        margin-inline: var(--war-space-2xs, 0.125rem);
        background: var(--war-color-border-subtle, var(--war-color-border));
      }

      .toolbar-label {
        font-size: var(--war-font-size-xs, 0.75rem);
        color: var(--war-color-on-surface-muted, GrayText);
        padding-inline: var(--war-space-2xs, 0.125rem);
      }

      .attachments-bar {
        display: flex;
        flex-wrap: wrap;
        gap: var(--war-space-xs, 0.25rem);
        padding-block: var(--war-space-xs, 0.25rem);
        padding-inline: var(--_pad-x);
        border-block-start: var(--war-border-width, 1px) solid
          var(--war-color-border-subtle, var(--war-color-border));
      }

      .attachment-chip {
        display: inline-flex;
        align-items: center;
        gap: var(--war-space-2xs, 0.125rem);
        padding-block: var(--war-space-2xs, 0.125rem);
        padding-inline: var(--war-space-xs, 0.375rem);
        border: var(--war-border-width, 1px) solid var(--war-color-border);
        border-radius: var(--war-radius-sm, 0.25rem);
        background: var(--war-color-surface-subtle, var(--war-color-surface));
        color: var(--war-color-on-surface);
        font-size: var(--war-font-size-xs, 0.75rem);
      }

      .tool-btn {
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
        color: var(--war-color-on-surface);
        font: inherit;
        font-size: var(--war-font-size-xs, 0.75rem);
        line-height: 1.25;
        cursor: pointer;
      }

      .tool-btn:hover:not(:disabled) {
        background: var(--war-color-surface);
        border-color: var(--war-color-border-subtle, var(--war-color-border));
      }

      .tool-btn[aria-pressed='true'],
      .tool-btn[aria-expanded='true'] {
        background: var(--war-color-primary-container);
        color: var(--war-color-on-primary-container, var(--war-color-primary));
        border-color: var(--war-color-primary);
      }
    `;
