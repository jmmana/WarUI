import { css } from 'lit';

/** Shimmer, pulse, reveal and keyframes of the skeleton. */
export const skeletonCssMotion = css`
    .shimmer {
      display: none;
      position: absolute;
      inset: 0;
      background: linear-gradient(
        90deg,
        transparent,
        var(--_highlight),
        transparent
      );
      transform: translateX(-100%);
      pointer-events: none;
    }
    :host([animation='wave']) .shimmer,
    :host(:not([animation])) .shimmer {
      display: block;
      animation: war-skeleton-wave var(--_dur) linear infinite;
      animation-delay: var(--_phase, 0s);
    }
    .placeholder[dir='rtl'] .block::after {
      animation-name: war-skeleton-wave-rtl;
    }
    .placeholder[dir='ltr'] .block::after {
      animation-name: war-skeleton-wave;
    }
    :host(:dir(rtl)) .shimmer {
      animation-name: war-skeleton-wave-rtl;
    }
    :host([animation='pulse']) .block {
      animation: war-skeleton-pulse var(--_dur) ease-in-out infinite;
      animation-delay: var(--_phase, 0s);
    }
    :host([animated='false']) .block,
    :host([animated='false']) .shimmer {
      animation: none;
    }
    .content {
      min-block-size: var(--_h, 0);
    }
    .content.reveal {
      animation: war-skeleton-reveal var(--_fade, 150ms) ease-out both;
    }
    [hidden] {
      display: none !important;
    }
    @keyframes war-skeleton-wave {
      to {
        transform: translateX(100%);
      }
    }
    @keyframes war-skeleton-wave-rtl {
      from {
        transform: translateX(100%);
      }
      to {
        transform: translateX(-100%);
      }
    }
    @keyframes war-skeleton-slot {
      from {
        background-position: 100% 0;
      }
      to {
        background-position: -100% 0;
      }
    }
    @keyframes war-skeleton-pulse {
      50% {
        opacity: 0.55;
      }
    }
    @keyframes war-skeleton-reveal {
      from {
        opacity: 0;
      }
      to {
        opacity: 1;
      }
    }
`;
