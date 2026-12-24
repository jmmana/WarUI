/** Lines, menus and marks of the links (loaded with them). */
import { css, unsafeCSS } from 'lit';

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
    stroke-width: var(--war-gantt-link-width, 1.5);
    stroke-dasharray: var(--war-gantt-link-dash, none);
    opacity: 0.6;
  }
  .hit {
    stroke: transparent;
    stroke-width: 10;
    pointer-events: stroke;
    cursor: pointer;
  }
  /* Before the colours by type, which weigh the same and have to win. */
  :where(.arrow) {
    fill: var(--war-gantt-link-color, var(--war-color-on-surface));
  }
  /* No weight of their own, so that critical, loop and selection win. */
  ${unsafeCSS(
    ['fs', 'ss', 'ff', 'sf']
      .map((type) => {
        const colour = `var(--war-gantt-link-${type}-color, var(--war-gantt-link-color, var(--war-color-on-surface)))`;
        return `:where(.link.war-gantt-link--${type}){stroke:${colour}}:where(.arrow.war-gantt-link--${type}){fill:${colour}}`;
      })
      .join(''),
  )}
  .arrow {
    stroke: none;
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
    .link {
      stroke: CanvasText !important;
    }
    .arrow {
      fill: CanvasText !important;
    }
    .warning {
      stroke: CanvasText;
      fill: Canvas;
    }
    .link.critical {
      stroke-width: 3.5;
    }
    .link.selected {
      stroke: Highlight !important;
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
  .link.violation {
    stroke: var(--war-color-danger);
    opacity: 1;
  }
  .warning {
    stroke: var(--war-color-danger);
    fill: var(--war-color-surface);
    pointer-events: auto;
  }
  .warning .mark {
    stroke-width: 1.5;
  }
  g.hl .link,
  g.chain .link {
    stroke: var(--war-color-primary);
    stroke-width: 3;
    opacity: 1;
  }
  g.hl-in .link {
    stroke: var(--war-color-primary);
    stroke-width: 3;
    opacity: 1;
  }
  g.hl-out .link {
    stroke: var(--war-color-success);
    stroke-width: 3;
    stroke-dasharray: 8 3;
    opacity: 1;
  }
  .links.dim g:not(.hl, .hl-in, .hl-out, .chain),
  .frame.dim .bar:not(.chain-end, .link-end) {
    opacity: 0.25;
  }
  @media (prefers-reduced-motion: no-preference) {
    .links g {
      transition: opacity 0.15s;
    }
  }
  .bar.link-end,
  .bar.chain-end {
    outline: 2px solid var(--war-color-primary);
    outline-offset: 2px;
  }
  .link-hover-tip {
    position: absolute;
    z-index: 7;
    max-inline-size: 16rem;
    padding: 4px 8px;
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-sm, 4px);
    background: var(--war-color-surface);
    pointer-events: none;
  }
  .link-editor {
    position: absolute;
    inset-block-start: 3rem;
    inset-inline-end: 8px;
    z-index: 8;
    display: grid;
    gap: 8px;
    padding: 12px;
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-sm, 4px);
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
  }
  .link-editor.dialog {
    inset-inline: 0;
    margin-inline: auto;
    inline-size: max-content;
  }
  .link-editor label {
    display: flex;
    justify-content: space-between;
    gap: 8px;
  }
  .link-editor :is(select, input, button) {
    min-block-size: 32px;
    font: inherit;
  }
  .link-editor p {
    margin: 0;
    color: var(--war-color-danger);
  }
  .link-editor p:empty {
    display: none;
  }
  .links-canvas {
    position: absolute;
    z-index: 2;
    pointer-events: none;
  }
  .links-canvas.rtl {
    scale: -1 1;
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
  .link-exit {
    position: absolute;
    z-index: 5;
    inline-size: 24px;
    block-size: 24px;
    padding: 0;
    border: 1px solid var(--war-color-primary);
    border-radius: 50%;
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
    cursor: pointer;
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
