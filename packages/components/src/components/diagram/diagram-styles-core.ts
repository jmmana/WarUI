import { css } from 'lit';

/** Core styles for WarDiagram. */
export const DIAGRAM_CORE_STYLES = css`
      :host {
        display: block;
        min-inline-size: 16rem;
        min-block-size: 12rem;
        color: var(--war-diagram-color-on-surface);
      }
      .frame {
        position: relative;
        display: flex;
        flex-direction: column;
        inline-size: 100%;
        block-size: 100%;
        min-block-size: inherit;
        border: 1px solid var(--war-diagram-color-border-subtle);
        border-radius: var(--war-diagram-radius-medium);
        overflow: hidden;
        background: var(--war-diagram-color-surface);
      }
      .toolbar {
        display: flex;
        align-items: center;
        gap: 0.375rem;
        padding: 0.375rem;
        border-block-end: 1px solid var(--war-diagram-color-border-subtle);
      }
      .toolbar button {
        min-inline-size: 2rem;
        min-block-size: 2rem;
        border: 1px solid var(--war-diagram-color-border-subtle);
        border-radius: var(--war-diagram-radius-small);
        background: var(--war-diagram-color-surface);
        color: var(--war-diagram-color-on-surface);
        font: inherit;
        cursor: pointer;
      }
      .toolbar button:hover {
        background: var(--war-diagram-color-primary-container);
      }
      .tool-check {
        display: inline-flex;
        align-items: center;
        gap: 0.25rem;
        font: 13px var(--war-diagram-font-family);
        color: var(--war-diagram-color-on-surface);
      }
      .tool-check.import {
        position: relative;
        cursor: pointer;
        padding: 0.25rem 0.5rem;
        border: 1px solid var(--war-diagram-color-border-subtle);
        border-radius: var(--war-diagram-radius-small);
      }
      .tool-check.import input {
        position: absolute;
        inset: 0;
        opacity: 0;
        cursor: pointer;
      }
      .toolbar {
        flex-wrap: wrap;
      }
      .zoom-readout {
        min-inline-size: 3.5rem;
        text-align: center;
        font-variant-numeric: tabular-nums;
      }
      .zoom-value {
        inline-size: 4.5rem;
        min-block-size: 2rem;
        border: 1px solid var(--war-diagram-color-border-subtle);
        border-radius: var(--war-diagram-radius-small);
        background: var(--war-diagram-color-surface);
        color: var(--war-diagram-color-on-surface);
        text-align: center;
        font: inherit;
      }
      .scrollbars {
        display: flex;
        align-items: center;
        gap: 0.375rem;
        padding: 0.25rem 0.5rem;
        border-block-start: 1px solid var(--war-diagram-color-border-subtle);
      }
      .scrollbars input[type='range'] {
        min-inline-size: 0;
        accent-color: var(--war-diagram-color-primary);
      }
      .scrollbar-x {
        flex: 1 1 auto;
      }
      .scrollbar-y {
        inline-size: 5rem;
        transform: rotate(-90deg);
      }
      .minimap {
        position: absolute;
        inset-block-end: 3.75rem;
        inset-inline-end: 0.75rem;
        inline-size: 10rem;
        block-size: 6rem;
        border: 1px solid var(--war-diagram-color-border-subtle);
        border-radius: var(--war-diagram-radius-small);
        background: var(--war-diagram-color-surface);
        cursor: crosshair;
      }
      .minimap svg {
        inline-size: 100%;
        block-size: 100%;
        touch-action: none;
      }
      .minimap-node {
        fill: var(--war-diagram-color-primary-container);
        stroke: var(--war-diagram-color-primary);
        stroke-width: 0.75;
      }
      .minimap-viewport {
        fill: var(--war-diagram-color-surface);
        fill-opacity: 0.35;
        stroke: var(--war-diagram-color-focus-ring);
        stroke-width: 1.5;
      }
      .find-bar {
        position: absolute;
        inset-block-start: 8px;
        inset-inline-end: 8px;
        z-index: 3;
        display: flex;
        gap: 6px;
        align-items: center;
        padding: 6px 8px;
        background: var(--war-diagram-color-surface);
        color: var(--war-diagram-color-on-surface);
        border: 1px solid var(--war-diagram-color-border);
        border-radius: var(--war-diagram-radius-small);
        font: 13px var(--war-diagram-font-family);
      }
      .find-ring {
        fill: none;
        stroke: var(--war-diagram-find);
        stroke-width: 2;
        stroke-dasharray: 6 3;
        pointer-events: none;
      }
      .find-ring.active {
        stroke: var(--war-diagram-find-active);
        stroke-width: 5;
        stroke-dasharray: none;
      }
      .finding-dim .find-other {
        opacity: var(--war-diagram-find-dim);
      }
      @media (forced-colors: active) {
        .find-ring,
        .find-ring.active {
          stroke: Highlight;
        }
      }
      .viewport-group {
        transform-box: view-box;
        transform-origin: 0 0;
      }
      .viewport-group.animate {
        transition: transform var(--war-diagram-motion-duration)
          var(--war-diagram-motion-easing);
      }
      svg {
        display: block;
        flex: 1 1 auto;
        inline-size: 100%;
        min-block-size: 0;
        touch-action: none;
        background-color: var(--war-diagram-color-surface);
        background-image: radial-gradient(
          var(--war-diagram-color-border-subtle) 1px,
          var(--war-diagram-color-surface) 1px
        );
        background-size: 1.25rem 1.25rem;
        cursor: grab;
      }
      svg:active {
        cursor: grabbing;
      }
      .page {
        fill: var(--war-diagram-color-surface);
        stroke: var(--war-diagram-color-border-subtle);
        stroke-width: 1;
      }
      .diagram-connector {
        color: var(--war-diagram-connector);
        outline: none;
      }
      .diagram-connector.selectable {
        cursor: pointer;
      }
      .diagram-connector.hover {
        color: var(--war-diagram-connector-hover);
      }
      .diagram-connector.selected {
        color: var(--war-diagram-selection);
      }
      .connector {
        fill: none;
        stroke: currentColor;
        stroke-width: 2;
        pointer-events: none;
      }
      .connector-hit {
        fill: none;
        stroke: transparent;
        pointer-events: stroke;
      }
      .lock-indicator rect { fill: var(--war-diagram-node-label); }
      .lock-indicator path { fill: none; stroke: var(--war-diagram-node-label); stroke-width: 1.5; }
      .diagram-connector:focus-visible .connector-hit {
        stroke: var(--war-diagram-color-focus-ring);
        stroke-opacity: 0.35;
      }
      .connector-decorator {
        stroke: currentColor;
        stroke-width: 2;
        stroke-linejoin: round;
        pointer-events: none;
      }
      .connector-decorator.fill-stroke {
        fill: currentColor;
      }
      .connector-decorator.fill-surface {
        fill: var(--war-diagram-color-surface);
      }
      .connector-decorator.fill-none {
        fill: none;
      }
      .connector-label {
        fill: var(--war-diagram-color-on-surface);
        font: 12px var(--war-diagram-font-family);
        text-anchor: middle;
        dominant-baseline: middle;
        pointer-events: none;
      }
      .connector-label.halo {
        paint-order: stroke;
        stroke: var(--war-diagram-color-surface);
        stroke-width: 4px;
        stroke-linejoin: round;
      }
`;
