import { css } from 'lit';

/** Styles extracted from war-slider.ts (lines 3253-3492). */
export const sliderPanelsStyles = css`
      .base[data-touch-targets='large'] .step-btn,
      .base[data-touch-targets='large'] .icon-btn,
      .base[data-touch-targets='large'] .action-btn,
      .base[data-touch-targets='large'] .preset-btn,
      .base[data-touch-targets='large'] .rating-stop,
      .base[data-touch-targets='large'] .speed-btn,
      .base[data-touch-targets='large'] .popover-btn,
      .base[data-touch-targets='large'] .popover-trigger,
      .base[data-touch-targets='large'] .retry-btn,
      .base[data-touch-targets='large'] .warning-confirm {
        min-inline-size: 44px;
        min-block-size: 44px;
        padding-inline: var(--war-space-sm, 0.6rem);
      }
      .base[data-touch-targets='large'] .control-row,
      .base[data-touch-targets='large'] .keyboard-alternatives,
      .base[data-touch-targets='large'] .presets,
      .base[data-touch-targets='large'] .rating-stops,
      .base[data-touch-targets='large'] .speed-controls,
      .base[data-touch-targets='large'] .zoom-controls {
        gap: var(--war-space-sm, 0.5rem);
      }
      @media (pointer: coarse) {
        .base:not([data-touch-targets='comfortable']) {
          --_hit-size: 44px;
        }
        .step-btn,
        .icon-btn {
          min-inline-size: 44px;
          min-block-size: 44px;
        }
      }
      .base[data-reduced-motion] .thumb,
      .base[data-reduced-motion] .fill,
      .base[data-reduced-motion] .step-btn,
      .base[data-reduced-motion] .rail,
      .base[data-reduced-motion] .bubble,
      .base[data-reduced-motion] .compare-layer,
      .base[data-reduced-motion] .compare-divider {
        transition: none !important;
        animation: none !important;
      }
      .base[data-reduced-motion] .loader,
      .base[data-reduced-motion] .speed-dot {
        animation: none !important;
      }
      @media (prefers-reduced-motion: reduce) {
        .base:not([data-motion='full']) .thumb,
        .base:not([data-motion='full']) .fill,
        .base:not([data-motion='full']) .step-btn,
        .base:not([data-motion='full']) .rail,
        .base:not([data-motion='full']) .bubble,
        .base:not([data-motion='full']) .compare-layer,
        .base:not([data-motion='full']) .compare-divider {
          transition: none !important;
          animation: none !important;
        }
        .base:not([data-motion='full']) .loader,
        .base:not([data-motion='full']) .speed-dot {
          animation: none !important;
        }
      }
      .base[data-forced-colors] .rail {
        background: Canvas;
        border: 1px solid CanvasText;
      }
      .base[data-forced-colors] .fill {
        background: Highlight;
      }
      .base[data-forced-colors] .thumb {
        background: Canvas;
        border: 2px solid Highlight;
      }
      .base[data-forced-colors] .thumb:focus-visible,
      .base[data-forced-colors][data-focused] .thumb:focus {
        outline: 2px solid Highlight;
        outline-offset: 2px;
      }
      .base[data-forced-colors] .bubble,
      .base[data-forced-colors] .step-hint,
      .base[data-forced-colors] .keymap-panel,
      .base[data-forced-colors] .keymap-key,
      .base[data-forced-colors] .popover-panel,
      .base[data-forced-colors] .step-btn,
      .base[data-forced-colors] .icon-btn,
      .base[data-forced-colors] .action-btn,
      .base[data-forced-colors] .preset-btn,
      .base[data-forced-colors] .rating-stop,
      .base[data-forced-colors] .speed-btn,
      .base[data-forced-colors] .zone-label,
      .base[data-forced-colors] .validation-error,
      .base[data-forced-colors] .warning-row {
        background: Canvas;
        color: CanvasText;
        border: 1px solid CanvasText;
      }
      .base[data-forced-colors] .preset-btn[data-active],
      .base[data-forced-colors] .rating-stop[data-active],
      .base[data-forced-colors] .speed-btn[data-active],
      .base[data-forced-colors] .icon-btn[aria-pressed='true'],
      .base[data-forced-colors] .zone-label[data-active] {
        background: Highlight;
        color: HighlightText;
        border-color: Highlight;
      }
      .base[data-forced-colors] .zone {
        border-inline: 1px solid CanvasText;
      }
      .base[data-forced-colors] .zone[data-tone='warning'] {
        background: repeating-linear-gradient(
          45deg,
          transparent 0 4px,
          CanvasText 4px 5px
        );
      }
      .base[data-forced-colors] .zone[data-tone='danger'] {
        background: repeating-linear-gradient(
          -45deg,
          transparent 0 3px,
          CanvasText 3px 5px
        );
      }
      .base[data-forced-colors] .zone[data-tone='success'] {
        background: repeating-linear-gradient(
          90deg,
          transparent 0 5px,
          Highlight 5px 6px
        );
      }
      .base[data-forced-colors] .mark,
      .base[data-forced-colors] .marker-pin,
      .base[data-forced-colors] .tick-line {
        background: CanvasText;
        border-color: CanvasText;
      }
      .base[data-forced-colors] .marker[data-kind='recommended'] .marker-pin {
        background: Highlight;
        border-color: Highlight;
      }
      .base[data-forced-colors][data-disabled] {
        opacity: 1;
      }
      .base[data-forced-colors][data-disabled] .fill,
      .base[data-forced-colors][data-disabled] .thumb {
        border-color: GrayText;
        background: GrayText;
      }
      .base[data-forced-colors][data-disabled] .label,
      .base[data-forced-colors][data-disabled] .value,
      .base[data-forced-colors][data-disabled] .step-btn {
        color: GrayText;
        border-color: GrayText;
      }
      @media (forced-colors: active) {
        .base:not([data-forced-colors-mode='none']) .rail {
          background: Canvas;
          border: 1px solid CanvasText;
        }
        .base:not([data-forced-colors-mode='none']) .fill {
          background: Highlight;
        }
        .base:not([data-forced-colors-mode='none']) .thumb {
          background: Canvas;
          border: 2px solid Highlight;
        }
        .base:not([data-forced-colors-mode='none']) .thumb:focus-visible,
        .base:not([data-forced-colors-mode='none'])[data-focused] .thumb:focus {
          outline: 2px solid Highlight;
          outline-offset: 2px;
        }
        .base:not([data-forced-colors-mode='none']) .bubble,
        .base:not([data-forced-colors-mode='none']) .step-hint,
        .base:not([data-forced-colors-mode='none']) .keymap-panel,
        .base:not([data-forced-colors-mode='none']) .keymap-key,
        .base:not([data-forced-colors-mode='none']) .popover-panel,
        .base:not([data-forced-colors-mode='none']) .step-btn,
        .base:not([data-forced-colors-mode='none']) .icon-btn,
        .base:not([data-forced-colors-mode='none']) .action-btn,
        .base:not([data-forced-colors-mode='none']) .preset-btn,
        .base:not([data-forced-colors-mode='none']) .rating-stop,
        .base:not([data-forced-colors-mode='none']) .speed-btn,
        .base:not([data-forced-colors-mode='none']) .zone-label,
        .base:not([data-forced-colors-mode='none']) .validation-error,
        .base:not([data-forced-colors-mode='none']) .warning-row {
          background: Canvas;
          color: CanvasText;
          border: 1px solid CanvasText;
        }
        .base:not([data-forced-colors-mode='none']) .preset-btn[data-active],
        .base:not([data-forced-colors-mode='none']) .rating-stop[data-active],
        .base:not([data-forced-colors-mode='none']) .speed-btn[data-active],
        .base:not([data-forced-colors-mode='none']) .icon-btn[aria-pressed='true'],
        .base:not([data-forced-colors-mode='none']) .zone-label[data-active] {
          background: Highlight;
          color: HighlightText;
          border-color: Highlight;
        }
        .base:not([data-forced-colors-mode='none']) .zone {
          border-inline: 1px solid CanvasText;
        }
        .base:not([data-forced-colors-mode='none']) .zone[data-tone='warning'] {
          background: repeating-linear-gradient(
            45deg,
            transparent 0 4px,
            CanvasText 4px 5px
          );
        }
        .base:not([data-forced-colors-mode='none']) .zone[data-tone='danger'] {
          background: repeating-linear-gradient(
            -45deg,
            transparent 0 3px,
            CanvasText 3px 5px
          );
        }
        .base:not([data-forced-colors-mode='none']) .zone[data-tone='success'] {
          background: repeating-linear-gradient(
            90deg,
            transparent 0 5px,
            Highlight 5px 6px
          );
        }
        .base:not([data-forced-colors-mode='none']) .mark,
        .base:not([data-forced-colors-mode='none']) .marker-pin,
        .base:not([data-forced-colors-mode='none']) .tick-line {
          background: CanvasText;
          border-color: CanvasText;
        }
        .base:not([data-forced-colors-mode='none']) .marker[data-kind='recommended'] .marker-pin {
          background: Highlight;
          border-color: Highlight;
        }
        .base:not([data-forced-colors-mode='none'])[data-disabled] {
          opacity: 1;
        }
        .base:not([data-forced-colors-mode='none'])[data-disabled] .fill,
        .base:not([data-forced-colors-mode='none'])[data-disabled] .thumb {
          border-color: GrayText;
          background: GrayText;
        }
      }
`;
