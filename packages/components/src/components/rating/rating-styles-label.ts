import { css } from 'lit';

export const ratingStylesLabel = css`
      .label {
        flex: 0 1 auto;
        min-inline-size: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        line-height: var(--war-rati-line-height, var(--war-rating-size));
        block-size: var(--war-rating-size);
        unicode-bidi: isolate;
        font-size: calc(var(--war-rating-size) * 0.55);
        color: var(
          --war-rati-label-color,
          var(--war-rating-label-color, var(--war-color-text, currentColor))
        );
      }
      @media (pointer: coarse) {
        .base {
          --war-rating-size: 32px;
        }
        .base[data-size='xs'] {
          --war-rating-size: 24px;
        }
        .base[data-size='sm'] {
          --war-rating-size: 28px;
        }
        .base[data-size='lg'] {
          --war-rating-size: 36px;
        }
        .base[data-size='xl'] {
          --war-rating-size: 44px;
        }
      }
      @media print {
        .base[data-disabled] {
          opacity: 1;
        }
        .off {
          fill: none;
          stroke: currentColor;
          stroke-width: 1.5;
        }
        .item {
          color: var(--war-color-text, CanvasText);
        }
        .on {
          color: var(--_active);
        }
        .label {
          color: var(--war-color-text, CanvasText);
        }
      }
      .label bdi {
        unicode-bidi: isolate;
      }
      @media (forced-colors: active) {
        .item {
          color: GrayText;
        }
        .off {
          fill: Canvas;
          stroke: GrayText;
          stroke-width: 1.5;
        }
        .on {
          color: Highlight;
          fill: Highlight;
          stroke: Highlight;
        }
        .label {
          color: CanvasText;
        }
        .base:focus-visible {
          outline-color: Highlight;
        }
        .base[data-disabled] {
          opacity: 1;
        }
        .base[data-disabled] .item,
        .base[data-disabled] .on,
        .base[data-disabled] .label,
        .base[aria-readonly='true'] .item {
          color: GrayText;
        }
        .base[data-disabled] .off,
        .base[data-disabled] .on {
          stroke: GrayText;
        }
        .base[data-disabled] .on,
        .base[aria-readonly='true'] .on {
          fill: GrayText;
        }
        .base[aria-readonly='true'] .on {
          color: CanvasText;
          fill: CanvasText;
          stroke: CanvasText;
        }
      }
`;
