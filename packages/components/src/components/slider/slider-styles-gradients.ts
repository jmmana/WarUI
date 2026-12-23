import { css } from 'lit';

/** Styles extracted from war-slider.ts (lines 2263-2510). */
export const sliderGradientsStyles = css`
      :host([size='lg']) {
        --_track-size: var(--war-slider-track-size, 10px);
        --_thumb-size: var(--war-slider-thumb-size, 26px);
        --war-slider-density-font: var(--war-font-size-md, 1rem);
      }
      :host([density='compact']) .base,
      :host([data-density='compact']) .base,
      .base[data-compact] {
        --war-slider-density-gap: var(--war-space-2xs, 2px);
        --war-slider-density-font: var(--war-font-size-xs, 0.75rem);
      }
      :host([density='compact']) .track,
      :host([data-density='compact']) .track,
      .base[data-compact] .track {
        min-block-size: max(var(--_thumb-size), 24px);
        block-size: max(var(--_thumb-size), 24px);
      }
      :host([density='compact']) .header,
      :host([data-density='compact']) .header,
      .base[data-compact] .header {
        font-size: var(--war-slider-font-size, var(--war-font-size-xs, 0.75rem));
      }
      :host([density='comfortable']) .base,
      :host([data-density='comfortable']) .base {
        --war-slider-density-gap: var(--war-space-sm, 8px);
      }
      :host([density='comfortable']) .track,
      :host([data-density='comfortable']) .track {
        min-block-size: max(var(--_thumb-size), 40px);
        block-size: max(var(--_thumb-size), 40px);
      }
      :host([density='spacious']) .base,
      :host([data-density='spacious']) .base {
        --war-slider-density-gap: var(--war-space-md, 12px);
        --war-slider-density-font: var(--war-font-size-md, 1rem);
      }
      :host([density='spacious']) .track,
      :host([data-density='spacious']) .track {
        min-block-size: max(var(--_thumb-size), 48px);
        block-size: max(var(--_thumb-size), 48px);
      }

      /* SLID-A08-F03: High-contrast theme (independent of system mode) */
      :host([data-war-theme='high-contrast']),
      :host([data-theme='high-contrast']),
      .base[data-theme='high-contrast'] {
        --war-slider-border-width: calc(var(--war-border-width, 1px) * 2);
        --war-slider-thumb-border-width: calc(var(--war-border-width, 1px) * 3);
        --war-slider-track-border: calc(var(--war-border-width, 1px) * 2) solid
          var(--war-color-border, var(--_theme-border));
        --war-focus-ring-width: calc(var(--war-focus-width, 2px) * 2);
      }
      :host([data-war-theme='high-contrast']) .fill,
      :host([data-theme='high-contrast']) .fill,
      .base[data-theme='high-contrast'] .fill {
        box-shadow: inset 0 0 0 1px var(--war-color-border, var(--_theme-border));
      }
      :host([data-war-theme='high-contrast']) .zone,
      :host([data-theme='high-contrast']) .zone,
      .base[data-theme='high-contrast'] .zone {
        border-inline: 2px solid var(--war-color-border, var(--_theme-border));
      }
      :host([data-war-theme='high-contrast']) .zone[data-tone='warning'],
      :host([data-theme='high-contrast']) .zone[data-tone='warning'],
      .base[data-theme='high-contrast'] .zone[data-tone='warning'] {
        background-image: repeating-linear-gradient(
          45deg,
          transparent 0 4px,
          var(--war-color-warning, var(--_theme-warning)) 4px 6px
        );
      }
      :host([data-war-theme='high-contrast']) .zone[data-tone='danger'],
      :host([data-theme='high-contrast']) .zone[data-tone='danger'],
      .base[data-theme='high-contrast'] .zone[data-tone='danger'] {
        background-image: repeating-linear-gradient(
          -45deg,
          transparent 0 3px,
          var(--war-color-danger, var(--_theme-danger)) 3px 6px
        );
      }
      :host([data-war-theme='high-contrast']) .zone[data-tone='success'],
      :host([data-theme='high-contrast']) .zone[data-tone='success'],
      .base[data-theme='high-contrast'] .zone[data-tone='success'] {
        background-image: repeating-linear-gradient(
          90deg,
          transparent 0 5px,
          var(--war-color-success, var(--_theme-success)) 5px 7px
        );
      }
      :host([data-war-theme='high-contrast']) .base[data-disabled],
      :host([data-theme='high-contrast']) .base[data-disabled],
      .base[data-theme='high-contrast'][data-disabled] {
        opacity: 1;
      }
      :host([data-war-theme='high-contrast']) .base[data-disabled] .thumb,
      :host([data-theme='high-contrast']) .base[data-disabled] .thumb,
      .base[data-theme='high-contrast'][data-disabled] .thumb {
        border-style: dashed;
        border-color: var(--war-color-on-disabled, var(--_theme-on-disabled));
        background: var(--war-color-disabled, var(--_theme-disabled));
      }

      /* SLID-A08-F06: Host data-state styling hooks */
      :host([data-state~='selected']) .thumb {
        box-shadow: 0 0 0 3px var(--_hover-ring);
      }
      :host([data-state~='hovered']:not([data-state~='disabled'])) .thumb {
        box-shadow: 0 0 0 4px var(--_hover-ring);
      }
      :host([data-state~='loading']) .track,
      :host([data-state~='loading']) .thumb {
        cursor: progress;
      }
      :host([data-state~='empty']) .fill {
        opacity: 0.45;
      }
      .empty-state {
        display: block;
        font-size: var(--war-font-size-xs, 0.75rem);
        color: var(
          --war-color-text-muted,
          var(--war-color-secondary, var(--_theme-text-muted, currentColor))
        );
      }
      .empty-state[hidden] {
        display: none;
      }

      /* SLID-A04-F05: Variants (filled, outlined, minimal) */
      .base[data-variant='outlined'] .rail {
        background: transparent;
        border: 1.5px solid var(--war-color-border);
      }
      .base[data-variant='outlined'] .thumb {
        border-width: 2.5px;
        background: var(--war-color-surface);
      }
      .base[data-variant='minimal'] .rail {
        block-size: max(2px, calc(var(--_track-size) * 0.5));
        opacity: 0.7;
      }
      .base[data-variant='minimal'][data-orientation='vertical'] .rail {
        inline-size: max(2px, calc(var(--_track-size) * 0.5));
        block-size: 100%;
      }
      .base[data-variant='minimal'] .thumb {
        background: var(--_fill-bg);
        border-color: var(--_fill-bg);
      }

      /* SLID-A04-F06: Label placement */
      .base[data-label-position='start'],
      .base[data-label-position='end'] {
        flex-direction: row;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--war-space-sm, 8px);
      }
      .base[data-label-position='end'] {
        flex-direction: row-reverse;
      }
      .base[data-label-position='start'] .header,
      .base[data-label-position='end'] .header {
        flex: 0 1 auto;
        min-inline-size: 0;
      }
      .base[data-label-position='start'] .track-column,
      .base[data-label-position='end'] .track-column,
      .base[data-label-position='start'] .control-row,
      .base[data-label-position='end'] .control-row {
        flex: 1 1 120px;
        min-inline-size: 0;
      }
      .base[data-responsive] {
        min-inline-size: 0;
      }
      .base[data-responsive] .track-column {
        min-inline-size: 0;
      }

      /* SLID-A04-F08: Loading and busy states */
      .base[data-loading] .track,
      .base[data-loading] .thumb {
        cursor: progress;
      }
      .base[data-loading] .fill {
        opacity: 0.7;
      }
      .loader-row {
        display: inline-flex;
        align-items: center;
        gap: var(--war-space-xs, 6px);
        font-size: var(--war-font-size-xs, 0.75rem);
        color: var(--war-color-text-muted, var(--war-color-text, currentColor));
      }
      .loader {
        display: inline-block;
        inline-size: 12px;
        block-size: 12px;
        border-radius: var(--war-radius-full, 9999px);
        border: 2px solid var(--war-color-border);
        border-top-color: var(--war-color-primary);
        animation: war-slider-spin 700ms linear infinite;
      }
      @keyframes war-slider-spin {
        to {
          transform: rotate(360deg);
        }
      }
      .error-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--war-space-sm, 8px);
        font-size: var(--war-font-size-xs, 0.75rem);
        color: var(--war-color-danger, currentColor);
      }
      .retry-btn {
        padding: 2px 8px;
        border-radius: var(--war-radius-sm, 4px);
        border: 1px solid var(--war-color-danger, var(--war-color-border));
        background: var(--war-color-surface);
        color: var(--war-color-danger, currentColor);
        font: inherit;
        font-weight: 500;
        cursor: pointer;
      }
      .retry-btn:hover {
        background: var(--war-color-surface-subtle, var(--war-color-surface));
      }

      /* SLID-A04-F09: Circular and arc sliders */
      .arc-wrap {
        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        inline-size: var(--_arc-size, var(--war-slider-arc-size, 160px));
        block-size: var(--_arc-size, var(--war-slider-arc-size, 160px));
        cursor: pointer;
        user-select: none;
        -webkit-user-select: none;
      }
      .arc-svg {
        inline-size: 100%;
        block-size: 100%;
        overflow: visible;
      }
`;
