import { css } from 'lit';

export const layerStyles = css`
  .marker {
    cursor: pointer;
    outline: none;
  }
  .marker circle {
    fill: var(--war-geo-point, var(--war-color-warning));
    fill-opacity: var(--war-geo-point-opacity, 0.85);
    stroke: var(--war-color-surface);
    stroke-width: 1.5px;
  }
  .marker.cluster circle {
    fill: var(--war-geo-cluster, var(--war-color-surface));
    stroke: var(--war-geo-point, var(--war-color-warning));
    stroke-width: 3px;
  }
  .marker text {
    fill: var(--war-color-on-surface);
    font-size: 11px;
    font-weight: 600;
    pointer-events: none;
  }
  .flow {
    fill: none;
    stroke: var(--war-geo-flow, var(--war-color-danger));
    stroke-opacity: 0.75;
    stroke-linecap: round;
    pointer-events: stroke;
  }
  .flow-end {
    fill: var(--war-geo-flow, var(--war-color-danger));
  }
  .dot {
    fill: none;
    stroke: var(--war-geo-point, var(--war-color-warning));
    stroke-linecap: round;
    stroke-opacity: 0.75;
    cursor: pointer;
  }
  .stack {
    position: absolute;
    inset-block: 0.5rem;
    inset-inline-end: 0.5rem;
    display: flex;
    flex-direction: column;
    inline-size: min(16rem, calc(100% - 1rem));
    block-size: max-content;
    max-block-size: calc(100% - 1rem);
    background: var(--war-color-surface);
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-sm, 4px);
    box-shadow: 0 4px 12px
      color-mix(in srgb, var(--war-color-on-surface) 25%, transparent);
    direction: inherit;
  }
  .stack-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.25rem 0.5rem;
  }
  .stack ul {
    margin: 0;
    padding: 0 0.25rem 0.25rem;
    overflow: auto;
    list-style: none;
  }
  .stack li button {
    display: flex;
    justify-content: space-between;
    gap: 0.75rem;
    inline-size: 100%;
    min-block-size: 2rem;
  }
`;
