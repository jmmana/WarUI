import { css } from 'lit';

/** States styles for WarDiagram. */
export const DIAGRAM_STATES_STYLES = css`
      .er-editor input[type='text'],
      .er-editor select,
      .er-editor button {
        font: inherit;
        padding: 0.25rem 0.375rem;
        color: var(--war-diagram-color-on-surface);
        background: var(--war-diagram-color-surface);
        border: 1px solid var(--war-diagram-color-border);
        border-radius: var(--war-diagram-radius-small);
      }
      .er-editor button {
        cursor: pointer;
      }
      .er-preview {
        pointer-events: none;
        fill: none;
        stroke: var(--war-diagram-color-primary);
        stroke-width: 2;
        stroke-dasharray: 6 4;
      }
      .er-preview.invalid {
        stroke: var(--war-diagram-color-danger);
      }
      .group-node .node {
        fill: var(--war-diagram-color-primary-container);
        fill-opacity: 0.35;
        stroke-dasharray: 6 4;
      }
      .group-node.collapsed .node {
        fill-opacity: 0.7;
        stroke-dasharray: none;
      }
      .group-node.no-border .node {
        stroke: none;
      }
      .group-title {
        text-anchor: start;
        font-weight: 600;
      }
      .group-toggle {
        cursor: pointer;
      }
      .group-toggle-hit {
        fill: transparent;
      }
      .group-chevron {
        fill: none;
        stroke: var(--war-diagram-color-on-surface);
        stroke-width: 2;
        stroke-linecap: round;
        stroke-linejoin: round;
      }
      .group-count {
        fill: var(--war-diagram-color-on-surface);
        font: 12px var(--war-diagram-font-family);
        text-anchor: end;
        dominant-baseline: middle;
        pointer-events: none;
      }
      .node-label {
        fill: var(--war-diagram-color-on-surface);
        font: 14px var(--war-diagram-font-family);
        text-anchor: middle;
        dominant-baseline: middle;
        pointer-events: none;
      }
      .tooltip {
        position: fixed;
        z-index: 10;
        max-inline-size: var(--war-diagram-tooltip-max-width);
        padding: 0.375rem 0.625rem;
        border-radius: 0.375rem;
        background: var(--war-diagram-tooltip-bg);
        color: var(--war-diagram-tooltip-text);
        font: 0.8125rem/1.3 var(--war-diagram-font-family);
        overflow-wrap: anywhere;
        white-space: pre-wrap;
        pointer-events: none;
      }
      .read-only-badge {
        position: absolute;
        inset-block-start: 0.5rem;
        inset-inline-end: 0.5rem;
        padding: 0.125rem 0.5rem;
        border-radius: 999px;
        background: var(--war-diagram-badge-bg);
        color: var(--war-diagram-badge-text);
        font: 0.75rem var(--war-diagram-font-family);
        pointer-events: none;
      }
      .sr-only {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
        border: 0;
      }
`;
