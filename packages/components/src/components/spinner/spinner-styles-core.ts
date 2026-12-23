import { css } from 'lit';

/** Core styles for WarSpinner. */
export const SPINNER_CORE_STYLES = css`
      @media (prefers-reduced-motion: reduce) {
        :host(:not([data-keep-motion])) *,
        :host(:not([data-keep-motion])) *::before,
        :host(:not([data-keep-motion])) *::after {
          animation: none !important;
          transition: none !important;
        }
      }
      :host([data-reduced-motion]:not([data-keep-motion])) .ring.turning,
      :host([data-reduced-motion]:not([data-keep-motion])) .arc.breathe,
      :host([data-reduced-motion]:not([data-keep-motion])) .dots i,
      :host([data-reduced-motion]:not([data-keep-motion])) .bars i,
      :host([data-reduced-motion]:not([data-keep-motion])) .pulse .ripple,
      :host([data-reduced-motion]:not([data-keep-motion])) .orbits .orbit,
      :host([data-reduced-motion]:not([data-keep-motion])) .artwork,
      :host([data-reduced-motion]:not([data-keep-motion])) .layer,
      :host([data-reduced-motion]:not([data-keep-motion])) .panel {
        animation: none !important;
        transition: none !important;
      }
      :host([data-instant-transitions]) *,
      :host([data-instant-transitions]) *::before,
      :host([data-instant-transitions]) *::after {
        transition-duration: 0ms !important;
      }
      :host([data-war-spinning='false']) .ring.turning,
      :host([data-war-spinning='false']) .dots i,
      :host([data-war-spinning='false']) .bars i,
      :host([data-war-spinning='false']) .pulse .ripple,
      :host([data-war-spinning='false']) .orbits .orbit,
      :host([data-war-spinning='false']) .artwork {
        animation-name: none;
        animation-play-state: paused;
      }
      :host([data-war-spinning='false']) .ring .arc.breathe,
      :host([data-page-hidden]) .ring.turning,
      :host([data-page-hidden]) .ring .arc.breathe,
      :host([data-page-hidden]) .dots i,
      :host([data-page-hidden]) .bars i,
      :host([data-page-hidden]) .pulse .ripple,
      :host([data-page-hidden]) .orbits .orbit,
      :host([data-page-hidden]) .artwork {
        animation-play-state: paused;
      }
`;
