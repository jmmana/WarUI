import { css } from 'lit';

/** Motion, print and forced-colour rules of the back-to-top button. */
export const backToTopStylesModes = css`
      [part='label'] {
        display: inline-block;
        max-inline-size: var(--war-back-to-top-label-max, 12ch);
        writing-mode: var(--war-back-to-top-writing-mode, horizontal-tb);
        line-height: var(--war-back-to-top-line-height, 1.5);
        unicode-bidi: isolate;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        pointer-events: none;
      }
      :host(:not([isolate])) [part='label'] {
        unicode-bidi: normal;
      }
      [part='icon'] + [part='label'],
      [part='percent'] + [part='label'] {
        margin-inline-start: 0.5em;
      }
      :host([expand-on-hover]:not([show-label])) [part='label'] {
        max-inline-size: 0;
        margin-inline-start: 0;
        opacity: 0;
        transition:
          max-inline-size
            var(--war-back-to-top-duration, var(--war-duration-fast)),
          margin var(--war-back-to-top-duration, var(--war-duration-fast)),
          opacity var(--war-back-to-top-duration, var(--war-duration-fast));
      }
      [part='percent'] {
        font-size: 0.75em;
        font-variant-numeric: tabular-nums;
        pointer-events: none;
      }
      [part='ring'] {
        position: absolute;
        inset: calc(-1.5 * var(--war-back-to-top-ring-width, 3px));
        inline-size: calc(100% + 3 * var(--war-back-to-top-ring-width, 3px));
        block-size: calc(100% + 3 * var(--war-back-to-top-ring-width, 3px));
        rotate: -90deg;
        overflow: visible;
        pointer-events: none;
      }
      [part='ring'] circle {
        fill: none;
        stroke-width: var(--war-back-to-top-ring-width, 3px);
        vector-effect: non-scaling-stroke;
      }
      .track {
        stroke: var(--war-back-to-top-stroke);
        opacity: 0.25;
      }
      .bar {
        stroke: var(--war-back-to-top-stroke);
        stroke-linecap: round;
        stroke-dasharray: 100;
        transition: stroke-dashoffset var(--war-back-to-top-duration, 150ms);
      }
      .sr {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      :host([elevation='1']) [part='base'] {
        box-shadow: var(
          --war-back-to-top-shadow,
          0 1px 2px oklch(0 0 0 / 0.25)
        );
      }
      :host([elevation='2']) [part='base'] {
        box-shadow: var(
          --war-back-to-top-shadow,
          0 2px 6px oklch(0 0 0 / 0.28)
        );
      }
      :host([elevation='3']) [part='base'] {
        box-shadow: var(
          --war-back-to-top-shadow,
          0 4px 12px oklch(0 0 0 / 0.3)
        );
      }
      :host([elevation='4']) [part='base'] {
        box-shadow: var(
          --war-back-to-top-shadow,
          0 8px 20px oklch(0 0 0 / 0.32)
        );
      }
      :host([elevation='5']) [part='base'] {
        box-shadow: var(
          --war-back-to-top-shadow,
          0 12px 28px oklch(0 0 0 / 0.35)
        );
      }
      [part='base'] {
        backdrop-filter: blur(var(--war-back-to-top-blur, 0px));
      }
      :host([data-state='shown']) [part='base'] {
        opacity: 1;
        visibility: visible;
        transition-delay: 0s;
      }
      :host([shape='rounded']) [part='base'] {
        border-radius: var(--war-radius-md);
      }
      :host([shape='square']) [part='base'] {
        border-radius: 0;
      }
      :host([shape='pill']) [part='base'] {
        border-radius: var(--war-radius-full);
      }
      :host([transition='slide']:not([data-state='shown'])) [part='base'] {
        translate: 0 var(--war-space-lg);
      }
      :host([transition='scale']:not([data-state='shown'])) [part='base'] {
        scale: 0.8;
      }
      :host([transition='none']) [part='base'] {
        transition: none;
      }
      :host([scroll-direction='down']) svg {
        rotate: 180deg;
      }
      [part='icon'] {
        display: inline-flex;
        pointer-events: none;
      }
      svg {
        inline-size: 50%;
        block-size: 50%;
        fill: none;
        stroke: currentColor;
        stroke-width: 2;
        stroke-linecap: round;
        stroke-linejoin: round;
      }
      @media (hover: hover) {
        :host([expand-on-hover]:not([show-label]))
          [part='base']:is(:hover, :focus-visible)
          [part='label'] {
          max-inline-size: var(--war-back-to-top-label-max, 12ch);
          margin-inline-start: 0.5em;
          opacity: 1;
        }
      }
      @media print {
        :host([print-hidden]) {
          display: none;
        }
      }
      @media (forced-colors: active) {
        [part='base'] {
          border-color: ButtonText;
          background: ButtonFace;
          color: ButtonText;
          box-shadow: none;
          backdrop-filter: none;
        }
        [part='base']:focus-visible,
        [part='confirm']:focus-visible,
        [part='cancel']:focus-visible,
        [part='previous-section']:focus-visible,
        [part='next-section']:focus-visible {
          outline-color: Highlight;
        }
        .track {
          stroke: GrayText;
          opacity: 1;
        }
        .bar {
          stroke: Highlight;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        :host(:not([motion='full']))
          [part='base'],
        :host(:not([motion='full'])) .bar,
        :host(:not([motion='full'])) [part='label'] {
          transition: none;
        }
        :host(:not([motion='full']))[transition]:not([data-state='shown'])
          [part='base'] {
          translate: none;
          scale: none;
        }
      }
`;
