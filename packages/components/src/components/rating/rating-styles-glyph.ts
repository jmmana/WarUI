import { css } from 'lit';

export const ratingStylesGlyph = css`
      svg,
      .glyph {
        position: absolute;
        inset: 0;
        inline-size: 100%;
        block-size: 100%;
        fill: currentColor;
        pointer-events: none;
        transition: color var(--war-rating-transition-duration, 120ms);
        shape-rendering: geometricPrecision;
      }
      .glyph {
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .glyph > * {
        inline-size: 100%;
        block-size: 100%;
        fill: currentColor;
        object-fit: contain;
      }
      @media (prefers-reduced-motion: reduce) {
        svg {
          transition-duration: 0ms;
        }
        }
      }
      .on {
        color: var(--_active);
      }
      .item[data-fill='none'] .on {
        display: none;
      }
      .item[data-fill='half'] .on {
        clip-path: inset(0 50% 0 0);
      }
      .base[data-dir='rtl'] .item[data-fill='half'] .on {
        clip-path: inset(0 0 0 50%);
      }
`;
