import { css } from 'lit';

/** Core styles for WarDataView. */
export const DATA_VIEW_CORE_STYLES = css`
      [part='facet-histogram'] {
        display: flex;
        align-items: flex-end;
        block-size: 3rem;
        gap: 2px;
      }
      [part='facet-bar'] {
        flex: 1;
        background: currentcolor;
        opacity: 0.6;
        block-size: 0;
      }
      [part='facet-bar'][data-dim='true'] {
        opacity: 0.2;
      }
      [part='facet-bar'][data-level='1'] {
        block-size: 10%;
      }
      [part='facet-bar'][data-level='2'] {
        block-size: 20%;
      }
      [part='facet-bar'][data-level='3'] {
        block-size: 30%;
      }
      [part='facet-bar'][data-level='4'] {
        block-size: 40%;
      }
      [part='facet-bar'][data-level='5'] {
        block-size: 50%;
      }
      [part='facet-bar'][data-level='6'] {
        block-size: 60%;
      }
      [part='facet-bar'][data-level='7'] {
        block-size: 70%;
      }
      [part='facet-bar'][data-level='8'] {
        block-size: 80%;
      }
      [part='facet-bar'][data-level='9'] {
        block-size: 90%;
      }
      [part='facet-bar'][data-level='10'] {
        block-size: 100%;
      }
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
      [part='group-header'][data-sticky='true'] {
        position: sticky;
        inset-block-start: 0;
        z-index: var(--war-data-view-sticky-z, 1);
        background: var(--war-data-view-group-header-bg, Canvas);
      }
      @media (prefers-reduced-motion: reduce) {
        [part='skeleton'] {
          animation: none !important;
        }
      }
`;
