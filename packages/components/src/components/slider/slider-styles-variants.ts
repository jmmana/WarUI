import { css } from 'lit';

/** Styles extracted from war-slider.ts (lines 2511-2760). */
export const sliderVariantsStyles = css`
      .arc-rail {
        fill: none;
        stroke: var(--_track-bg);
        stroke-linecap: round;
      }
      .arc-fill {
        fill: none;
        stroke: var(--_fill-bg);
        stroke-linecap: round;
      }
      .arc-readout {
        position: absolute;
        inset: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        pointer-events: none;
        text-align: center;
        padding: 16px;
      }
      .arc-value {
        font-size: var(--war-font-size-lg, 1.125rem);
        font-weight: 600;
        font-variant-numeric: tabular-nums;
        color: var(--war-color-text, currentColor);
      }
      .arc-label {
        font-size: var(--war-font-size-xs, 0.75rem);
        color: var(--war-color-text-muted, var(--war-color-text, currentColor));
      }

      /* SLID-A04-F10: Track image, hue, opacity, and checkerboard */
      .rail[data-checkerboard] {
        background-image: repeating-conic-gradient(
          var(--war-color-border) 0% 25%,
          var(--war-color-surface) 0% 50%
        );
        background-size: 10px 10px;
      }
      .rail-media {
        position: absolute;
        inset: 0;
        border-radius: inherit;
        pointer-events: none;
      }
      .rail-media[data-kind='hue'] {
        background: linear-gradient(
          to right,
          var(--war-color-danger),
          var(--war-color-warning),
          var(--war-color-success),
          var(--war-color-info),
          var(--war-color-primary),
          var(--war-color-danger)
        );
      }
      .base[data-orientation='vertical'] .rail-media[data-kind='hue'] {
        background: linear-gradient(
          to top,
          var(--war-color-danger),
          var(--war-color-warning),
          var(--war-color-success),
          var(--war-color-info),
          var(--war-color-primary),
          var(--war-color-danger)
        );
      }
      .rail-media[data-kind='opacity'] {
        background: linear-gradient(
          to right,
          transparent,
          var(--war-slider-track-tint, var(--war-color-primary))
        );
      }
      .base[data-orientation='vertical'] .rail-media[data-kind='opacity'] {
        background: linear-gradient(
          to top,
          transparent,
          var(--war-slider-track-tint, var(--war-color-primary))
        );
      }
      .rail-media[data-kind='url'] {
        background-size: cover;
        background-position: center;
      }

      /* SLID-A04-F11: Print and static rendering */
      .print-summary {
        display: none;
        margin: 0;
        font-size: var(--war-font-size-xs, 0.75rem);
        color: var(--war-color-text, currentColor);
        font-variant-numeric: tabular-nums;
      }
      .base[data-print] .print-summary {
        display: block;
      }
      .base[data-print] .bubble,
      .base[data-print] .step-btn,
      .base[data-print] .loader-row {
        display: none;
      }
      .base[data-print] .track,
      .base[data-print] .thumb {
        cursor: default;
        pointer-events: none;
      }
      .base[data-print] .fill {
        border: 1px solid currentColor;
      }
      .base[data-dir='rtl']:not([data-orientation='vertical']) .fill[data-gradient='temperature'] {
        background: linear-gradient(
          to left,
          var(--war-color-info),
          var(--war-color-success),
          var(--war-color-warning),
          var(--war-color-danger)
        );
      }
      .base[data-dir='rtl']:not([data-orientation='vertical']) .fill[data-gradient='semantic'] {
        background: linear-gradient(
          to left,
          var(--war-color-success),
          var(--war-color-warning),
          var(--war-color-danger)
        );
      }
      .base[data-dir='rtl']:not([data-orientation='vertical']) .fill[data-gradient='spectrum'] {
        background: linear-gradient(
          to left,
          var(--war-color-primary),
          var(--war-color-info),
          var(--war-color-success),
          var(--war-color-warning),
          var(--war-color-danger)
        );
      }
      .base[data-dir='rtl']:not([data-orientation='vertical']) .fill[data-gradient='accent'] {
        background: linear-gradient(
          to left,
          var(--war-color-surface-subtle, var(--war-color-border)),
          var(--war-color-primary)
        );
      }
      @media print {
        .print-summary {
          display: block;
        }
        .bubble,
        .step-btn,
        .loader-row {
          display: none !important;
        }
      }

      /* SLID-A04-F12: Floating and popover slider */
      .popover-root {
        position: relative;
        display: inline-block;
      }
      .popover-trigger {
        display: inline-flex;
        align-items: center;
        gap: var(--war-space-xs, 6px);
        padding: 6px 12px;
        border-radius: var(--war-radius-md, 6px);
        border: 1px solid var(--war-color-border);
        background: var(--war-color-surface);
        color: var(--war-color-text, currentColor);
        font: inherit;
        font-size: var(--war-font-size-sm, 0.875rem);
        cursor: pointer;
      }
      .popover-trigger:hover:not(:disabled) {
        border-color: var(--war-color-primary);
      }
      .popover-trigger:focus-visible {
        outline: 2px solid var(--_focus-ring);
        outline-offset: 2px;
      }
      .popover-trigger:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
      .popover-panel {
        position: absolute;
        top: calc(100% + 6px);
        inset-inline-start: 0;
        z-index: 20;
        min-inline-size: 220px;
        padding: var(--war-space-sm, 10px);
        border-radius: var(--war-radius-md, 8px);
        border: 1px solid var(--war-color-border);
        background: var(--war-color-surface-elevated, var(--war-color-surface));
        box-shadow: var(
          --war-slider-popover-shadow,
          var(--war-elevation-md, var(--war-shadow-md, none))
        );
      }
      .popover-panel[data-placement='top'] {
        top: auto;
        bottom: calc(100% + 6px);
      }
      .popover-panel[data-placement='start'] {
        top: 0;
        inset-inline-start: auto;
        inset-inline-end: calc(100% + 6px);
      }
      .popover-panel[data-placement='end'] {
        top: 0;
        inset-inline-start: calc(100% + 6px);
      }
      .popover-panel[data-portal] {
        position: relative;
        top: auto;
        bottom: auto;
        inset-inline-start: auto;
        inset-inline-end: auto;
        display: inline-block;
      }
      .popover-actions {
        display: flex;
        justify-content: flex-end;
        gap: var(--war-space-xs, 6px);
        margin-block-start: var(--war-space-sm, 8px);
      }
      .popover-btn {
        padding: 4px 10px;
        border-radius: var(--war-radius-sm, 4px);
        border: 1px solid var(--war-color-border);
        background: var(--war-color-surface);
        color: var(--war-color-text, currentColor);
        font: inherit;
        font-size: var(--war-font-size-xs, 0.75rem);
        cursor: pointer;
      }
      .popover-btn[data-primary] {
        background: var(--war-color-primary);
        border-color: var(--war-color-primary);
        color: var(--war-color-on-primary, var(--war-color-surface));
      }

      /* --- Area 05: Validation, warnings, presets, submit & link status --- */
      :host([data-invalid]) .fill {
        background: var(--war-color-danger);
      }
      :host([data-invalid]) .thumb {
        border-color: var(--war-color-danger);
      }
`;
