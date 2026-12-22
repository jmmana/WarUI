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
`;
