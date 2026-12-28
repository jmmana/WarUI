/** Guides, locks, resize handles and the edges drawn over the steps. */
import { css } from 'lit';

export const manipulationStyles = css`
  .edges-above {
    position: absolute;
    overflow: hidden;
    pointer-events: none;
    fill: none;
    stroke: var(--war-color-on-surface, CanvasText);
    stroke-width: 1.5;
  }
  .card[data-noselect] {
    pointer-events: none;
    cursor: default;
  }
  .card[data-locked] {
    border-style: double;
    border-width: 3px;
  }
  .lock {
    flex: none;
    inline-size: 1rem;
    block-size: 1rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
  }
  .card[data-outside] {
    outline: 2px dashed var(--war-color-warning, CanvasText);
  }
  .resizer {
    position: absolute;
    z-index: 1;
    /* At least 10 pixels on screen at any zoom. */
    inline-size: calc(10px / var(--_zoom, 1));
    block-size: calc(10px / var(--_zoom, 1));
    translate: -50% -50%;
    box-sizing: border-box;
    background: var(--_surface);
    border: 1px solid var(--war-color-focus-ring, Highlight);
    touch-action: none;
  }
  .resizer.nw,
  .resizer.w,
  .resizer.sw {
    left: 0;
  }
  .resizer.n,
  .resizer.s {
    left: 50%;
  }
  .resizer.ne,
  .resizer.e,
  .resizer.se {
    left: 100%;
  }
  .resizer.nw,
  .resizer.n,
  .resizer.ne {
    top: 0;
  }
  .resizer.w,
  .resizer.e {
    top: 50%;
  }
  .resizer.sw,
  .resizer.s,
  .resizer.se {
    top: 100%;
  }
  .resizer.nw {
    cursor: nwse-resize;
  }
  .resizer.se {
    cursor: nwse-resize;
  }
  .resizer.ne,
  .resizer.sw {
    cursor: nesw-resize;
  }
  .resizer.n,
  .resizer.s {
    cursor: ns-resize;
  }
  .resizer.e,
  .resizer.w {
    cursor: ew-resize;
  }
  .guide {
    position: absolute;
    z-index: 2;
    pointer-events: none;
    border-color: var(--war-workflow-designer-guide, var(--war-color-danger, Highlight));
    border-style: solid;
    border-width: 0;
  }
  .guide.x {
    border-inline-start-width: 1px;
  }
  .guide.y {
    border-block-start-width: 1px;
  }
  .guide.dashed {
    border-style: dashed;
  }
`;
