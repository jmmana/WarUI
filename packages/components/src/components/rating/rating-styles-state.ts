import { css } from 'lit';

export const ratingStylesState = css`
      slot[name='icon'] {
        display: none;
      }
      .base[data-invalid] .item {
        color: var(
          --war-rating-invalid,
          var(--war-color-danger, var(--war-color-border, GrayText))
        );
      }
      .base[data-hovering] .on {
        color: var(--_hover);
      }
      .base[data-size='xs'] {
        --war-rating-size: var(--war-rati-size, 16px);
      }
      .base[data-size='sm'] {
        --war-rating-size: var(--war-rati-size, 20px);
      }
      .base[data-size='lg'] {
        --war-rating-size: var(--war-rati-size, 32px);
      }
      .base[data-size='xl'] {
        --war-rating-size: var(--war-rati-size, 40px);
      }
      .items {
        display: flex;
        gap: var(--_item-gap);
        min-inline-size: 0;
        flex: 0 1 auto;
      }
      .item {
        position: relative;
        flex: 0 1 var(--war-rating-size);
        inline-size: var(--war-rating-size);
        min-inline-size: 0;
        max-inline-size: var(--war-rating-size);
        aspect-ratio: 1;
        cursor: pointer;
        color: var(--_inactive);
        transition: transform var(--war-rating-duration, 120ms) ease-out;
      }
      .base[data-hovering] .item:hover {
        transform: scale(1.1);
      }
      @media (prefers-reduced-motion: reduce) {
        .base:not([data-keep-motion]) .item {
          transition: none;
        }
      }
      .base[data-motion='reduce'] .item {
        transition-duration: 0ms;
      }
      .base[data-motion='reduce'] .item:hover {
        transform: none;
      }
      .base[data-interactive='false'] .item {
        cursor: default;
      }
      .base[data-disabled] {
        opacity: 0.5;
      }
`;
