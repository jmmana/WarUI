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
  :host([data-toolbar='bottom']) {
    display: flex;
    flex-direction: column;
  }
  :host([data-toolbar='bottom']) .war-toolbar {
    order: 1;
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
  .war-toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--war-barchart-toolbar-gap, 2px);
    padding: 2px;
    justify-content: flex-end;
    color: var(--war-barchart-toolbar-color, var(--war-color-on-surface));
    background: var(--war-barchart-toolbar-background, transparent);
  }
  .war-toolbar.start {
    justify-content: flex-start;
  }
  .war-toolbar.center {
    justify-content: center;
  }
  .war-toolbar.left,
  .war-toolbar.right {
    float: left;
    flex-direction: column;
    width: 44px;
  }
  .war-toolbar.right {
    float: right;
  }
  .war-toolbar.floating {
    box-shadow: 0 2px 8px
      color-mix(in srgb, var(--war-color-on-surface) 25%, transparent);
    border-radius: 6px;
  }
  .war-toolbar.overlay {
    position: absolute;
    z-index: 2;
    top: 4px;
    right: 4px;
    float: none;
    background: var(
      --war-barchart-toolbar-background,
      color-mix(in srgb, var(--war-color-surface) 85%, transparent)
    );
  }
  .war-toolbar.overlay.bottom {
    top: auto;
    bottom: 4px;
  }
  .war-toolbar.overlay.left {
    right: auto;
    left: 4px;
  }
  .tool {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    min-width: var(--war-barchart-toolbar-size, 28px);
    min-height: var(--war-barchart-toolbar-size, 28px);
    font: inherit;
    color: inherit;
    background: none;
    border: 1px solid
      var(--war-barchart-toolbar-border, var(--war-color-border));
    border-radius: var(--war-barchart-toolbar-radius, 4px);
    cursor: pointer;
  }
  .flat .tool {
    border-color: transparent;
  }
  .tool[aria-pressed='true'] {
    background: var(--war-color-primary);
    color: var(--war-color-on-primary);
  }
  .tool:disabled {
    opacity: 0.4;
    cursor: default;
  }
  .tool[data-tip]:hover::after,
  .tool[data-tip]:focus-visible::after {
    content: attr(data-tip);
    position: absolute;
    z-index: 3;
    top: 100%;
    right: 0;
    white-space: nowrap;
    padding: 2px 6px;
    border-radius: 4px;
    background: var(--war-color-on-surface);
    color: var(--war-color-surface);
    pointer-events: none;
    animation: war-tip 1ms var(--war-tip-delay, 400ms) both;
  }
  @keyframes war-tip {
    from {
      visibility: hidden;
    }
    to {
      visibility: visible;
    }
  }
`;
