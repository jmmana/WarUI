import { css } from 'lit';

/** Styles extracted from war-slider.ts (lines 1769-2016). */
export const sliderThumbStyles = css`
      .thumb::after {
        content: '';
        position: absolute;
        inset: 50%;
        transform: translate(-50%, -50%);
        min-inline-size: max(24px, var(--_hit-size, 24px));
        min-block-size: max(24px, var(--_hit-size, 24px));
      }
      .thumb:focus-visible,
      .base[data-focused] .thumb:focus {
        outline: var(--war-focus-ring-width, var(--war-focus-width, 2px)) solid
          var(--_focus-ring);
        outline-offset: 2px;
      }
      .thumb:focus:not(:focus-visible) {
        outline: none;
      }
      .bubble {
        position: absolute;
        bottom: calc(100% + 8px);
        left: 50%;
        transform: translateX(-50%);
        padding: 2px 6px;
        border-radius: var(--war-slider-bubble-radius, var(--war-radius-sm, 4px));
        border: var(--war-slider-border-width, var(--war-border-width, 1px))
          solid var(--_bubble-border);
        background: var(--_bubble-bg);
        color: var(--_bubble-text);
        font-size: var(--war-font-size-xs, 0.75rem);
        font-variant-numeric: var(--war-slider-numeric, tabular-nums);
        inline-size: max-content;
        max-inline-size: min(18rem, 80vw);
        white-space: normal;
        overflow-wrap: anywhere;
        text-align: center;
        pointer-events: auto;
        box-shadow: var(--war-slider-bubble-shadow, var(--war-elevation-sm, var(--war-shadow-sm, none)));
        z-index: 3;
      }
      .bubble[data-edge='start'] {
        left: 0;
        transform: translateX(0);
      }
      .bubble[data-edge='end'] {
        left: auto;
        right: 0;
        transform: translateX(0);
      }
      .base[data-orientation='vertical'] .bubble {
        bottom: auto;
        top: 50%;
        left: calc(100% + 8px);
        right: auto;
        transform: translateY(-50%);
      }
      .base[data-orientation='vertical'] .bubble[data-edge='start'] {
        top: 0;
        transform: translateY(0);
      }
      .base[data-orientation='vertical'] .bubble[data-edge='end'] {
        top: auto;
        bottom: 0;
        transform: translateY(0);
      }
      .sr-only {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
        border: 0;
      }
      .timezone {
        display: inline-flex;
        align-items: center;
        padding: 1px 6px;
        border-radius: var(--war-radius-sm, 4px);
        border: 1px solid var(--war-color-border);
        background: var(--war-color-surface-subtle, var(--war-color-surface));
        color: var(--war-color-text-muted, var(--war-color-text, currentColor));
        font-size: var(--war-font-size-xs, 0.75rem);
        font-variant-numeric: tabular-nums;
      }
      .readout {
        display: inline-flex;
        align-items: center;
        font-size: var(--war-font-size-sm, 0.875rem);
        font-variant-numeric: tabular-nums;
        color: var(--war-color-text, currentColor);
        white-space: nowrap;
      }
      .readout[data-position='top'],
      .readout[data-position='bottom'] {
        display: block;
      }
      .end-icon {
        flex: 0 0 auto;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-inline-size: 20px;
        min-block-size: 20px;
        color: var(--war-color-text-muted, var(--war-color-text, currentColor));
        font-size: var(--war-font-size-sm, 0.875rem);
        line-height: 1;
        user-select: none;
      }
      .end-icon svg {
        inline-size: 18px;
        block-size: 18px;
        display: block;
      }
      .base[data-dir='rtl'] .end-icon[data-mirror] svg {
        transform: scaleX(-1);
      }
      .track-column {
        flex: 1 1 auto;
        display: flex;
        flex-direction: column;
        gap: 2px;
        min-inline-size: 0;
        inline-size: 100%;
      }
      .base[data-orientation='vertical'] .track-column {
        inline-size: auto;
        block-size: 100%;
        align-items: center;
      }
      .zones {
        position: absolute;
        inset: 0;
        pointer-events: none;
      }
      .zone {
        position: absolute;
        inset-block: 0;
        background: color-mix(in srgb, var(--war-color-border) 50%, transparent);
      }
      .base[data-orientation='vertical'] .zone {
        inset-block: auto;
        inset-inline: 0;
      }
      .zone[data-tone='info'] {
        background: color-mix(in srgb, var(--war-color-info) 38%, transparent);
      }
      .zone[data-tone='success'] {
        background: color-mix(in srgb, var(--war-color-success) 38%, transparent);
      }
      .zone[data-tone='warning'] {
        background: color-mix(in srgb, var(--war-color-warning) 42%, transparent);
      }
      .zone[data-tone='danger'] {
        background: color-mix(in srgb, var(--war-color-danger) 42%, transparent);
      }
      .zone-labels {
        position: relative;
        display: block;
        inline-size: 100%;
        min-block-size: 1.25em;
        font-size: var(--war-font-size-xs, 0.75rem);
        color: var(--war-color-text-muted, var(--war-color-text, currentColor));
      }
      .zone-label {
        position: absolute;
        top: 0;
        transform: translateX(-50%);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        max-inline-size: 8rem;
      }
      .zone-label[data-active] {
        color: var(--war-color-text, currentColor);
        font-weight: 600;
      }
      .markers {
        position: absolute;
        inset: 0;
        pointer-events: none;
      }
      .marker {
        position: absolute;
        top: 50%;
        transform: translate(-50%, -50%);
        display: flex;
        flex-direction: column;
        align-items: center;
      }
      .base[data-orientation='vertical'] .marker {
        left: 50%;
        top: auto;
        transform: translate(-50%, 50%);
      }
      .marker-pin {
        inline-size: 8px;
        block-size: 8px;
        transform: rotate(45deg);
        background: var(--war-color-surface);
        border: 2px solid var(--war-color-primary);
        box-sizing: border-box;
      }
      .marker[data-kind='recommended'] .marker-pin {
        border-color: var(--war-color-success);
      }
      .marker[data-kind='default'] .marker-pin {
        border-color: var(--war-color-text-muted, var(--war-color-border));
      }
      .marker-label {
        position: absolute;
        top: calc(100% + 6px);
        font-size: var(--war-font-size-xs, 0.75rem);
        color: var(--war-color-text-muted, var(--war-color-text, currentColor));
        white-space: nowrap;
      }
      .ticks {
        position: relative;
        display: block;
        inline-size: 100%;
        min-block-size: calc(var(--war-font-size-xs, 0.75rem) * 1.6 + 8px);
        pointer-events: none;
        user-select: none;
      }
      .tick {
        position: absolute;
        top: 0;
        transform: translateX(-50%);
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 2px;
      }
      .ticks[data-position='above'] .tick {
        flex-direction: column-reverse;
        top: auto;
        bottom: 0;
      }
      .tick-line {
        inline-size: 1px;
        block-size: 6px;
        background: var(--_mark-color);
      }
      .tick[data-minor] .tick-line {
        block-size: 3px;
        opacity: 0.55;
      }
`;
