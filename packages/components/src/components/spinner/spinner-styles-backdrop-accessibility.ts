import { css } from 'lit';

/** backdrop accessibility rules of the spinner component. */
export const SPINNER_BACKDROP_ACCESSIBILITY_STYLES = css`
  .backdrop {
    position: absolute;
    inset: 0;
    background: var(
      --war-spinner-backdrop-bg,
      color-mix(
        in srgb,
        var(--war-spinner-backdrop-color, var(--war-color-surface))
          calc(var(--war-spinner-backdrop-opacity, 0.7) * 100%),
        transparent
      )
    );
  }
  .layer[data-scrim='clear'] .backdrop {
    background: transparent;
  }
  @supports (backdrop-filter: blur(1px)) {
    .backdrop {
      backdrop-filter: blur(var(--war-spinner-backdrop-blur, 0px));
    }
    .layer[data-scrim='blur'] .backdrop {
      backdrop-filter: blur(var(--war-spinner-backdrop-blur, 8px));
    }
  }
  @media (prefers-reduced-transparency: reduce) {
    .backdrop,
    .layer[data-scrim='blur'] .backdrop {
      backdrop-filter: none;
    }
    .layer:not([data-scrim='clear']) .backdrop {
      background: var(
        --war-spinner-backdrop-bg,
        color-mix(
          in srgb,
          var(--war-spinner-backdrop-color, var(--war-color-surface)) 92%,
          transparent
        )
      );
    }
  }
  .cancel {
    pointer-events: auto;
  }
  .cancel:focus-visible,
  .retry:focus-visible {
    outline: var(--war-focus-width, 2px) solid
      var(--war-spinner-focus-ring-color, var(--war-color-focus-ring));
    outline-offset: var(--war-spinner-focus-ring-offset, 2px);
    position: relative;
    z-index: 1;
  }
  .cancel:focus:not(:focus-visible),
  .retry:focus:not(:focus-visible) {
    outline: none;
  }
  .panel {
    overflow: visible;
  }
  .cancel[aria-disabled='true'] {
    cursor: default;
    opacity: 0.6;
  }
  @media (forced-colors: active) {
    .backdrop {
      background: Canvas;
      opacity: 0.85;
      backdrop-filter: none;
    }
    :host {
      color: CanvasText;
    }
    .ring .track {
      stroke: GrayText;
    }
    .ring .arc,
    .ring .segment.active {
      stroke: currentColor !important;
    }
    .stage {
      color: Highlight;
      forced-color-adjust: none;
    }
    .label,
    .value,
    .message,
    .eta,
    .tip {
      color: CanvasText;
    }
    .panel {
      border: 1px solid CanvasText;
      background: Canvas;
    }
    .cancel,
    .retry {
      color: ButtonText;
      background: ButtonFace;
      border-color: ButtonText;
    }
    .cancel:focus-visible,
    .retry:focus-visible {
      outline-color: Highlight;
    }
  }
`;
