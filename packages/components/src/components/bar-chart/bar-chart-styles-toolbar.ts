/** Tooltip, tools, zoom track and toolbar styles of `war-bar-chart`. */
import { css } from 'lit';

export const toolbarStyles = css`
  .legend-pages {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
  }
  li.active .legend-text {
    font-weight: 700;
    text-decoration: underline;
  }
  .legend-value {
    margin-inline-start: 0.25rem;
    font-weight: 600;
  }
  .tooltip-total {
    font-weight: 600;
  }
  .swatch {
    inline-size: 0.75rem;
    block-size: 0.75rem;
    border-radius: 2px;
    forced-color-adjust: none;
  }
  .tooltip {
    position: absolute;
    z-index: 1;
    pointer-events: none;
    white-space: nowrap;
    padding: 0.375rem 0.5rem;
    border: 1px solid var(--war-color-border);
    border-radius: 0.375rem;
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
    transform: translate(-50%, calc(-100% - 0.5rem));
  }
  .tooltip.below {
    transform: translate(-50%, 0.5rem);
  }
  .tooltip div {
    display: flex;
    align-items: center;
    gap: 0.375rem;
  }
  table {
    width: 100%;
    margin-top: 0.5rem;
    border-collapse: collapse;
    text-align: end;
  }
  th,
  td {
    padding: 0.25rem 0.5rem;
    border-bottom: 1px solid var(--war-color-border-subtle);
  }
  th:first-child {
    text-align: start;
  }
  .tools,
  .crumbs {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.25rem 0.5rem;
    margin-bottom: 0.25rem;
  }
  .tools button,
  .crumbs button,
  .retry {
    display: inline-flex;
    justify-content: center;
    min-inline-size: 1.75rem;
    padding: 0.125rem 0.375rem;
    border: 1px solid var(--war-color-border);
    border-radius: 0.25rem;
  }
  svg.zoomable {
    touch-action: pan-y;
    user-select: none;
  }
  .drillable {
    cursor: pointer;
  }
  .brush {
    fill: var(--war-color-primary);
    opacity: 0.2;
  }
  .track {
    position: relative;
    display: flex;
    align-items: flex-end;
    gap: 1px;
    block-size: 0.75rem;
    margin-top: 0.25rem;
    border-radius: 0.25rem;
    background: var(--war-color-border-subtle);
    cursor: pointer;
    touch-action: none;
  }
  .track.navigator {
    block-size: 2.5rem;
  }
  .mini {
    flex: 1;
    background: var(--war-color-secondary);
  }
  .thumb {
    position: absolute;
    inset-block: 0;
    min-inline-size: 16px;
    border: 2px solid var(--war-color-primary);
    border-radius: 0.25rem;
    box-sizing: border-box;
  }
  .sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  @media (forced-colors: active) {
    .bar {
      stroke: CanvasText;
    }
  }
  :host([data-restoring]) svg {
    opacity: 0.35;
  }
  :host([data-fullscreen]) {
    background: var(--war-barchart-background, var(--war-color-surface));
    padding: 1rem;
  }
  :host([data-fullscreen='overlay']) {
    position: fixed;
    inset: 0;
    z-index: 1000;
    overflow: auto;
  }
`;
