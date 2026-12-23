import { css } from 'lit';

/** Styles (overlays) for WarIconButton. */
export const ICON_BUTTON_OVERLAYS_STYLES = css`
      ::slotted(*) {
        inline-size: var(--_size);
        block-size: var(--_size);
      }
      [part='icon'] svg[stroke] {
        fill: none;
      }
      .image {
        object-fit: cover;
        border-radius: var(--_radius);
      }
      [part='icon'] img {
        inline-size: 100%;
        block-size: 100%;
        object-fit: contain;
      }
      [part='icon'][data-mirrored] {
        transform: scaleX(-1);
      }
      [part='icon'][data-state='loading'] {
        background: currentColor;
        opacity: 0.2;
        border-radius: var(--war-radius-sm);
      }
      [part='label'] {
        font-weight: var(--war-font-weight-semibold);
        white-space: nowrap;
      }
      [part='icon'][data-animation] {
        animation-duration: var(
          --war-icon-button-animation-duration,
          var(--war-duration-slow, 300ms)
        );
        animation-timing-function: ease-out;
      }
      [data-animation='spin'] {
        animation-name: war-icon-spin;
      }
      [data-animation='bounce'] {
        animation-name: war-icon-bounce;
      }
      [data-animation='pulse'] {
        animation-name: war-icon-pulse;
      }
      [data-animation='shake'] {
        animation-name: war-icon-shake;
      }
      @keyframes war-icon-spin {
        to {
          transform: rotate(1turn);
        }
      }
      @keyframes war-icon-bounce {
        40% {
          transform: translateY(-25%);
        }
        70% {
          transform: translateY(5%);
        }
      }
      @keyframes war-icon-pulse {
        50% {
          transform: scale(1.25);
        }
      }
      @keyframes war-icon-shake {
        25% {
          translate: -10% 0;
        }
        75% {
          translate: 10% 0;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        [part='icon'][data-animation] {
          animation: none;
        }
      }
      @media (forced-colors: active) {
        [part='base'] {
          border-color: ButtonText;
          color: ButtonText;
          background: ButtonFace;
        }
        [part='icon'] {
          color: ButtonText;
          forced-color-adjust: none;
        }
        [part='base'][aria-disabled='true'],
        [part='base'][aria-disabled='true'] [part='icon'] {
          color: GrayText;
          border-color: GrayText;
        }
      }
`;
