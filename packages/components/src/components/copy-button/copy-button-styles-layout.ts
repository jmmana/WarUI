import { css } from 'lit';

/** Layout styles for WarCopyButton. */
export const COPY_BUTTON_LAYOUT_STYLES = css`
      :host([adornment]) {
        position: absolute;
        inset-inline-end: var(--war-copy-button-adornment-offset, 0.25rem);
        inset-block-start: 50%;
        translate: 0 -50%;
      }
      :host([overlay]) {
        position: absolute;
        inset-block-start: var(
          --war-copy-button-overlay-offset,
          var(--war-space-xs, 0.25rem)
        );
        inset-inline-end: var(
          --war-copy-button-overlay-offset,
          var(--war-space-xs, 0.25rem)
        );
      }
      :host([overlay]),
      :host([reveal-on-hover]) {
        transition: opacity 0.15s;
      }
      :host([overlay]:not([data-revealed]):not(:focus-within)),
      :host([reveal-on-hover]:not([data-revealed]):not(:focus-within)) {
        opacity: 0;
      }
      @media (hover: none) {
        :host([overlay]),
        :host([reveal-on-hover]) {
          opacity: 1 !important;
        }
      }
      @media print {
        :host([overlay]),
        :host([reveal-on-hover]) {
          display: none;
        }
      }
      :host {
        max-inline-size: 100%;
      }
      [part='base'] {
        max-inline-size: 100%;
        flex-wrap: wrap;
      }
      [part='base']:focus-visible {
        outline: var(--war-focus-ring-width, var(--war-focus-width, 2px)) solid
          var(--war-focus-ring-color, var(--war-color-focus-ring));
        outline-offset: var(--war-focus-ring-offset, 2px);
      }
      :host([touch-targets]:not([inline])) [part='base'] {
        min-block-size: 2.75rem;
        min-inline-size: 2.75rem;
        padding-block: var(--war-space-xs);
      }
      @media (forced-colors: active) {
        [part='base'] {
          background: ButtonFace;
          color: ButtonText;
          border-color: ButtonText;
        }
        [part='base']:focus-visible {
          outline: 2px solid Highlight;
          outline-offset: 2px;
        }
        [part='base'][aria-disabled='true'] {
          border-color: GrayText;
          color: GrayText;
        }
        :host([data-state='success']) [part='base'] {
          border-color: Highlight;
        }
        :host([data-state='error']) [part='base'] {
          border-color: Mark;
        }
        [part='tooltip'] {
          background: Canvas;
          color: CanvasText;
          border: 1px solid ButtonText;
        }
      }
      :host([forced-preview]) [part='base'] {
        background: ButtonFace;
        color: ButtonText;
        border-color: ButtonText;
      }
      :host([forced-preview]) [part='base']:focus-visible {
        outline: 2px solid Highlight;
        outline-offset: 2px;
      }
      :host([forced-preview]) [part='base'][aria-disabled='true'] {
        border-color: GrayText;
        color: GrayText;
      }
      :host([forced-preview][data-state='success']) [part='base'] {
        border-color: Highlight;
      }
      :host([forced-preview][data-state='error']) [part='base'] {
        border-color: Mark;
      }
      :host([forced-preview]) [part='tooltip'] {
        background: Canvas;
        color: CanvasText;
        border: 1px solid ButtonText;
      }
      [part='base'][aria-disabled='true'] {
        background-color: var(--war-color-disabled);
        color: var(--war-color-on-disabled);
        cursor: default;
      }
      [part='base'][aria-busy='true'] {
        cursor: progress;
      }
      [part='base'] {
        position: relative;
      }
      [part='spinner'] {
        flex: none;
        inline-size: 1em;
        block-size: 1em;
        border-radius: 50%;
        background: currentColor;
        animation: war-copy-fade 1.6s ease-in-out infinite;
      }
      [part='icon'] {
        display: inline-flex;
        flex: none;
        inline-size: 1em;
        block-size: 1em;
      }
      [part='icon'] svg {
        inline-size: 100%;
        block-size: 100%;
        fill: none;
        stroke: currentColor;
        stroke-width: 2.5;
        stroke-linecap: round;
        stroke-linejoin: round;
      }
      :host([animation='pulse']) [part='icon'] {
        animation: war-copy-pulse
          var(
            --war-copy-button-animation-duration,
            var(--war-duration-slow, 0.4s)
          )
          ease-out;
      }
      :host([animation='draw']) [part='icon'] path {
        stroke-dasharray: 24;
        animation: war-copy-draw
          var(
            --war-copy-button-animation-duration,
            var(--war-duration-slow, 0.4s)
          )
          ease-out;
      }
      @keyframes war-copy-fade {
        50% {
          opacity: 0.25;
        }
      }
      @keyframes war-copy-pulse {
        50% {
          transform: scale(1.35);
        }
      }
      @keyframes war-copy-draw {
        from {
          stroke-dashoffset: 24;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        :host(:not([motion='full'])),
        :host(:not([motion='full'])) [part='icon'],
        :host(:not([motion='full'])) [part='icon'] path,
        :host(:not([motion='full'])) [part='spinner'] {
          animation: none !important;
          transition: none !important;
        }
      }
      :host([motion='reduce']),
      :host([motion='reduce']) [part='icon'],
      :host([motion='reduce']) [part='icon'] path,
      :host([motion='reduce']) [part='spinner'] {
        animation: none !important;
        transition: none !important;
      }
      [part='count'] {
        font-variant-numeric: var(--war-copy-button-numeric, tabular-nums);
        opacity: 0.85;
      }
      :host {
        position: relative;
      }
      .pop {
        position: absolute;
        z-index: 1;
        inline-size: max-content;
        max-inline-size: min(20rem, 80vw);
        pointer-events: none;
      }
      .pop.interactive,
      .pop:has([part='manual']),
      .pop:has([part='confirm']) {
        pointer-events: auto;
      }
      .pop.bottom,
      .pop.top {
        inset-inline-start: 50%;
        translate: -50% 0;
      }
      :host(:dir(rtl)) .pop.bottom,
      :host(:dir(rtl)) .pop.top,
      .pop[dir='rtl'].bottom,
      .pop[dir='rtl'].top {
        translate: 50% 0;
      }
      .pop.bottom {
        inset-block-start: 100%;
        margin-block-start: var(--war-space-xs);
      }
      .pop.top {
        inset-block-end: 100%;
        margin-block-end: var(--war-space-xs);
      }
      .pop.start,
      .pop.end {
        inset-block-start: 50%;
        translate: 0 -50%;
      }
      .pop.start {
        inset-inline-end: 100%;
        margin-inline-end: var(--war-space-xs);
      }
      .pop.end {
        inset-inline-start: 100%;
        margin-inline-start: var(--war-space-xs);
      }
`;
