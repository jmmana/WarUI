import { lineStrokeStyles } from './line-chart-stroke-styles.js';
import { css, unsafeCSS } from 'lit';
import type { LinePaletteName } from './line-chart-core-types.js';
import { LINE_PALETTES } from './line-chart-colors.js';

const tokens = (colors: string[]): string =>
  colors.map((c, i) => `--war-linechart-series-${i + 1}:${c};`).join('');
const names = Object.keys(LINE_PALETTES) as LinePaletteName[];

/** Series colors per palette; every value is a theme token, so no theme needs its own copy. */
export const lineChartThemeCss = `
:host{${tokens(LINE_PALETTES.default)}}
${names.map((n) => `:host([palette='${n}']){${tokens(LINE_PALETTES[n])}}`).join('\n')}
`;

export const lineChartStyles = [
  lineStrokeStyles,
  unsafeCSS(lineChartThemeCss),
  css`
    :host {
      display: block;
      width: 100%;
      position: relative;
      color: var(--war-linechart-text, var(--war-color-on-surface));
      background: var(--war-linechart-bg, var(--war-color-surface));
      min-width: 0;
    }
    :host([hidden]) {
      display: none;
    }
    .frame {
      position: relative;
    }
    svg {
      display: block;
      max-width: 100%;
      overflow: visible;
    }
    text {
      font: 12px/1 var(--war-font-family, system-ui, sans-serif);
      fill: var(--war-linechart-axis-label, var(--war-color-on-surface));
    }
    .axis-line {
      stroke: var(--war-linechart-axis-line, var(--war-color-border));
      fill: none;
    }
    .grid-line {
      fill: none;
    }
    .grid-line:not([stroke]) {
      stroke: var(--war-linechart-grid, var(--war-color-border-subtle));
    }
    .grid-above {
      pointer-events: none;
    }
    .line.draw {
      stroke-dasharray: 1;
      stroke-dashoffset: 1;
      animation: war-line-draw var(--war-linechart-duration, 600ms) ease-out
        forwards;
    }
    @keyframes war-line-draw {
      to {
        stroke-dashoffset: 0;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .line.draw {
        animation: none;
        stroke-dasharray: none;
        stroke-dashoffset: 0;
      }
    }
    .marker {
      stroke: var(--war-linechart-bg, var(--war-color-surface));
      stroke-width: 1;
    }
    .crosshair {
      stroke: var(--war-linechart-axis-line, var(--war-color-border));
      stroke-dasharray: 3 3;
      pointer-events: none;
    }
    .hit {
      fill: transparent;
    }
    .fill-group.dimmed {
      opacity: 0.25;
    }
    @media (forced-colors: active) {
      .area,
      .band {
        fill: CanvasText;
        fill-opacity: 0.15;
      }
    }
    .series.dimmed {
      opacity: 0.25;
    }
    .line.flow {
      animation: war-linechart-flow 1s linear infinite;
    }
    @keyframes war-linechart-flow {
      to {
        stroke-dashoffset: -20;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .line.flow {
        animation: none;
      }
    }
    @media (forced-colors: active) {
      .line {
        stroke: CanvasText;
        forced-color-adjust: none;
      }
      .series:nth-child(2n) .line {
        stroke-dasharray: 6 3;
      }
    }
    .legend-item,
    .legend-group-button {
      all: unset;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: var(--war-space-1, 0.25rem);
    }
    .legend-item:focus-visible,
    .legend-group-button:focus-visible {
      outline: 2px solid var(--war-color-focus, currentColor);
      outline-offset: 2px;
    }
    li[data-hidden] .legend-item {
      opacity: 0.5;
      text-decoration: line-through;
    }
    .marker.selected {
      stroke: var(--war-linechart-selected, var(--war-color-text));
      stroke-width: 2.5;
    }
    .focus-marker {
      stroke: var(--war-linechart-focus, var(--war-color-text));
      stroke-width: 2;
    }
    .marker-canvas {
      position: absolute;
      top: 0;
      left: 0;
      pointer-events: none;
    }
    .marker[data-anim='fade'] {
      animation: war-linechart-marker-fade 300ms ease-out
        var(--war-linechart-duration, 600ms) both;
    }
    .marker[data-anim='scale'] {
      transform-box: fill-box;
      transform-origin: center;
      animation: war-linechart-marker-scale 300ms ease-out
        var(--war-linechart-duration, 600ms) both;
    }
    @keyframes war-linechart-marker-fade {
      from {
        opacity: 0;
      }
    }
    @keyframes war-linechart-marker-scale {
      from {
        transform: scale(0);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .marker[data-anim] {
        animation: none;
      }
    }
    @media (forced-colors: active) {
      .marker {
        forced-color-adjust: none;
        fill: currentColor;
        stroke: currentColor;
      }
      .marker.selected {
        stroke-width: 3;
      }
    }
    .marker[data-mode='hover'] {
      opacity: 0;
    }
    .frame:hover .marker[data-mode='hover'] {
      opacity: 1;
    }
    .status {
      padding: var(--war-space-2, 0.5rem);
      color: var(--war-color-text-muted, inherit);
    }
    .legend {
      display: flex;
      flex-wrap: wrap;
      gap: 4px 16px;
      height: 28px;
      overflow: hidden;
      align-items: center;
      margin: 0;
      padding: 0 4px;
      list-style: none;
      font: 12px/1 var(--war-font-family, system-ui, sans-serif);
    }
    .legend li {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .legend li[data-hidden] {
      opacity: 0.45;
      text-decoration: line-through;
    }
    .swatch {
      width: 16px;
      height: 3px;
      border-radius: 2px;
      display: inline-block;
    }
    .tooltip {
      position: absolute;
      pointer-events: none;
      z-index: 2;
      min-width: 120px;
      padding: 8px 10px;
      border-radius: 6px;
      border: 1px solid
        var(--war-linechart-tooltip-border, var(--war-color-border));
      background: var(--war-linechart-tooltip-bg, var(--war-color-surface));
      color: var(--war-linechart-text, var(--war-color-on-surface));
      font: 12px/1.4 var(--war-font-family, system-ui, sans-serif);
      box-shadow: 0 2px 8px
        color-mix(in srgb, var(--war-color-on-surface) 20%, transparent);
    }
    .tooltip b {
      display: block;
      margin-bottom: 4px;
    }
    .tooltip .row {
      display: flex;
      align-items: center;
      gap: 6px;
      justify-content: space-between;
    }
    .tooltip .row span.name {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .tooltip .dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      display: inline-block;
    }
    .sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      margin: -1px;
      padding: 0;
      overflow: hidden;
      clip: rect(0 0 0 0);
      white-space: nowrap;
      border: 0;
    }
    @media (forced-colors: active) {
      .line {
        stroke: CanvasText;
      }
    }
  `,
];
