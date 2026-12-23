import { css } from 'lit';

/** Stylesheet of the text area: panels rules. */
export const textAreaPanelsStyles = css`
      .panel-header {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: var(--war-space-xs, 0.25rem);
        font-weight: var(--war-font-weight-medium, 500);
      }

      .annotation-markers {
        display: flex;
        flex-wrap: wrap;
        gap: var(--war-space-xs, 0.25rem);
      }

      .annotation-marker {
        display: inline-flex;
        align-items: center;
        gap: var(--war-space-2xs, 0.25rem);
        min-block-size: var(--_control-min);
        padding-block: 0.15rem;
        padding-inline: var(--war-space-xs, 0.4rem);
        border: 1px solid var(--war-color-border);
        border-radius: var(--war-radius-sm, 0.25rem);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        font-size: var(--war-font-size-xs, 0.75rem);
        cursor: pointer;
      }

      .annotation-marker.is-active {
        border-color: var(--war-color-primary);
        background: color-mix(in srgb, var(--war-color-primary) 12%, var(--war-color-surface));
      }

      .annotation-marker.is-resolved {
        opacity: 0.7;
      }

      .diff-view {
        padding: var(--war-space-xs, 0.45rem);
        border: 1px solid var(--war-color-border);
        border-radius: var(--war-radius-sm, 0.25rem);
        background: var(--war-color-surface);
        white-space: pre-wrap;
        word-break: break-word;
        line-height: 1.5;
      }

      .diff-view ins {
        background: color-mix(in srgb, var(--war-color-success) 20%, transparent);
        color: var(--war-color-on-surface);
        text-decoration: underline;
      }

      .diff-view del {
        background: color-mix(in srgb, var(--war-color-danger) 20%, transparent);
        color: var(--war-color-on-surface);
        text-decoration: line-through;
      }

      .transform-preview-text {
        margin: 0;
        padding: var(--war-space-xs, 0.4rem);
        border: 1px solid var(--war-color-border);
        border-radius: var(--war-radius-sm, 0.25rem);
        background: var(--war-color-surface);
        white-space: pre-wrap;
      }

      .tool-select {
        min-block-size: var(--_control-min);
        padding-block: 0.15rem;
        padding-inline: var(--war-space-xs, 0.35rem);
        border: 1px solid var(--war-color-border);
        border-radius: var(--war-radius-sm, 0.25rem);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        font-size: var(--war-font-size-xs, 0.75rem);
      }

      .recent-value-option:hover,
      .recent-value-option:focus-visible {
        background: var(--war-color-surface-subtle, var(--war-color-surface));
        border-color: var(--war-color-border);
      }

      .sms-bar,
      .email-bar,
      .review-controls,
      .note-preview,
      .bio-preview,
      .debug-panel {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: var(--war-space-xs, 0.35rem);
        padding-block: var(--war-space-xs, 0.35rem);
        padding-inline: var(--_pad-x);
        border-block-start: 1px solid var(--war-color-border-subtle);
        background: var(--war-color-surface-subtle, var(--war-color-surface));
        font-size: var(--war-font-size-xs, 0.75rem);
      }
    `;
