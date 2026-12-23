import { css } from 'lit';

/** Styles extracted from war-slider.ts (lines 1520-1768). */
export const sliderTrackStyles = css`
      .step-btn {
        flex: 0 0 auto;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        inline-size: max(var(--_thumb-size), 28px);
        block-size: max(var(--_thumb-size), 28px);
        padding: 0;
        border-radius: var(--war-radius-full, 9999px);
        border: 1px solid var(--war-color-border);
        background: var(--war-color-surface);
        color: var(--war-color-text, currentColor);
        font: inherit;
        font-weight: 600;
        line-height: 1;
        cursor: pointer;
        user-select: none;
        -webkit-user-select: none;
        touch-action: manipulation;
        transition:
          background-color 120ms ease,
          border-color 120ms ease,
          transform 100ms ease;
      }
      .step-btn:hover:not(:disabled) {
        border-color: var(--_thumb-border);
        background: var(--war-color-surface-subtle, var(--war-color-surface));
      }
      .step-btn:active:not(:disabled) {
        transform: scale(0.95);
      }
      .step-btn:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }
      .track {
        position: relative;
        flex: 1 1 auto;
        display: flex;
        align-items: center;
        inline-size: 100%;
        block-size: max(var(--_thumb-size), 32px);
        cursor: pointer;
        user-select: none;
        -webkit-user-select: none;
      }
      .base[data-orientation='vertical'] .track {
        justify-content: center;
        inline-size: max(var(--_thumb-size), 32px);
        block-size: 100%;
        min-block-size: 120px;
      }
      @media (pointer: coarse) {
        .track {
          block-size: max(var(--_thumb-size), 44px);
        }
        .base[data-orientation='vertical'] .track {
          inline-size: max(var(--_thumb-size), 44px);
        }
        .step-btn {
          inline-size: max(var(--_thumb-size), 40px);
          block-size: max(var(--_thumb-size), 40px);
        }
        .thumb::before {
          content: '';
          position: absolute;
          inset: -12px;
        }
      }
      .rail {
        position: relative;
        inline-size: 100%;
        block-size: var(--_track-size);
        border-radius: var(--war-slider-track-radius, var(--war-radius-full, 9999px));
        border: var(--war-slider-track-border, none);
        box-sizing: border-box;
        background: var(--_track-bg);
        overflow: hidden;
        transition: background-color 120ms ease;
      }
      .base[data-hover]:not([data-disabled]):not([data-loading]) .rail {
        background: var(--war-slider-track-hover-color, var(--_track-bg));
      }
      .base[data-orientation='vertical'] .rail {
        inline-size: var(--_track-size);
        block-size: 100%;
      }
      .fill {
        position: absolute;
        inset-block: 0;
        background: var(--war-slider-fill-gradient, var(--_fill-bg));
        border-radius: inherit;
        transition: background-color 120ms ease;
      }
      .base[data-hover]:not([data-disabled]):not([data-loading]) .fill {
        background: var(
          --war-slider-fill-hover-color,
          var(--war-slider-fill-gradient, var(--_fill-bg))
        );
      }
      .base[data-dragging] .fill,
      .base[data-pressed]:not([data-disabled]):not([data-loading]) .fill {
        background: var(
          --war-slider-fill-active-color,
          var(--war-slider-fill-gradient, var(--_fill-bg))
        );
      }
      .base[data-orientation='vertical'] .fill {
        inset-block: auto;
        inset-inline: 0;
      }
      .base[data-jumping]:not([data-dragging]) .fill {
        transition:
          width 150ms ease,
          height 150ms ease;
      }
      .base[data-jumping]:not([data-dragging]) .thumb {
        transition:
          left 150ms ease,
          top 150ms ease,
          bottom 150ms ease,
          box-shadow 120ms ease,
          transform 120ms ease;
      }
      .marks {
        position: absolute;
        inset: 0;
        pointer-events: none;
      }
      .mark {
        position: absolute;
        top: 50%;
        inline-size: 2px;
        block-size: calc(var(--_track-size) + 4px);
        transform: translate(-50%, -50%);
        background: var(--_mark-color);
        border-radius: var(--war-radius-full, 9999px);
        opacity: 0.7;
      }
      .base[data-orientation='vertical'] .mark {
        left: 50%;
        top: auto;
        inline-size: calc(var(--_track-size) + 4px);
        block-size: 2px;
        transform: translate(-50%, 50%);
      }
      .thumb {
        position: absolute;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        inline-size: var(--_thumb-size);
        block-size: var(--_thumb-size);
        min-inline-size: var(--_thumb-size);
        min-block-size: var(--_thumb-size);
        border-radius: var(--war-slider-thumb-radius, var(--war-radius-full, 9999px));
        background: var(--_thumb-bg);
        border: var(--war-slider-thumb-border-width, 2px) solid var(--_thumb-border);
        box-shadow: var(--war-slider-thumb-shadow, none);
        box-sizing: border-box;
        transform: translate(-50%, -50%);
        top: 50%;
        cursor: grab;
        transition:
          box-shadow 120ms ease,
          transform 120ms ease;
      }
      .thumb::before {
        content: '';
        position: absolute;
        inset: -4px;
      }
      .thumb[data-has-content] {
        inline-size: auto;
        padding-inline: 6px;
        font-size: var(--war-font-size-xs, 0.75rem);
        font-weight: 600;
        line-height: 1;
        color: var(--war-color-text, currentColor);
        white-space: nowrap;
      }
      .thumb-content {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 2px;
        pointer-events: none;
        font-variant-numeric: tabular-nums;
      }
      .thumb-content svg {
        inline-size: 12px;
        block-size: 12px;
        display: block;
      }
      .thumb[data-shape='square'] {
        border-radius: var(--war-radius-sm, 4px);
      }
      .thumb[data-shape='pill'] {
        border-radius: var(--war-radius-full, 9999px);
        inline-size: auto;
        min-inline-size: calc(var(--_thumb-size) * 1.5);
        padding-inline: 8px;
      }
      .thumb[data-shape='diamond'] {
        border-radius: var(--war-radius-xs, 2px);
        transform: translate(-50%, -50%) rotate(45deg);
      }
      .thumb[data-shape='diamond'] .thumb-content {
        transform: rotate(-45deg);
      }
      .thumb[data-shape='bar'] {
        inline-size: max(8px, calc(var(--_thumb-size) * 0.45));
        min-inline-size: max(8px, calc(var(--_thumb-size) * 0.45));
        block-size: calc(var(--_thumb-size) * 1.25);
        border-radius: var(--war-radius-sm, 4px);
      }
      .base[data-orientation='vertical'] .thumb[data-shape='bar'] {
        inline-size: calc(var(--_thumb-size) * 1.25);
        min-inline-size: calc(var(--_thumb-size) * 1.25);
        block-size: max(8px, calc(var(--_thumb-size) * 0.45));
        min-block-size: max(8px, calc(var(--_thumb-size) * 0.45));
      }
      .base[data-orientation='vertical'] .thumb {
        left: 50%;
        top: auto;
        transform: translate(-50%, 50%);
      }
      .base[data-hover]:not([data-disabled]) .thumb {
        box-shadow: 0 0 0 4px var(--_hover-ring);
        transform: translate(-50%, -50%) scale(1.05);
      }
      .base[data-orientation='vertical'][data-hover]:not([data-disabled]) .thumb {
        transform: translate(-50%, 50%) scale(1.05);
      }
      .base[data-pressed]:not([data-disabled]) .thumb {
        box-shadow: 0 0 0 6px var(--_hover-ring);
        transform: translate(-50%, -50%) scale(1.1);
      }
      .base[data-orientation='vertical'][data-pressed]:not([data-disabled]) .thumb {
        transform: translate(-50%, 50%) scale(1.1);
      }
      .base[data-dragging] .thumb {
        cursor: grabbing;
        box-shadow: 0 0 0 6px var(--_hover-ring);
        transform: translate(-50%, -50%) scale(1.12);
      }
      .base[data-orientation='vertical'][data-dragging] .thumb {
        transform: translate(-50%, 50%) scale(1.12);
      }
`;
