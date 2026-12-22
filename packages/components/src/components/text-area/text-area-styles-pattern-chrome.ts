import { css } from 'lit';

/** Stylesheet of the composer patterns, adopted with the pattern feature. */
export const textAreaPatternChromeStyles = css`
      .pattern-tabs {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: var(--war-space-xs, 0.35rem);
        padding-block: var(--war-space-2xs, 0.25rem);
        padding-inline: var(--_pad-x);
        border-block-end: 1px solid var(--war-color-border-subtle);
        background: var(--war-color-surface-subtle, var(--war-color-surface));
      }

      .tab-strip {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--war-space-2xs, 0.25rem);
      }

      .pattern-tab {
        display: inline-flex;
        align-items: center;
        gap: var(--war-space-2xs, 0.25rem);
        min-block-size: var(--_control-min);
        padding-block: 0.2rem;
        padding-inline: var(--war-space-sm, 0.5rem);
        border: 1px solid transparent;
        border-radius: var(--war-radius-sm, 0.25rem);
        background: transparent;
        color: var(--war-color-on-surface-muted, var(--war-color-on-surface));
        font-size: var(--war-font-size-xs, 0.75rem);
        font-weight: var(--war-font-weight-medium, 500);
        cursor: pointer;
      }

      .pattern-tab[aria-selected='true'] {
        border-color: var(--war-color-border);
        background: var(--war-color-surface);
        color: var(--war-color-primary);
      }

      .pattern-tab:focus-visible,
      .review-star:focus-visible,
      .review-tag:focus-visible,
      .prompt-chip:focus-visible,
      .inline-display:focus-visible {
        outline: 2px solid var(--war-color-focus, var(--war-color-primary));
        outline-offset: 1px;
      }

      .comment-preview {
        min-block-size: calc(var(--_min-rows, 3) * 1.5em);
        padding-block: var(--_pad-y);
        padding-inline: var(--_pad-x);
        color: var(--war-color-on-surface);
        font-size: var(--_font-size, var(--war-font-size-md, 0.9375rem));
        line-height: 1.5;
        overflow-wrap: anywhere;
      }

      .comment-preview > :first-child {
        margin-block-start: 0;
      }

      .comment-preview > :last-child {
        margin-block-end: 0;
      }

      .comment-preview pre {
        padding: var(--war-space-xs, 0.4rem);
        border-radius: var(--war-radius-sm, 0.25rem);
        background: var(--war-color-surface-subtle, var(--war-color-surface));
        border: 1px solid var(--war-color-border-subtle);
        overflow-x: auto;
      }

      .comment-preview code {
        font-family: var(--war-font-mono, ui-monospace, monospace);
        font-size: 0.9em;
      }

      .comment-preview blockquote {
        margin-inline: 0;
        padding-inline-start: var(--war-space-sm, 0.5rem);
        border-inline-start: 3px solid var(--war-color-border);
        color: var(--war-color-on-surface-muted, var(--war-color-on-surface));
      }

      .comment-preview img {
        max-inline-size: 100%;
        block-size: auto;
        border-radius: var(--war-radius-sm, 0.25rem);
      }

      .ticket-prompts {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--war-space-2xs, 0.25rem);
        padding-block: var(--war-space-xs, 0.35rem);
        padding-inline: var(--_pad-x);
        border-block-end: 1px solid var(--war-color-border-subtle);
        background: var(--war-color-surface-subtle, var(--war-color-surface));
      }

      .prompt-chip {
        display: inline-flex;
        align-items: center;
        gap: var(--war-space-2xs, 0.25rem);
        min-block-size: var(--_control-min);
        padding-block: 0.15rem;
        padding-inline: var(--war-space-xs, 0.45rem);
        border: 1px solid var(--war-color-border);
        border-radius: var(--war-radius-full, 999px);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        font-size: var(--war-font-size-xs, 0.75rem);
        cursor: pointer;
      }

      .prompt-chip.is-done {
        border-color: var(--war-color-success);
        background: color-mix(in srgb, var(--war-color-success) 14%, var(--war-color-surface));
      }

      .sms-warning {
        color: var(--war-color-warning);
        font-weight: var(--war-font-weight-medium, 500);
      }

      .email-quoted {
        inline-size: 100%;
        padding: var(--war-space-xs, 0.4rem);
        border: 1px solid var(--war-color-border-subtle);
        border-radius: var(--war-radius-sm, 0.25rem);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface-muted, var(--war-color-on-surface));
      }

      .email-quoted pre {
        margin: var(--war-space-2xs, 0.25rem) 0 0;
        white-space: pre-wrap;
        font-family: inherit;
      }

      .review-controls {
        border-block-start: none;
        border-block-end: 1px solid var(--war-color-border-subtle);
      }

      .review-stars,
      .review-tags {
        display: inline-flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--war-space-2xs, 0.25rem);
      }

      .review-star {
        min-inline-size: var(--_control-min);
        min-block-size: var(--_control-min);
        border: 1px solid var(--war-color-border);
        border-radius: var(--war-radius-sm, 0.25rem);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface-muted, var(--war-color-on-surface));
        cursor: pointer;
      }

      .review-star.is-active {
        border-color: var(--war-color-warning);
        color: var(--war-color-warning);
        background: color-mix(in srgb, var(--war-color-warning) 14%, var(--war-color-surface));
      }

      .review-tag {
        min-block-size: var(--_control-min);
        padding-block: 0.15rem;
        padding-inline: var(--war-space-xs, 0.45rem);
        border: 1px solid var(--war-color-border);
        border-radius: var(--war-radius-full, 999px);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        font-size: var(--war-font-size-xs, 0.75rem);
        cursor: pointer;
      }

      .review-tag[aria-pressed='true'] {
        border-color: var(--war-color-primary);
        background: color-mix(in srgb, var(--war-color-primary) 14%, var(--war-color-surface));
        color: var(--war-color-primary);
      }

      .note-preview {
        flex-direction: column;
        align-items: stretch;
        border-block-start: none;
        border-block-end: 1px solid var(--war-color-border-subtle);
      }

      .note-title {
        font-weight: var(--war-font-weight-semibold, 600);
        color: var(--war-color-on-surface);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .note-summary {
        color: var(--war-color-on-surface-muted, var(--war-color-on-surface));
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .lang-dot {
        display: inline-block;
        inline-size: 0.45rem;
        block-size: 0.45rem;
        border-radius: 50%;
        background: var(--war-color-border);
      }

      .lang-dot.is-filled {
        background: var(--war-color-success);
      }

      .bio-preview {
        flex-direction: column;
        align-items: stretch;
      }

      .bio-preview-body {
        margin: 0;
        color: var(--war-color-on-surface);
        overflow-wrap: anywhere;
        word-break: break-word;
        white-space: pre-wrap;
      }

      .bio-link {
        color: var(--war-color-primary);
        text-decoration: underline;
      }

      .bio-token {
        color: var(--war-color-primary);
        font-weight: var(--war-font-weight-medium, 500);
      }

      .inline-display {
        display: block;
        inline-size: 100%;
        min-block-size: var(--_control-min);
        padding-block: var(--_pad-y);
        padding-inline: var(--_pad-x);
        border: 1px solid transparent;
        border-radius: var(--war-radius-md, 0.375rem);
        background: transparent;
        color: var(--war-color-on-surface);
        font: inherit;
        text-align: start;
        white-space: pre-wrap;
        overflow-wrap: anywhere;
        cursor: pointer;
      }

      .inline-display:hover:not([aria-disabled='true']) {
        background: var(--war-color-surface-subtle, var(--war-color-surface));
        border-color: var(--war-color-border-subtle);
      }

      .inline-display.is-empty {
        color: var(--war-color-on-surface-muted, var(--war-color-on-surface));
      }

      .inline-actions {
        display: flex;
        flex-wrap: wrap;
        justify-content: flex-end;
        gap: var(--war-space-xs, 0.35rem);
        padding-block: var(--war-space-xs, 0.35rem);
        padding-inline: var(--_pad-x);
        border-block-start: 1px solid var(--war-color-border-subtle);
        background: var(--war-color-surface-subtle, var(--war-color-surface));
      }
    `;
