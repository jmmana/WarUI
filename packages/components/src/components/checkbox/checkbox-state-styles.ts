import { css } from 'lit';

/** Color, size, motion and forced-colors states of the checkbox. */
export const checkboxStateStyles = css`
  :host([color='danger']) {
    --war-checkbox-accent: var(
      --war-checkbox-brand-danger,
      var(--war-checkbox-accent-danger)
    );
    --war-checkbox-on-accent: var(--war-color-on-danger, Canvas);
  }
  :host([color='neutral']) {
    --war-checkbox-accent: var(
      --war-checkbox-brand-neutral,
      var(--war-checkbox-accent-neutral)
    );
    --war-checkbox-on-accent: var(--war-color-surface, Canvas);
  }
  :host([variant='outlined']) [part='indicator'] {
    background: transparent;
    color: var(--war-checkbox-accent);
  }
  :host([variant='outlined'])
    [part='control'][aria-checked='true']
    [part='indicator'],
  :host([variant='outlined'])
    [part='control'][aria-checked='mixed']
    [part='indicator'] {
    background: var(--war-checkbox-accent);
    color: var(--war-checkbox-on-accent, Canvas);
  }
  :host([invalid]) [part='indicator'] {
    border-color: var(--war-color-danger, currentColor);
  }
  [part='control'][aria-busy='true'] {
    cursor: progress;
  }
  [part='spinner'] {
    box-sizing: border-box;
    display: inline-block;
    inline-size: 0.8em;
    block-size: 0.8em;
    border: 2px solid currentColor;
    border-inline-end-color: transparent;
    border-radius: 50%;
    animation: war-checkbox-spin 900ms linear infinite;
  }
  @keyframes war-checkbox-spin {
    to {
      transform: rotate(360deg);
    }
  }
  [part='control']:disabled {
    color: GrayText;
    cursor: not-allowed;
  }
  :host([hidden]) {
    display: none;
  }
  @media (prefers-reduced-motion: reduce) {
    [part='control'],
    [part='indicator'] {
      transition-duration: 0ms;
      animation-duration: 0ms !important;
    }
  }
  @media (hover: none) {
    [part='control']:active:not(:disabled) [part='indicator'] {
      filter: brightness(0.84);
    }
  }
  @media print {
    :host {
      --war-checkbox-motion: 0ms;
    }
    [part='control'],
    [part='indicator'] {
      transition-duration: 0ms !important;
      animation: none !important;
    }
    [part='control'] {
      color: CanvasText;
    }
    [part='indicator'] {
      background: transparent !important;
      color: CanvasText !important;
      box-shadow: none !important;
      font-size: 0;
    }
    [part='control'][aria-checked='true'] [part='indicator']::after {
      content: '✓';
    }
    [part='control'][aria-checked='mixed'] [part='indicator']::after {
      content: '−';
    }
  }
  @media (forced-colors: active) {
    [part='control'][aria-checked='true'] [part='indicator'],
    [part='control'][aria-checked='mixed'] [part='indicator'] {
      border: 2px solid Highlight;
      background: Highlight;
      color: HighlightText;
    }
  }
`;
