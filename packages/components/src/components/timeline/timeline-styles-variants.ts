import { css } from 'lit';
import { unsafeCSS } from 'lit';

const forced = (scope: string) => `
  ${scope} [part~='event'] { border: 1px solid CanvasText; background: Canvas; }
  ${scope} [part~='event'][aria-pressed='true'] { outline: 3px solid Highlight; }
  ${scope} [part~='marker'] { background: CanvasText; forced-color-adjust: none; }
  ${scope} [part~='connector'], ${scope} [part~='now'] { background: CanvasText; forced-color-adjust: none; }
`;

const printed = (scope: string) => `
  ${scope} [part~='scroller'] { block-size: auto !important; max-block-size: none !important; overflow: visible !important; }
  ${scope} [part~='toolbar'], ${scope} [part~='overview'], ${scope} [part~='popover'] { display: none !important; }
  ${scope} [part~='item'] { break-inside: avoid; }
`;

/** Styles (variants) for WarTimeline. */
export const TIMELINE_VARIANTS_STYLES = css`
  .animate li {
    animation: appear var(--war-timeline-duration, 300ms);
  }
  @keyframes appear {
    from {
      opacity: 0;
      translate: 0 0.5rem;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    :host(:not([motion='full'])) li {
      animation: none !important;
      transition: none !important;
    }
  }
  :host([motion='reduce']) li {
    animation: none !important;
    transition: none !important;
  }
  @media print {
    ${unsafeCSS(printed(''))}
  }
  ${unsafeCSS(printed(':host([print-preview])'))}
  @media (forced-colors: active) {
    ${unsafeCSS(forced(''))}
  }
  ${unsafeCSS(forced(':host([forced-colors])'))}
`;
