import { css } from 'lit';

export const tooltipSurfaceStyles = css`
  [part~='tooltip'] {
    position: fixed;
    z-index: var(--war-z-tooltip, 1600);
    inset: auto;
    margin: 0;
    padding: var(--war-space-xs, 0.25rem) var(--war-space-sm, 0.5rem);
    box-sizing: border-box;
    max-width: min(
      var(--_tip-max, var(--war-tooltip-max-width, 22rem)),
      calc(100vw - 16px),
      var(--_tip-available, 100vw)
    );
    border: 1px solid transparent;
    border-radius: var(--war-radius-sm, 0.25rem);
    background: var(
      --war-tooltip-background,
      var(--_tip-provider-background, var(--war-color-on-surface, CanvasText))
    );
    color: var(
      --war-tooltip-color,
      var(--_tip-provider-color, var(--war-color-surface, Canvas))
    );
    font-size: var(--war-font-size-sm, 0.875rem);
    font-family: var(--war-font-family, inherit);
    line-height: var(--war-line-height-normal, 1.5);
    overflow: visible;
    overflow-wrap: anywhere;
    pointer-events: auto;
  }
  [part~='tooltip'][hidden] {
    display: none;
  }
  [part~='tooltip'][data-positioning] {
    visibility: hidden;
  }
  [part~='tooltip']::before {
    content: '';
    position: absolute;
    inset: calc(-1 * var(--_tip-grace, 8px));
    z-index: -1;
  }
  @media print {
    [part~='tooltip'] {
      display: none !important;
    }
  }
  @media (forced-colors: active) {
    [part~='tooltip'] {
      color: CanvasText;
      background: Canvas;
      border-color: CanvasText;
    }
  }

  [part~='tooltip'][aria-hidden='true'] {
    pointer-events: none;
  }
  [part='arrow'] {
    position: absolute;
    height: var(--_arrow-size, 8px);
    width: var(--_arrow-size, 8px);
    pointer-events: none;
  }
  [part='arrow']::before {
    content: '';
    position: absolute;
    inset: 0;
    background: var(
      --war-tooltip-background,
      var(--_tip-provider-background, var(--war-color-on-surface, CanvasText))
    );
    transform: rotate(var(--_arrow-rotation, 0deg));
    clip-path: polygon(0 50%, 100% 50%, 50% 100%);
  }
  [part='arrow'][data-shape='diamond']::before {
    clip-path: polygon(50% 0, 100% 50%, 50% 100%, 0 50%);
  }
  [part~='tooltip'][data-side='right'] {
    --_arrow-rotation: 90deg;
  }
  [part~='tooltip'][data-side='bottom'] {
    --_arrow-rotation: 180deg;
  }
  [part~='tooltip'][data-side='left'] {
    --_arrow-rotation: -90deg;
  }
  [data-tooltip-measure] {
    position: absolute;
    width: 0;
    height: 0;
    visibility: hidden;
    pointer-events: none;
    top: var(--war-tooltip-gap, 8px);
    left: var(--war-tooltip-offset, 0px);
  }
  @media (forced-colors: active) {
    [part='arrow']::before {
      background: CanvasText;
    }
  }
`;
