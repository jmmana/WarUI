import { css } from 'lit';

/** Styles extracted from war-slider.ts (lines 1280-1519). */
export const sliderBaseStyles = css`
      :host {
        display: block;
        inline-size: 100%;
        font-family: var(
          --war-slider-font-family,
          var(--war-font-family, system-ui, sans-serif)
        );
        color: var(
          --war-slider-label-color,
          var(--war-color-text, var(--war-color-on-surface, var(--_theme-text, currentColor)))
        );
        --_track-size: var(--war-slider-track-size, 6px);
        --_thumb-size: var(--war-slider-thumb-size, 20px);
        --_track-bg: var(
          --war-slider-track-color,
          var(--war-color-border, var(--_theme-border))
        );
        --_fill-bg: var(
          --war-slider-fill-color,
          var(--war-color-primary, var(--_theme-primary))
        );
        --_thumb-bg: var(
          --war-slider-thumb-color,
          var(--war-color-surface, var(--_theme-surface))
        );
        --_thumb-border: var(
          --war-slider-thumb-border,
          var(--war-color-primary, var(--_theme-primary))
        );
        --_focus-ring: var(
          --war-slider-focus-ring,
          var(--war-color-focus-ring, var(--war-color-focus, var(--war-color-primary, var(--_theme-focus-ring))))
        );
        --_hover-ring: var(
          --war-slider-hover-ring,
          color-mix(in srgb, var(--_focus-ring) 20%, transparent)
        );
        --_bubble-bg: var(
          --war-slider-bubble-bg,
          var(--war-color-surface-elevated, var(--war-color-surface, var(--_theme-surface)))
        );
        --_bubble-text: var(
          --war-slider-bubble-text,
          var(--war-color-text, var(--war-color-on-surface, var(--_theme-text, currentColor)))
        );
        --_bubble-border: var(
          --war-slider-bubble-border,
          var(--war-color-border, var(--_theme-border))
        );
        --_mark-color: var(
          --war-slider-mark-color,
          var(--war-color-text-muted, var(--war-color-neutral, var(--_theme-text-muted, currentColor)))
        );
      }
      :host([hidden]) {
        display: none;
      }
      :host([orientation='vertical']) {
        display: inline-block;
        inline-size: auto;
        block-size: var(--war-slider-vertical-size, 180px);
      }
      :host([data-war-test-mode]) * {
        transition-duration: 0ms !important;
      }
      :host([data-focus-visible]) {
        outline: var(--war-focus-ring-width, var(--war-focus-width, 2px)) solid
          var(--_focus-ring);
        outline-offset: var(--war-focus-ring-offset, 2px);
        border-radius: var(--war-radius-sm, 4px);
      }
      .base {
        display: flex;
        flex-direction: column;
        gap: var(
          --war-slider-gap,
          var(--war-slider-density-gap, var(--war-space-xs, 4px))
        );
        padding-inline: var(--war-slider-padding-inline, 0);
        inline-size: 100%;
        block-size: 100%;
        line-height: var(--war-slider-line-height, 1.4);
      }
      .bidi-isolate {
        unicode-bidi: isolate;
      }
      .base[data-bidi='plaintext'] .bidi-isolate {
        unicode-bidi: plaintext;
      }
      .base[data-bidi='off'] .bidi-isolate {
        unicode-bidi: normal;
      }
      .base[data-has-line-height] .label,
      .base[data-has-line-height] .value,
      .base[data-has-line-height] .readout,
      .base[data-has-line-height] .tick-label,
      .base[data-has-line-height] .min-label,
      .base[data-has-line-height] .max-label,
      .base[data-has-line-height] .zone-label,
      .base[data-has-line-height] .marker-label,
      .base[data-has-line-height] .stop,
      .base[data-has-line-height] .preset-btn {
        line-height: var(--war-slider-line-height, 1.6);
        overflow: visible;
        padding-block: 2px;
      }
      .base[data-writing-mode='vertical-rl'] .label,
      .base[data-writing-mode='vertical-rl'] .value,
      .base[data-writing-mode='vertical-rl'] .readout,
      .base[data-writing-mode='vertical-rl'] .tick-label,
      .base[data-writing-mode='vertical-rl'] .min-label,
      .base[data-writing-mode='vertical-rl'] .max-label,
      .base[data-writing-mode='vertical-rl'] .zone-label,
      .base[data-writing-mode='vertical-rl'] .marker-label,
      .base[data-writing-mode='vertical-rl'] .stop,
      .base[data-writing-mode='vertical-rl'] .preset-btn {
        writing-mode: vertical-rl;
        text-orientation: mixed;
        overflow: visible;
        max-inline-size: none;
        padding-block: 4px;
      }
      .base[data-writing-mode='vertical-lr'] .label,
      .base[data-writing-mode='vertical-lr'] .value,
      .base[data-writing-mode='vertical-lr'] .readout,
      .base[data-writing-mode='vertical-lr'] .tick-label,
      .base[data-writing-mode='vertical-lr'] .min-label,
      .base[data-writing-mode='vertical-lr'] .max-label,
      .base[data-writing-mode='vertical-lr'] .zone-label,
      .base[data-writing-mode='vertical-lr'] .marker-label,
      .base[data-writing-mode='vertical-lr'] .stop,
      .base[data-writing-mode='vertical-lr'] .preset-btn {
        writing-mode: vertical-lr;
        text-orientation: mixed;
        overflow: visible;
        max-inline-size: none;
        padding-block: 4px;
      }
      .base[data-writing-mode='sideways-rl'] .label,
      .base[data-writing-mode='sideways-rl'] .value,
      .base[data-writing-mode='sideways-rl'] .readout,
      .base[data-writing-mode='sideways-rl'] .tick-label,
      .base[data-writing-mode='sideways-rl'] .min-label,
      .base[data-writing-mode='sideways-rl'] .max-label,
      .base[data-writing-mode='sideways-rl'] .zone-label,
      .base[data-writing-mode='sideways-rl'] .marker-label,
      .base[data-writing-mode='sideways-rl'] .stop,
      .base[data-writing-mode='sideways-rl'] .preset-btn {
        writing-mode: sideways-rl;
        overflow: visible;
        max-inline-size: none;
        padding-block: 4px;
      }
      .base[data-writing-mode='sideways-lr'] .label,
      .base[data-writing-mode='sideways-lr'] .value,
      .base[data-writing-mode='sideways-lr'] .readout,
      .base[data-writing-mode='sideways-lr'] .tick-label,
      .base[data-writing-mode='sideways-lr'] .min-label,
      .base[data-writing-mode='sideways-lr'] .max-label,
      .base[data-writing-mode='sideways-lr'] .zone-label,
      .base[data-writing-mode='sideways-lr'] .marker-label,
      .base[data-writing-mode='sideways-lr'] .stop,
      .base[data-writing-mode='sideways-lr'] .preset-btn {
        writing-mode: sideways-lr;
        overflow: visible;
        max-inline-size: none;
        padding-block: 4px;
      }
      .base:not([data-writing-mode='horizontal-tb']) .ticks,
      .base:not([data-writing-mode='horizontal-tb']) .zone-labels,
      .base:not([data-writing-mode='horizontal-tb']) .end-labels,
      .base:not([data-writing-mode='horizontal-tb']) .stops {
        min-block-size: max-content;
        overflow: visible;
      }
      .header {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: var(--war-space-sm, 8px);
        font-size: var(
          --war-slider-font-size,
          var(--war-slider-density-font, var(--war-font-size-sm, 0.875rem))
        );
      }
      .header-meta {
        display: inline-flex;
        align-items: center;
        flex-wrap: wrap;
        gap: var(--war-space-xs, 6px);
        min-inline-size: 0;
      }
      .label {
        font-weight: var(
          --war-slider-label-font-weight,
          var(--war-font-weight-semibold, 600)
        );
        color: var(
          --war-slider-label-color,
          var(--war-color-text, var(--war-color-on-surface, var(--_theme-text, currentColor)))
        );
        min-inline-size: 0;
        overflow-wrap: anywhere;
      }
      .value {
        font-size: var(
          --war-slider-value-font-size,
          var(--war-slider-font-size, var(--war-font-size-sm, 0.875rem))
        );
        font-variant-numeric: var(--war-slider-numeric, tabular-nums);
        color: var(
          --war-slider-value-color,
          var(--war-color-text-muted, var(--war-color-secondary, var(--_theme-text-muted, currentColor)))
        );
      }
      .step-hint {
        display: inline-flex;
        align-items: center;
        padding: 1px 6px;
        border-radius: var(--war-radius-sm, 4px);
        border: 1px solid var(--war-color-border);
        background: var(--_bubble-bg);
        color: var(--war-color-text, currentColor);
        font-size: var(--war-font-size-xs, 0.75rem);
        font-variant-numeric: tabular-nums;
      }
      .control-row {
        display: flex;
        align-items: center;
        gap: var(--war-space-xs, 6px);
        inline-size: 100%;
      }
      .base[data-orientation='vertical'] .control-row {
        flex-direction: column-reverse;
        inline-size: auto;
        block-size: 100%;
      }
      .base[data-orientation='vertical'][data-reverse] .control-row {
        flex-direction: column;
      }
`;
