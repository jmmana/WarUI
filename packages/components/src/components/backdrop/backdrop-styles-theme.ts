import { css } from 'lit';

/** Styles (theme) for WarBackdrop. */
export const BACKDROP_THEME_STYLES = css`
      .safe {
        --_inset-top: max(
          var(--war-backdrop-inset-top, 0px),
          env(safe-area-inset-top, 0px)
        );
        --_inset-end: max(
          var(--war-backdrop-inset-end, 0px),
          env(safe-area-inset-right, 0px)
        );
        --_inset-bottom: max(
          var(--war-backdrop-inset-bottom, 0px),
          env(safe-area-inset-bottom, 0px)
        );
        --_inset-start: max(
          var(--war-backdrop-inset-start, 0px),
          env(safe-area-inset-left, 0px)
        );
      }
      ::slotted(*) {
        pointer-events: auto;
      }
      @media (prefers-reduced-motion: reduce) {
        .motion {
          animation: none;
        }
        [part='dim'] {
          transition: none;
        }
      }
      @media print {
        [part='base'] {
          display: none;
        }
      }
`;
