import { css } from 'lit';

/** Core styles for WarDataView. */
export const DATA_VIEW_CORE_STYLES = css`
      [part='skeletons'][data-animation='pulse'] [part='skeleton'] {
        animation: war-dv-pulse 1.4s ease-in-out infinite;
      }
      [part='skeletons'][data-animation='wave'] [part='skeleton'] {
        animation: war-dv-pulse 0.9s linear infinite;
      }
      .war-visually-hidden {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip-path: inset(50%);
      }
      @keyframes war-dv-pulse {
        50% {
          opacity: 0.45;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        [part='skeleton'] {
          animation: none !important;
        }
      }
`;
