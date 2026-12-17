import { css } from 'lit';

/** Styles extracted from war-slider.ts (lines 3010-3252). */
export const sliderFormsStyles = css`
      .compare-stage {
        position: relative;
        inline-size: 100%;
        min-block-size: 160px;
        aspect-ratio: var(--_compare-ratio, 16 / 9);
        overflow: hidden;
        border-radius: var(--war-radius-md, 0.5rem);
        border: 1px solid var(--war-color-border);
        background: var(--war-color-surface-subtle, var(--war-color-surface));
        cursor: ew-resize;
        user-select: none;
      }
      .compare-layer {
        position: absolute;
        inset: 0;
        overflow: hidden;
      }
      .compare-layer img,
      .compare-layer ::slotted(*) {
        display: block;
        inline-size: 100%;
        block-size: 100%;
        object-fit: cover;
      }
      .compare-label {
        position: absolute;
        inset-block-start: var(--war-space-xs, 0.375rem);
        padding: 0.15rem 0.45rem;
        border-radius: var(--war-radius-sm, 0.25rem);
        background: color-mix(in srgb, var(--war-color-surface) 82%, transparent);
        color: var(--war-color-text, currentColor);
        font-size: var(--war-font-size-xs, 0.75rem);
        pointer-events: none;
      }
      .compare-label[data-side='before'] {
        inset-inline-start: var(--war-space-xs, 0.375rem);
      }
      .compare-label[data-side='after'] {
        inset-inline-end: var(--war-space-xs, 0.375rem);
      }
      .compare-divider {
        position: absolute;
        inset-block: 0;
        inline-size: 2px;
        background: var(--war-color-surface);
        box-shadow: 0 0 0 1px var(--war-color-border);
        transform: translateX(-50%);
        pointer-events: none;
      }
      .compare-divider .thumb {
        pointer-events: auto;
        inset-block-start: 50%;
        inset-inline-start: 50%;
      }
      .base[data-untouched] .thumb {
        border-style: dashed;
        border-color: var(--war-color-text-muted, var(--war-color-border));
      }
      .speed-preview {
        display: inline-flex;
        align-items: center;
        gap: 0.35rem;
        font-size: var(--war-font-size-xs, 0.75rem);
      }
      .speed-dot {
        display: inline-block;
        inline-size: 8px;
        block-size: 8px;
        border-radius: var(--war-radius-full, 9999px);
        background: var(--war-color-primary);
        animation: war-slider-pulse var(--_speed-dur, 1s) ease-in-out infinite;
      }
      .speed-preview[data-paused] .speed-dot,
      .speed-preview[data-reduced-motion] .speed-dot {
        animation: none;
        opacity: 0.6;
      }
      @keyframes war-slider-pulse {
        0%,
        100% {
          transform: scale(0.8);
          opacity: 0.55;
        }
        50% {
          transform: scale(1.25);
          opacity: 1;
        }
      }
      .debug-panel {
        margin: 0;
        padding: var(--war-space-xs, 0.4rem);
        border-radius: var(--war-radius-sm, 0.25rem);
        border: 1px solid var(--war-color-border);
        background: var(--war-color-surface-subtle, var(--war-color-surface));
        color: var(--war-color-text, currentColor);
        font-family: var(--war-font-mono, ui-monospace, monospace);
        font-size: 0.7rem;
        line-height: 1.35;
        overflow-x: auto;
        white-space: pre-wrap;
      }
      .base[data-animate='false'] .fill,
      .base[data-animate='false'] .thumb,
      .base[data-animate='false'] .histogram-bar,
      .base[data-animate='false'] .speed-dot {
        transition: none !important;
        animation: none !important;
      }
      .base[data-size-tier='minimal'] .ticks,
      .base[data-size-tier='minimal'] .zone-labels,
      .base[data-size-tier='minimal'] .end-labels,
      .base[data-size-tier='minimal'] .histogram,
      .base[data-size-tier='minimal'] .preview,
      .base[data-size-tier='minimal'] .marks {
        display: none;
      }
      .data-summary,
      .partial-status,
      .lazy-placeholder,
      .empty-hint {
        margin: 0;
        font-size: var(--war-font-size-xs, 0.75rem);
        color: var(--war-color-text-muted, var(--war-color-text, currentColor));
      }
      .diagnostics-panel {
        margin: 0;
        padding: var(--war-space-xs, 0.4rem) var(--war-space-sm, 0.6rem);
        border-radius: var(--war-radius-sm, 0.25rem);
        border: 1px solid var(--war-color-border);
        background: var(--war-color-surface-subtle, var(--war-color-surface));
        color: var(--war-color-text, currentColor);
        font-size: var(--war-font-size-xs, 0.75rem);
        display: flex;
        flex-direction: column;
        gap: var(--war-space-xs, 0.35rem);
      }
      .diagnostics-header {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: var(--war-space-xs, 0.35rem);
      }
      .diagnostics-actions {
        display: flex;
        flex-wrap: wrap;
        gap: var(--war-space-xs, 0.25rem);
      }
      .diagnostics-pre {
        margin: 0;
        font-family: var(--war-font-mono, ui-monospace, monospace);
        font-size: 0.68rem;
        line-height: 1.35;
        overflow-x: auto;
        white-space: pre-wrap;
      }
      .text-alternative {
        margin: 0;
        font-size: var(--war-font-size-xs, 0.75rem);
        color: var(--war-color-text-muted, var(--war-color-text, currentColor));
        overflow-wrap: anywhere;
      }
      .keymap-panel {
        margin: 0;
        padding: var(--war-space-xs, 0.4rem) var(--war-space-sm, 0.6rem);
        border-radius: var(--war-radius-sm, 0.25rem);
        border: 1px solid var(--war-color-border);
        background: var(--war-color-surface-subtle, var(--war-color-surface));
        font-size: var(--war-font-size-xs, 0.75rem);
      }
      .keymap-title {
        margin: 0 0 var(--war-space-xs, 0.25rem) 0;
        font-weight: 600;
      }
      .keymap-list {
        margin: 0;
        padding: 0;
        list-style: none;
        display: grid;
        gap: 2px;
      }
      .keymap-item {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        gap: var(--war-space-xs, 0.35rem);
      }
      .keymap-key {
        font-family: var(--war-font-mono, ui-monospace, monospace);
        padding: 1px 4px;
        border-radius: var(--war-radius-xs, 2px);
        border: 1px solid var(--war-color-border);
        background: var(--war-color-surface);
      }
      .keyboard-alternatives {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--war-space-xs, 0.35rem);
      }
      .base {
        min-inline-size: 0;
        max-inline-size: 100%;
        box-sizing: border-box;
      }
      .track-column,
      .control-row,
      .header,
      .presets,
      .rating-stops,
      .speed-controls,
      .zoom-controls,
      .end-labels {
        min-inline-size: 0;
        max-inline-size: 100%;
      }
      .header,
      .presets,
      .rating-stops,
      .speed-controls,
      .zoom-controls,
      .end-labels {
        flex-wrap: wrap;
      }
      .base[data-touch-targets='comfortable'] {
        --_hit-size: 36px;
      }
      .base[data-touch-targets='large'] {
        --_hit-size: 44px;
      }
      .base[data-touch-targets='comfortable'] .step-btn,
      .base[data-touch-targets='comfortable'] .icon-btn,
      .base[data-touch-targets='comfortable'] .action-btn,
      .base[data-touch-targets='comfortable'] .preset-btn,
      .base[data-touch-targets='comfortable'] .rating-stop,
      .base[data-touch-targets='comfortable'] .speed-btn,
      .base[data-touch-targets='comfortable'] .popover-btn,
      .base[data-touch-targets='comfortable'] .popover-trigger,
      .base[data-touch-targets='comfortable'] .retry-btn,
      .base[data-touch-targets='comfortable'] .warning-confirm {
        min-inline-size: 36px;
        min-block-size: 36px;
      }
`;
