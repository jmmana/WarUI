import { css } from 'lit';

/** Layout styles for WarDiagram. */
export const DIAGRAM_LAYOUT_STYLES = css`
      .node,
      .node-stroke {
        fill: var(--war-diagram-node-bg);
        stroke: var(--war-diagram-node-stroke);
        stroke-width: var(--war-diagram-node-stroke-width);
      }
      .node-stroke,
      .node-decoration {
        fill: none;
        pointer-events: none;
      }
      .node-decoration {
        stroke: var(--war-diagram-node-stroke);
        stroke-width: var(--war-diagram-node-stroke-width);
      }
      .pattern-ink {
        stroke: var(--war-diagram-node-stroke);
        fill: none;
      }
      .pattern-ink.filled {
        fill: var(--war-diagram-node-stroke);
        stroke: none;
      }
      .pattern-ground {
        fill: var(--war-diagram-node-bg);
      }
      .high-contrast .node,
      .high-contrast .node-stroke,
      .high-contrast .node-decoration {
        stroke: var(--war-diagram-color-on-surface);
      }
      .high-contrast .node:not(.patterned),
      .high-contrast .pattern-ground {
        fill: var(--war-diagram-color-surface);
      }
      .high-contrast .pattern-ink {
        stroke: var(--war-diagram-color-on-surface);
      }
      .high-contrast .pattern-ink.filled {
        fill: var(--war-diagram-color-on-surface);
      }
      .high-contrast .node-label {
        fill: var(--war-diagram-color-on-surface);
      }
      @media (forced-colors: active) {
        .node,
        .node-stroke,
        .node-decoration {
          stroke: CanvasText !important;
          stroke-opacity: 1 !important;
          filter: none !important;
        }
        .node:not(.patterned),
        .pattern-ground {
          fill: Canvas !important;
          fill-opacity: 1 !important;
        }
        .pattern-ink {
          stroke: CanvasText !important;
        }
        .pattern-ink.filled {
          fill: CanvasText !important;
        }
        .node.selected,
        .node-stroke.selected {
          stroke: Highlight !important;
        }
        .node-label,
        .connector-label {
          fill: CanvasText !important;
        }
        .diagram-connector {
          color: CanvasText !important;
        }
        .diagram-connector.selected,
        .diagram-connector.hover {
          color: Highlight !important;
        }
        .connector-label.halo {
          stroke: Canvas !important;
        }
        .connector-decorator.fill-surface {
          fill: Canvas !important;
        }
        .diagram-node {
          opacity: 1 !important;
        }
      }
      .anchor {
        fill: var(--war-diagram-color-surface);
        stroke: var(--war-diagram-color-focus-ring);
        stroke-width: 1.5;
        pointer-events: none;
      }
      .er-table {
        fill: var(--war-diagram-color-surface);
        stroke: var(--war-diagram-color-border);
        stroke-width: 1.5;
      }
      .er-table.selected {
        stroke: var(--war-diagram-color-focus-ring);
        stroke-width: 3;
      }
      .er-header {
        fill: var(--war-diagram-color-primary);
      }
      .er-title {
        fill: var(--war-diagram-color-on-primary);
        font: 600 14px var(--war-diagram-font-family);
        dominant-baseline: middle;
        pointer-events: none;
      }
      .er-cell {
        fill: var(--war-diagram-color-on-surface);
        font: 13px var(--war-diagram-font-family);
        dominant-baseline: middle;
        pointer-events: none;
      }
      .er-type {
        fill: var(--war-diagram-color-on-surface);
        font: 12px var(--war-diagram-font-family);
        dominant-baseline: middle;
        text-anchor: end;
        opacity: 0.7;
        pointer-events: none;
      }
      .er-row-line {
        stroke: var(--war-diagram-color-border-subtle);
      }
      .er-badge {
        fill: var(--war-diagram-color-primary-container);
        stroke: var(--war-diagram-color-primary);
      }
      .er-badge-text {
        fill: var(--war-diagram-color-on-primary-container);
        font: 600 9px var(--war-diagram-font-family);
        text-anchor: middle;
        dominant-baseline: middle;
        pointer-events: none;
      }
      .er-port {
        fill: var(--war-diagram-color-surface);
        stroke: var(--war-diagram-color-primary);
        stroke-width: 1.5;
        opacity: 0.35;
        cursor: crosshair;
      }
      .diagram-node:hover .er-port,
      .diagram-node:focus-within .er-port,
      .er-port.target,
      .connecting .er-port {
        opacity: 1;
      }
      .er-port.target {
        fill: var(--war-diagram-color-success);
      }
      .er-resize {
        fill: transparent;
        cursor: ew-resize;
      }
      .er-ripple {
        fill: none;
        stroke: var(--war-diagram-color-primary);
        stroke-width: 2;
        opacity: 0;
        transform-box: fill-box;
        transform-origin: center;
        animation: er-ripple 1s ease-out both;
      }
      .er-dot {
        fill: var(--war-diagram-color-primary);
        stroke: var(--war-diagram-color-surface);
        stroke-width: 1.5;
      }
      .diagram-connector.drawing .connector {
        stroke-dasharray: 1;
        animation: er-draw 0.9s ease-out both;
      }
      .diagram-connector.flow .connector {
        stroke-dasharray: 8 6;
        animation: er-flow 0.8s linear infinite;
      }
      @keyframes er-draw {
        from {
          stroke-dashoffset: 1;
        }
        to {
          stroke-dashoffset: 0;
        }
      }
      @keyframes er-flow {
        to {
          stroke-dashoffset: -14;
        }
      }
      @keyframes er-ripple {
        0% {
          opacity: 0.9;
          transform: scale(0.4);
        }
        100% {
          opacity: 0;
          transform: scale(5);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .er-ripple,
        .diagram-connector.drawing .connector,
        .diagram-connector.flow .connector {
          animation: none;
        }
        .er-effect {
          display: none;
        }
      }
      .er-handle {
        fill: var(--war-diagram-color-focus-ring);
        stroke: var(--war-diagram-color-surface);
        stroke-width: 2;
        cursor: grab;
      }
      .er-editor {
        position: absolute;
        z-index: 5;
        display: flex;
        flex-direction: column;
        gap: 0.375rem;
        min-inline-size: 13rem;
        padding: 0.625rem;
        border: 1px solid var(--war-diagram-color-border);
        border-radius: var(--war-diagram-radius-small);
        background: var(--war-diagram-color-surface);
        color: var(--war-diagram-color-on-surface);
        font: 13px var(--war-diagram-font-family);
      }
      .er-editor label {
        display: flex;
        flex-direction: column;
        gap: 0.125rem;
      }
      .er-editor label.inline {
        flex-direction: row;
        align-items: center;
        gap: 0.375rem;
      }
`;
