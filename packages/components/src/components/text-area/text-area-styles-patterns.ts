import { css } from 'lit';

/** Stylesheet of the text area: patterns rules. */
export const textAreaPatternsStyles = css`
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

      .code-language-badge {
        display: inline-flex;
        align-items: center;
        padding-block: 0.1rem;
        padding-inline: var(--war-space-xs, 0.4rem);
        border: 1px solid var(--war-color-border);
        border-radius: var(--war-radius-sm, 0.25rem);
        background: var(--war-color-surface-subtle, var(--war-color-surface));
        color: var(--war-color-on-surface-muted, var(--war-color-on-surface));
        font-family: var(--war-font-mono, ui-monospace, monospace);
        font-size: var(--war-font-size-xs, 0.75rem);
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

      .debug-panel {
        flex-direction: column;
        align-items: stretch;
        font-family: var(--war-font-mono, ui-monospace, monospace);
      }

      .data-summary,
      .loading-state,
      .partial-state,
      .invalid-state,
      .error-boundary,
      .lazy-placeholder,
      .lazy-fallback,
      .diagnostics-panel {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: var(--war-space-xs, 0.35rem);
        padding-block: var(--war-space-xs, 0.35rem);
        padding-inline: var(--_pad-x);
        border-block-start: 1px solid var(--war-color-border-subtle);
        font-size: var(--war-font-size-xs, 0.75rem);
        color: var(--war-color-on-surface-muted, var(--war-color-on-surface));
        background: var(--war-color-surface-subtle, var(--war-color-surface));
      }

      .error-boundary,
      .invalid-state {
        color: var(--war-color-danger, var(--war-color-on-surface));
        border-color: var(--war-color-danger, var(--war-color-border));
      }

      .partial-state,
      .lazy-fallback {
        color: var(--war-color-warning, var(--war-color-on-surface));
      }

      .loading-state {
        color: var(--war-color-primary, var(--war-color-on-surface));
      }

      .diagnostics-panel {
        flex-direction: column;
        align-items: stretch;
        font-family: var(--war-font-mono, ui-monospace, monospace);
      }

      .container.is-updating {
        transition: border-color var(--war-transition-fast, 150ms) ease,
          box-shadow var(--war-transition-fast, 150ms) ease;
        border-color: var(--war-color-primary, var(--war-color-border));
      }

      .motion-reduced .container.is-updating {
        transition: none;
      }

      @media (prefers-reduced-motion: reduce) {
        .container.is-updating {
          transition: none;
        }
      }

      :host([data-layout-tier='compact']) .counter-detail-extra,
      :host([resize-mode='compact']) .counter-detail-extra {
        display: none;
      }

      :host([data-layout-tier='compact']) .toolbar,
      :host([resize-mode='compact']) .toolbar {
        gap: var(--war-space-2xs, 0.2rem);
      }
    `;
