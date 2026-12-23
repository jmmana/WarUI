import { css } from 'lit';

/** Host, segments and progress layout of the countdown. */
export const countdownLayoutStyles = css`
  :host {
    display: inline-block;
  }
  [part='base'] {
    color: var(--war-countdown-foreground, inherit);
    font-size: var(--war-countdown-font-size, inherit);
    font-variant-numeric: tabular-nums;
  }
  :host(:focus-visible) {
    outline: var(--war-focus-ring-width, 2px) solid
      var(--war-color-focus-ring, currentColor);
    outline-offset: 2px;
  }
  .sr {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  [part='hint'] {
    display: block;
    padding: var(--war-space-xs) var(--war-space-sm);
    border-radius: var(--war-radius-sm);
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
    font-size: var(--war-font-size-sm);
  }
  [part='hint'][hidden] {
    display: none;
  }
  [part='text-alt']:not(.sr) {
    display: block;
    font-size: var(--war-font-size-sm);
  }
  [part='urgency-mark'] {
    margin-inline-start: 0.25em;
    font-weight: 700;
  }
  [part='unit'] {
    flex-wrap: wrap;
  }
  :host([motion='reduce']) *,
  :host([motion='reduce']) *::before {
    animation: none !important;
    transition: none !important;
  }
  @media (pointer: coarse) {
    [part='action'] ::slotted(button),
    [part='action'] ::slotted(a) {
      min-inline-size: 2.75rem;
      min-block-size: 2.75rem;
    }
  }
  @media (forced-colors: active) {
    [part='base'] {
      color: CanvasText;
    }
    [part='base'][data-urgency] {
      border: 2px solid CanvasText;
      text-decoration: underline;
    }
    [part='base'][data-urgency='danger'] {
      border-style: double;
    }
    [data-layout='cards'] [part='unit'] {
      border-color: CanvasText;
    }
    [part='progress'] {
      border: 1px solid CanvasText;
    }
    [part='hint'] {
      border: 1px solid CanvasText;
      background: Canvas;
      color: CanvasText;
    }
    :host(:focus-visible) {
      outline: 3px solid Highlight;
      outline-offset: 3px;
    }
  }
  [part='print-text'] {
    display: none;
  }
  @media print {
    [part='print-text'] {
      display: inline;
    }
    [part='base'][data-print-text] [part='value'] {
      display: none;
    }
  }
  :host([page]) {
    display: grid;
    place-items: center;
    min-block-size: 100dvh;
    inline-size: 100%;
    font-size: var(--war-countdown-page-font-size, 3rem);
    text-align: center;
  }
`;
