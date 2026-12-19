import { css } from 'lit';

/** Styles (states) for WarBackdrop. */
export const BACKDROP_STATES_STYLES = css`
      [part='progress-fill'] {
        display: block;
        block-size: 100%;
        background: var(--war-backdrop-spinner-color, currentColor);
      }
      [part='progress'] .value {
        position: absolute;
        inset-inline: 0;
        inset-block-start: 100%;
        font-size: 0.75rem;
      }
      [part='steps'] {
        display: flex;
        gap: var(--war-space-sm);
        margin: 0;
        padding: 0;
        list-style: none;
        opacity: 0.7;
      }
      [part='steps'] li[aria-current='step'] {
        opacity: 1;
        font-weight: 700;
      }
      [part='steps'] li[data-done] {
        opacity: 0.9;
      }
      [part='skeleton'] {
        display: grid;
        gap: var(--war-space-xs);
        inline-size: min(18rem, 80%);
      }
      [part='skeleton'] .line {
        block-size: 0.75rem;
        border-radius: var(--war-radius-sm);
        background: linear-gradient(
          90deg,
          var(--war-backdrop-track, var(--war-color-surface-variant)),
          var(--war-color-surface),
          var(--war-backdrop-track, var(--war-color-surface-variant))
        );
        background-size: 200% 100%;
        animation: war-backdrop-shimmer 1.2s linear infinite;
      }
      @keyframes war-backdrop-shimmer {
        to {
          background-position: -200% 0;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        [part='spinner'],
        [part='skeleton'] .line {
          animation: none;
        }
      }
      .sr {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      [part='tour'] {
        position: absolute;
        inset-inline: 0;
        inset-block-end: var(--war-space-md);
        margin-inline: auto;
        inline-size: min(22rem, 90%);
        display: grid;
        gap: var(--war-space-xs);
        padding: var(--war-backdrop-padding, var(--_pad, var(--war-space-md)));
        background: var(
          --war-backdrop-card-background,
          var(--war-color-surface)
        );
        color: var(--war-backdrop-card-foreground, var(--war-color-on-surface));
        border-radius: var(--war-backdrop-radius, var(--war-radius-md));
        box-shadow: var(--war-backdrop-shadow, none);
        font-family: var(--war-backdrop-font-family, inherit);
        pointer-events: auto;
      }
      [part='tour-actions'] {
        display: flex;
        gap: var(--war-space-sm);
        justify-content: flex-end;
      }
      [part='tour-count'] {
        font-size: 0.8em;
        opacity: 0.7;
      }
      .edge-start [part='content'] {
        animation: war-backdrop-edge-start var(--_duration, 200ms) ease-out both;
      }
      .edge-end [part='content'] {
        animation: war-backdrop-edge-end var(--_duration, 200ms) ease-out both;
      }
      .edge-top [part='content'] {
        animation: war-backdrop-edge-top var(--_duration, 200ms) ease-out both;
      }
      .edge-bottom [part='content'] {
        animation: war-backdrop-edge-bottom var(--_duration, 200ms) ease-out
          both;
      }
      @keyframes war-backdrop-edge-start {
        from {
          transform: translateX(-100%);
        }
      }
      @keyframes war-backdrop-edge-end {
        from {
          transform: translateX(100%);
        }
      }
      @keyframes war-backdrop-edge-top {
        from {
          transform: translateY(-100%);
        }
      }
      @keyframes war-backdrop-edge-bottom {
        from {
          transform: translateY(100%);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        [part='content'] {
          animation: none !important;
        }
      }
      @media print {
        [part='base']:not(.print-show) {
          display: none !important;
        }
      }
      [part='base'].absolute {
        position: absolute;
      }
      [part='base'].visible {
        display: block;
      }
      .motion {
        position: absolute;
        inset: 0;
        animation-duration: var(--_duration, 200ms);
        animation-timing-function: var(--_easing, ease-out);
        animation-fill-mode: both;
      }
      .opening .motion {
        animation-name: war-backdrop-in;
      }
      .closing .motion {
        animation-name: war-backdrop-in;
        animation-direction: reverse;
      }
      .scale.opening .motion,
      .scale.closing .motion {
        animation-name: war-backdrop-scale;
      }
      .slide.opening .motion,
      .slide.closing .motion {
        animation-name: war-backdrop-slide;
      }
      .none .motion {
        animation: none;
      }
      @keyframes war-backdrop-in {
        from {
          opacity: 0;
        }
      }
      @keyframes war-backdrop-scale {
        from {
          opacity: 0;
          transform: scale(1.08);
        }
      }
      @keyframes war-backdrop-slide {
        from {
          transform: translateY(-100%);
        }
      }
      [part='dim'] {
        position: absolute;
        inset: 0;
        background-color: var(
          --_color,
          var(--war-backdrop-color, var(--war-color-scrim, oklch(0 0 0)))
        );
        background-image: var(--_image, none);
        background-size: cover;
        background-position: center;
        opacity: var(--_opacity, 0.5);
        transition: opacity var(--_duration, 200ms) var(--_easing, ease-out);
      }
      [part='dim'].covered {
        opacity: 0;
      }
      [part='dim'].blurred {
        backdrop-filter: blur(var(--_blur, var(--war-backdrop-blur, 0px)));
        -webkit-backdrop-filter: blur(
          var(--_blur, var(--war-backdrop-blur, 0px))
        );
      }
      @supports not (
        (backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))
      ) {
        [part='dim'].blurred:not(.covered) {
          opacity: max(
            var(--_opacity, 0.5),
            var(--war-backdrop-blur-fallback-opacity, 0.7)
          );
        }
      }
      @media (prefers-reduced-transparency: reduce) {
        [part='dim'].blurred {
          backdrop-filter: none;
          -webkit-backdrop-filter: none;
        }
        [part='dim'].blurred:not(.covered) {
          opacity: max(
            var(--_opacity, 0.5),
            var(--war-backdrop-blur-fallback-opacity, 0.7)
          );
        }
      }
      @media (forced-colors: active) {
        [part='dim'] {
          background: Canvas;
          background-image: none;
          backdrop-filter: none;
          -webkit-backdrop-filter: none;
          forced-color-adjust: none;
          opacity: 0.8;
        }
      }
      [part='content'] {
        position: absolute;
        inset: 0;
        display: grid;
        place-items: center;
        pointer-events: none;
        padding-block-start: var(--_inset-top, 0px);
        padding-inline-end: var(--_inset-end, 0px);
        padding-block-end: var(--_inset-bottom, 0px);
        padding-inline-start: var(--_inset-start, 0px);
      }
`;
