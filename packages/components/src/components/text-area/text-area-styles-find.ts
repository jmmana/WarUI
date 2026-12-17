import { css } from 'lit';

/** Stylesheet of the text area: find rules. */
export const textAreaFindStyles = css`
      .tool-btn:disabled {
        opacity: var(--war-opacity-disabled, 0.5);
        cursor: not-allowed;
      }

      .tool-btn:focus-visible {
        outline: 2px solid var(--war-color-primary, Highlight);
        outline-offset: 1px;
      }

      .find-bar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--war-space-xs, 0.25rem);
        padding: var(--war-space-xs, 0.375rem);
        border-block-end: var(--war-border-width, 1px) solid
          var(--war-color-border-subtle, var(--war-color-border));
        background: var(--war-color-surface-subtle, var(--war-color-surface));
      }

      .find-input {
        flex: 1 1 8rem;
        min-inline-size: 6rem;
        padding-block: var(--war-space-2xs, 0.15rem);
        padding-inline: var(--war-space-xs, 0.375rem);
        border: var(--war-border-width, 1px) solid var(--war-color-border);
        border-radius: var(--war-radius-sm, 0.25rem);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        font: inherit;
        font-size: var(--war-font-size-xs, 0.75rem);
      }

      .find-count {
        font-size: var(--war-font-size-xs, 0.75rem);
        color: var(--war-color-on-surface-muted, GrayText);
        font-variant-numeric: tabular-nums;
        padding-inline: var(--war-space-2xs, 0.125rem);
      }

      .popover-panel {
        position: relative;
        z-index: 5;
        margin-inline: var(--war-space-xs, 0.375rem);
        margin-block-end: var(--war-space-xs, 0.375rem);
        padding: var(--war-space-xs, 0.375rem);
        border: var(--war-border-width, 1px) solid var(--war-color-border);
        border-radius: var(--war-radius-md, 0.375rem);
        background: var(--war-color-surface-elevated, var(--war-color-surface));
        box-shadow: var(--war-shadow-md, none);
      }

      .mention-list,
      .snippets-menu {
        list-style: none;
        margin: 0;
        padding: 0;
        max-block-size: 12rem;
        overflow-y: auto;
      }

      .mention-option,
      .snippet-option {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: var(--war-space-sm, 0.5rem);
        inline-size: 100%;
        padding-block: var(--war-space-xs, 0.25rem);
        padding-inline: var(--war-space-xs, 0.375rem);
        border: 0;
        border-radius: var(--war-radius-sm, 0.25rem);
        background: transparent;
        color: var(--war-color-on-surface);
        font: inherit;
        font-size: var(--war-font-size-sm, 0.875rem);
        text-align: start;
        cursor: pointer;
      }

      .mention-option[aria-selected='true'],
      .mention-option:hover,
      .snippet-option:hover {
        background: var(--war-color-primary-container);
        color: var(--war-color-on-primary-container, var(--war-color-on-surface));
      }

      .snippet-option:focus-visible {
        background: var(--war-color-primary-container);
        color: var(--war-color-on-primary-container, var(--war-color-on-surface));
        outline: 2px solid var(--war-color-primary, Highlight);
        outline-offset: 1px;
      }

      .option-meta {
        font-size: var(--war-font-size-xs, 0.75rem);
        color: var(--war-color-on-surface-muted, GrayText);
      }

      .speech-status {
        margin: 0;
        padding-block: var(--war-space-2xs, 0.125rem);
        padding-inline: var(--war-space-xs, 0.375rem);
        font-size: var(--war-font-size-xs, 0.75rem);
        color: var(--war-color-primary);
      }

      .speech-status.is-error {
        color: var(--war-color-danger);
      }

      .hidden-file-input {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        opacity: 0;
        pointer-events: none;
      }

      .textarea {
        position: relative;
        z-index: 1;
        display: block;
        inline-size: 100%;
        max-inline-size: 100%;
        padding-block: calc(var(--_pad-y) + var(--_floating-offset, 0px))
          var(--_pad-y);
        padding-inline: var(--_pad-x);
        border: 0;
        border-radius: inherit;
        background: transparent;
        color: var(
          --war-text-area-color,
          var(
            --war-textarea-color,
            var(--war-color-on-surface, var(--_ta-theme-on-surface))
          )
        );
        font-family: var(--_font-family);
        font-size: var(--_font-size);
        font-weight: var(
          --war-text-area-font-weight,
          var(--war-font-weight-normal, 400)
        );
        font-variant-numeric: var(--war-text-area-value-numeric, normal);
        line-height: var(--_line-height);
        letter-spacing: inherit;
        tab-size: inherit;
        min-block-size: calc(
          var(--_min-rows, 3) * 1em * var(--_line-height-factor, 1.5) +
            var(--_pad-y) * 2 + var(--_floating-offset, 0px)
        );
        text-align: start;
        outline: none;
        transition: height var(--war-duration-fast, 120ms) ease;
      }

      .textarea::selection {
        background: var(
          --war-text-area-selection-bg,
          var(--war-color-primary-container, var(--_ta-theme-primary-container))
        );
        color: var(
          --war-text-area-selection-color,
          var(
            --war-color-on-primary-container,
            var(--_ta-theme-on-primary-container)
          )
        );
      }

      .empty-slot-overlay {
        position: absolute;
        inset-block-start: calc(var(--_pad-y) + var(--_floating-offset, 0px));
        inset-inline: var(--_pad-x);
        z-index: 2;
        pointer-events: none;
        color: var(
          --war-text-area-placeholder-color,
          var(--war-color-on-surface-muted, var(--_ta-theme-on-surface-muted))
        );
        font-family: var(--_font-family);
        font-size: var(--_font-size);
        line-height: var(--_line-height);
      }

      .textarea.has-syntax-highlight {
        color: transparent;
        caret-color: var(
          --war-textarea-color,
          var(--war-text-area-color, var(--war-color-on-surface))
        );
      }

      .textarea.scrollbar-hidden {
        scrollbar-width: none;
      }

      .textarea.scrollbar-hidden::-webkit-scrollbar {
        display: none;
      }

      @media (pointer: fine) {
        .textarea.scrollbar-styled {
          scrollbar-width: thin;
          scrollbar-color: var(
              --war-textarea-scrollbar-thumb,
              var(--war-color-border)
            )
            var(--war-textarea-scrollbar-track, transparent);
        }

        .textarea.scrollbar-styled::-webkit-scrollbar {
          inline-size: var(--war-textarea-scrollbar-size, 0.5rem);
          block-size: var(--war-textarea-scrollbar-size, 0.5rem);
        }

        .textarea.scrollbar-styled::-webkit-scrollbar-track {
          background: var(--war-textarea-scrollbar-track, transparent);
        }

        .textarea.scrollbar-styled::-webkit-scrollbar-thumb {
          background: var(
            --war-textarea-scrollbar-thumb,
            var(--war-color-border)
          );
          border-radius: var(--war-radius-full, 9999px);
        }
      }
    `;
