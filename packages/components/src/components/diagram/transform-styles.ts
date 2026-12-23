import { css } from 'lit';

export const transformStyles = css`
  .tf-frame { fill: none; stroke: var(--war-diagram-selection); stroke-width: 1; stroke-dasharray: 4 2; pointer-events: none; }
  .tf-handle { fill: var(--war-diagram-node-bg); stroke: var(--war-diagram-selection); stroke-width: 1.5; }
  .tf-hit { fill: transparent; stroke: none; }
  .tf-handle-group:focus-visible .tf-handle { stroke-width: 3; }
  .tf-rotate-stem { stroke: var(--war-diagram-selection); pointer-events: none; }
  .tf-rotate .tf-handle { cursor: grab; }
  .tf-marquee { fill: var(--war-diagram-selection); fill-opacity: 0.12; stroke: var(--war-diagram-selection); stroke-dasharray: 4 2; pointer-events: none; }
  .tf-lasso { fill: var(--war-diagram-selection); fill-opacity: 0.08; stroke: var(--war-diagram-selection); stroke-dasharray: 4 2; pointer-events: none; }
  .tf-guide { stroke: var(--war-diagram-selection); stroke-width: 1; pointer-events: none; }
  .tf-port { cursor: crosshair; }
  .tf-port > :not(.tf-port-hit):not(text) { fill: var(--war-diagram-node-bg); stroke: var(--war-diagram-node-stroke); stroke-width: 1.5; }
  .tf-port.dir-input > :not(.tf-port-hit):not(text) { stroke: var(--war-diagram-selection); }
  .tf-port.hover > :not(.tf-port-hit):not(text), .tf-port.focused > :not(.tf-port-hit):not(text) { stroke: var(--war-diagram-selection); stroke-width: 3; }
  .tf-port.valid > :not(.tf-port-hit):not(text) { fill: var(--war-diagram-selection); }
  .tf-port.invalid { opacity: 0.35; }
  .tf-port.full > :not(.tf-port-hit):not(text) { stroke-dasharray: 2 2; }
  .tf-port-hit { fill: transparent; stroke: none; }
  .tf-port-label { fill: var(--war-diagram-node-label); font-size: 10px; pointer-events: none; }
  .tf-port-preview { stroke: var(--war-diagram-selection); stroke-width: 1.5; stroke-dasharray: 4 2; pointer-events: none; }
  .tf-port-preview.invalid { opacity: 0.4; }
  @media (prefers-reduced-motion: no-preference) { .tf-handle { transition: stroke-width 0.1s; } }
`;
