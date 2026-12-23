import { css } from 'lit';

/** Stylesheet of the text area: attachments rules. */
export const textAreaAttachmentsStyles = css`
      :host([forced-colors]) .attachment-thumb,
      :host([forced-colors]) .tooltip,
      :host([forced-colors]) .text-alternative {
        border: 1px solid CanvasText;
        background: Canvas;
        color: CanvasText;
      }

      :host([forced-colors]) .hl-error,
      :host([forced-colors]) .hl-warning,
      :host([forced-colors]) .hl-match,
      :host([forced-colors]) .hl-blocklist {
        background: Mark;
        color: MarkText;
      }

      :host([touch-targets]) .action-btn,
      :host([touch-targets]) .tool-btn,
      :host([touch-targets]) .review-star,
      :host([touch-targets]) .review-tag,
      :host([touch-targets]) .pattern-tab,
      :host([touch-targets]) .prompt-chip,
      :host([touch-targets]) .emoji-option,
      :host([touch-targets]) .snippet-option,
      :host([touch-targets]) .recent-value-option {
        min-inline-size: var(--_control-min, 44px);
        min-block-size: var(--_control-min, 44px);
      }

      :host([touch-targets]) .toolbar,
      :host([touch-targets]) .corner-actions,
      :host([touch-targets]) .inline-actions {
        gap: var(--war-space-sm, 0.5rem);
      }

      @media print {
        .base.is-fullscreen {
          position: static;
          padding: 0;
          background: transparent;
        }
        .toolbar,
        .corner-actions,
        .resize-handle,
        .scroll-fade {
          display: none;
        }
        .container {
          border: 1px solid CanvasText;
          box-shadow: none;
        }
      }

      @media (max-width: 640px) {
        .base.is-fullscreen {
          padding: 0;
        }
        .base.is-fullscreen .container {
          border-radius: 0;
        }
      }

      .draft-bar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: var(--war-space-xs, 0.25rem);
        padding-block: var(--war-space-2xs, 0.2rem);
        padding-inline: var(--_pad-x);
        border-block-end: 1px solid var(--war-color-border-subtle);
        background: color-mix(in srgb, var(--war-color-info) 10%, var(--war-color-surface));
        color: var(--war-color-on-surface);
        font-size: var(--war-font-size-xs, 0.75rem);
      }

      .draft-bar-actions {
        display: inline-flex;
        align-items: center;
        gap: var(--war-space-2xs, 0.25rem);
      }

      .collaborators-strip {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--war-space-xs, 0.25rem);
        padding-block: var(--war-space-2xs, 0.2rem);
        padding-inline: var(--_pad-x);
        border-block-end: 1px solid var(--war-color-border-subtle);
        background: var(--war-color-surface-subtle, var(--war-color-surface));
        font-size: var(--war-font-size-xs, 0.75rem);
      }

      .collaborator-badge {
        display: inline-flex;
        align-items: center;
        gap: 0.25rem;
        padding-block: 0.1rem;
        padding-inline: var(--war-space-xs, 0.35rem);
        border-radius: var(--war-radius-full, 9999px);
        border: 1px solid var(--war-color-border-subtle);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
      }

      .collaborator-dot {
        inline-size: 0.45rem;
        block-size: 0.45rem;
        border-radius: var(--war-radius-full, 9999px);
        background: var(--war-color-primary);
      }

      .tone-primary {
        --_cursor-color: var(--war-color-primary);
      }
      .tone-secondary {
        --_cursor-color: var(--war-color-info, var(--war-color-primary));
      }
      .tone-accent {
        --_cursor-color: var(--war-color-warning);
      }
      .tone-success {
        --_cursor-color: var(--war-color-success);
      }
      .tone-warning {
        --_cursor-color: var(--war-color-danger);
      }

      .collaborator-dot.tone-primary,
      .collaborator-dot.tone-secondary,
      .collaborator-dot.tone-accent,
      .collaborator-dot.tone-success,
      .collaborator-dot.tone-warning {
        background: var(--_cursor-color, var(--war-color-primary));
      }

      .backdrop.is-cursors {
        z-index: 1;
        color: transparent;
      }

      .remote-cursor {
        position: relative;
        display: inline-block;
        inline-size: 0;
        border-inline-start: 2px solid var(--_cursor-color, var(--war-color-primary));
        block-size: 1.1em;
        vertical-align: text-bottom;
      }

      .remote-cursor-label {
        position: absolute;
        inset-block-end: 100%;
        inset-inline-start: -1px;
        padding-block: 0;
        padding-inline: 0.25rem;
        border-radius: var(--war-radius-sm, 0.2rem);
        background: var(--_cursor-color, var(--war-color-primary));
        color: var(--war-color-on-primary, var(--war-color-surface));
        font-size: 0.65rem;
        line-height: 1.25;
        white-space: nowrap;
      }

      .remote-selection {
        background: color-mix(in srgb, var(--_cursor-color, var(--war-color-primary)) 20%, transparent);
        color: transparent;
        border-radius: 2px;
      }

      mark.hl-annotation {
        background: color-mix(in srgb, var(--war-color-warning) 24%, transparent);
        border-block-end: 2px solid var(--war-color-warning);
        color: transparent;
        border-radius: 2px;
      }

      .save-indicator {
        display: inline-flex;
        align-items: center;
        gap: var(--war-space-xs, 0.25rem);
        font-size: var(--war-font-size-xs, 0.75rem);
        color: var(--war-color-on-surface-muted, GrayText);
      }

      .save-indicator.state-saving {
        color: var(--war-color-primary);
      }

      .save-indicator.state-saved {
        color: var(--war-color-success);
      }

      .save-indicator.state-error {
        color: var(--war-color-danger);
      }

      .attachment-preview {
        inline-size: 1.75rem;
        block-size: 1.75rem;
        object-fit: cover;
        border-radius: var(--war-radius-sm, 0.25rem);
        border: 1px solid var(--war-color-border-subtle);
      }

      .attachment-chip.is-error {
        border-color: var(--war-color-danger);
        color: var(--war-color-danger);
      }

      .attachment-alt-editor {
        display: inline-flex;
        align-items: center;
        gap: var(--war-space-2xs, 0.2rem);
      }

      .inline-mini-input {
        min-inline-size: 8rem;
        padding-block: 0.15rem;
        padding-inline: var(--war-space-xs, 0.35rem);
        border: 1px solid var(--war-color-border);
        border-radius: var(--war-radius-sm, 0.25rem);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        font-size: var(--war-font-size-xs, 0.75rem);
      }

      .panel-section {
        display: flex;
        flex-direction: column;
        gap: var(--war-space-xs, 0.35rem);
        padding-block: var(--war-space-xs, 0.35rem);
        padding-inline: var(--_pad-x);
        border-block-start: 1px solid var(--war-color-border-subtle);
        background: var(--war-color-surface-subtle, var(--war-color-surface));
        font-size: var(--war-font-size-xs, 0.75rem);
      }
    `;
