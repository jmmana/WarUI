/** Lines, menus and marks of the links (loaded with them). */
import { css } from 'lit';

export const linkStyles = css`
  .links {
    position: absolute;
    inset-block-start: 0;
    z-index: 2;
    overflow: hidden;
    pointer-events: none;
    fill: none;
    stroke: var(--war-gantt-link-color, var(--war-color-on-surface));
  }
  .links.rtl {
    scale: -1 1;
  }
  .link {
    stroke-width: 1.5;
    opacity: 0.6;
  }
  .hit {
    stroke: transparent;
    stroke-width: 10;
    pointer-events: stroke;
    cursor: pointer;
  }
  .arrow {
    stroke: none;
    fill: var(--war-gantt-link-color, var(--war-color-on-surface));
    opacity: 0.8;
  }
  .critical {
    stroke: var(--war-gantt-critical-color, var(--war-color-danger));
    stroke-width: 2.5;
    opacity: 1;
  }
  @media (forced-colors: active) {
    .links {
      stroke: CanvasText;
    }
    .arrow {
      fill: CanvasText;
    }
    .link.critical {
      stroke: CanvasText;
      stroke-width: 3.5;
    }
    .link.selected {
      stroke: Highlight;
    }
  }
  .lag {
    stroke: var(--war-color-surface);
    stroke-width: 3;
    paint-order: stroke;
    fill: var(--war-color-on-surface);
    font-size: 0.6875rem;
    text-anchor: middle;
    dominant-baseline: central;
  }
  /* The drawing is mirrored from right to left; its words are not. */
  .rtl .lag {
    transform-box: fill-box;
    transform-origin: center;
    scale: -1 1;
  }
  .link.cycle {
    stroke: var(--war-color-danger);
    stroke-dasharray: 6 3;
    opacity: 1;
  }
  .link-menu {
    position: absolute;
    z-index: 6;
    padding: 4px;
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-sm, 4px);
    background: var(--war-color-surface);
  }
  .link-menu button {
    min-block-size: 32px;
    padding-inline: 10px;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    cursor: pointer;
  }
  .link-band {
    position: absolute;
    z-index: 6;
    transform-origin: 0 0;
    border-block-start: 2px dashed var(--war-color-primary);
    pointer-events: none;
  }
  .selected {
    stroke: var(--war-color-primary);
    stroke-width: 3;
    opacity: 1;
  }
  .badge circle {
    fill: var(--war-color-surface);
    stroke: var(--war-gantt-link-color, var(--war-color-on-surface));
    stroke-width: 1;
  }
  .badge text {
    stroke: none;
    fill: var(--war-color-on-surface);
    font-size: 0.625rem;
    text-anchor: middle;
    dominant-baseline: central;
  }
  .rtl .badge text {
    transform-box: fill-box;
    transform-origin: center;
    scale: -1 1;
  }
  .bar.link-valid {
    outline: 2px solid var(--war-color-success);
    outline-offset: 2px;
  }
  .bar.link-invalid {
    outline: 2px dashed var(--war-color-danger);
    outline-offset: 2px;
  }
  .link-tip {
    position: absolute;
    z-index: 7;
    max-inline-size: 16rem;
    padding: 4px 8px;
    border: 1px solid var(--war-color-danger);
    border-radius: var(--war-radius-sm, 4px);
    background: var(--war-color-surface);
    pointer-events: none;
  }
`;
