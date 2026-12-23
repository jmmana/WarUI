import { css } from 'lit';

/** Styles extracted from war-slider.ts (lines 2761-3009). */
export const sliderModesStyles = css`
      :host([data-warning]:not([data-invalid])) .fill {
        background: var(--war-color-warning);
      }
      :host([data-warning]:not([data-invalid])) .thumb {
        border-color: var(--war-color-warning);
      }
      .presets {
        display: flex;
        flex-wrap: wrap;
        gap: var(--war-space-xs, 0.25rem);
        margin-block-start: var(--war-space-xs, 0.25rem);
      }
      .preset-btn {
        font: inherit;
        font-size: var(--war-font-size-xs, 0.75rem);
        line-height: 1.25;
        padding: 0.2rem 0.55rem;
        border-radius: var(--war-radius-sm, 0.25rem);
        border: 1px solid var(--war-color-border);
        background: var(--war-color-surface);
        color: var(--war-color-text, currentColor);
        cursor: pointer;
      }
      .preset-btn:hover:not(:disabled) {
        background: var(--war-color-surface-subtle, var(--war-color-surface));
        border-color: var(--war-color-primary);
      }
      .preset-btn[data-active] {
        background: var(--war-color-primary);
        border-color: var(--war-color-primary);
        color: var(--war-color-primary-contrast, var(--war-color-surface));
        font-weight: 600;
      }
      .preset-btn:focus-visible {
        outline: 2px solid var(--_focus-ring);
        outline-offset: 2px;
      }
      .preset-btn:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
      .validation-error {
        display: flex;
        flex-direction: column;
        gap: 0.125rem;
        margin: 0;
        font-size: var(--war-font-size-xs, 0.75rem);
        color: var(--war-color-danger);
      }
      .warning-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--war-space-xs, 0.375rem);
        padding: 0.3rem 0.5rem;
        border-radius: var(--war-radius-sm, 0.25rem);
        border: 1px solid var(--war-color-warning);
        background: color-mix(
          in srgb,
          var(--war-color-warning) 14%,
          var(--war-color-surface)
        );
        font-size: var(--war-font-size-xs, 0.75rem);
        color: var(--war-color-text, currentColor);
      }
      .warning-suggestion {
        color: var(--war-color-text-muted, var(--war-color-text, currentColor));
      }
      .warning-confirm {
        font: inherit;
        font-size: inherit;
        padding: 0.125rem 0.45rem;
        border-radius: var(--war-radius-sm, 0.25rem);
        border: 1px solid var(--war-color-warning);
        background: var(--war-color-surface);
        color: var(--war-color-text, currentColor);
        cursor: pointer;
      }
      .warning-confirm:focus-visible {
        outline: 2px solid var(--_focus-ring);
        outline-offset: 2px;
      }
      .submit-status {
        margin: 0;
        font-size: var(--war-font-size-xs, 0.75rem);
        color: var(--war-color-success);
      }
      .link-note {
        margin: 0;
        font-size: var(--war-font-size-xs, 0.75rem);
        color: var(--war-color-text-muted, var(--war-color-text, currentColor));
      }

      /* --- Area 06: Media, devices, streaming, scheduling, compare, rating, speed, debug --- */
      .icon-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        inline-size: 28px;
        block-size: 28px;
        padding: 0;
        border-radius: var(--war-radius-sm, 0.25rem);
        border: 1px solid var(--war-color-border);
        background: var(--war-color-surface);
        color: var(--war-color-text, currentColor);
        cursor: pointer;
        flex: 0 0 auto;
      }
      .icon-btn svg {
        inline-size: 16px;
        block-size: 16px;
      }
      .icon-btn:hover:not(:disabled) {
        border-color: var(--war-color-primary);
      }
      .icon-btn[aria-pressed='true'] {
        background: var(--war-color-surface-subtle, var(--war-color-surface));
        color: var(--war-color-danger);
        border-color: var(--war-color-danger);
      }
      .icon-btn:focus-visible,
      .action-btn:focus-visible,
      .rating-stop:focus-visible,
      .speed-btn:focus-visible {
        outline: 2px solid var(--_focus-ring);
        outline-offset: 2px;
      }
      .base[data-muted] .fill {
        background: var(--war-color-text-muted, var(--war-color-border));
      }
      .buffered-ranges {
        position: absolute;
        inset: 0;
        pointer-events: none;
        overflow: hidden;
        border-radius: inherit;
      }
      .buffered-range {
        position: absolute;
        inset-block: 0;
        background: color-mix(in srgb, currentColor 22%, transparent);
      }
      .base[data-orientation='vertical'] .buffered-range {
        inset-block: auto;
        inset-inline: 0;
      }
      .chapters {
        position: absolute;
        inset: 0;
        pointer-events: none;
      }
      .chapter {
        position: absolute;
        inset-block: -2px;
        inline-size: 2px;
        background: var(--war-color-surface);
        transform: translateX(-50%);
      }
      .scrub-thumb {
        display: block;
        inline-size: 96px;
        block-size: 54px;
        object-fit: cover;
        border-radius: var(--war-radius-sm, 4px);
        margin-block-end: 4px;
      }
      .effect-preview {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--war-space-sm, 0.5rem);
        padding: var(--war-space-sm, 0.5rem);
        border-radius: var(--war-radius-md, 0.5rem);
        border: 1px solid var(--war-color-border);
        background: linear-gradient(
          135deg,
          var(--war-color-primary) 0%,
          var(--war-color-surface-elevated, var(--war-color-surface)) 65%
        );
        color: var(--war-color-text, currentColor);
        font-size: var(--war-font-size-xs, 0.75rem);
      }
      .zoom-controls,
      .speed-controls,
      .rating-stops,
      .utility-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--war-space-xs, 0.25rem);
      }
      .action-btn,
      .rating-stop,
      .speed-btn {
        font: inherit;
        font-size: var(--war-font-size-xs, 0.75rem);
        line-height: 1.25;
        padding: 0.2rem 0.5rem;
        border-radius: var(--war-radius-sm, 0.25rem);
        border: 1px solid var(--war-color-border);
        background: var(--war-color-surface);
        color: var(--war-color-text, currentColor);
        cursor: pointer;
      }
      .action-btn:hover:not(:disabled),
      .rating-stop:hover:not(:disabled),
      .speed-btn:hover:not(:disabled) {
        border-color: var(--war-color-primary);
      }
      .rating-stop[data-active],
      .speed-btn[data-active] {
        background: var(--war-color-primary);
        border-color: var(--war-color-primary);
        color: var(--war-color-primary-contrast, var(--war-color-surface));
        font-weight: 600;
      }
      .action-btn:disabled,
      .rating-stop:disabled,
      .speed-btn:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
      .pending-marker {
        position: absolute;
        inset-block-start: 50%;
        inline-size: 8px;
        block-size: 8px;
        border-radius: var(--war-radius-full, 9999px);
        background: var(--war-color-warning);
        border: 1px solid var(--war-color-surface);
        transform: translate(-50%, -50%);
        pointer-events: none;
        z-index: 2;
      }
      .pending-status,
      .schedule-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--war-space-xs, 0.375rem);
        font-size: var(--war-font-size-xs, 0.75rem);
        color: var(--war-color-text-muted, var(--war-color-text, currentColor));
      }
      .schedule-row {
        padding: 0.25rem 0.5rem;
        border-radius: var(--war-radius-sm, 0.25rem);
        border: 1px solid var(--war-color-border);
        background: var(--war-color-surface-subtle, var(--war-color-surface));
      }
`;
