import { css } from 'lit';

/**
 * Static presentation under `prefers-reduced-motion: reduce`: animations and
 * transitions are disabled so indicators render as a still frame.
 * Include it in the `styles` of every component that animates.
 */
export const reducedMotion = css`
  @media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
      animation: none !important;
      transition: none !important;
    }
  }
`;

/**
 * Windows High Contrast / `forced-colors: active` support using only CSS
 * system colours. Parts opt in through the `[part]` attribute they own:
 * borders and text follow `CanvasText`, filled surfaces keep a visible
 * edge, and disabled content uses `GrayText`.
 */
export const forcedColors = css`
  @media (forced-colors: active) {
    :host {
      forced-color-adjust: auto;
      color: CanvasText;
    }
    [part~='base'] {
      border-color: ButtonText;
      outline-color: Highlight;
    }
    [part~='base'][aria-disabled='true'] {
      color: GrayText;
      border-color: GrayText;
    }
  }
`;

/** Hides the host when printing. Include it on purely interactive components. */
export const printHidden = css`
  @media print {
    :host {
      display: none !important;
    }
  }
`;
