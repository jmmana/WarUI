import { css, unsafeCSS } from 'lit';
import { LINE_PALETTES, type LinePaletteName } from './line-chart-core.js';

const tokens = (colors: string[]): string =>
  colors.map((c, i) => `--war-linechart-series-${i + 1}:${c};`).join('');
const names = Object.keys(LINE_PALETTES) as LinePaletteName[];

const light = `--war-linechart-bg:#ffffff;--war-linechart-text:#1f2933;--war-linechart-axis-label:#52606d;--war-linechart-axis-line:#7b8794;--war-linechart-grid:#d5dae0;--war-linechart-tooltip-bg:#ffffff;--war-linechart-tooltip-border:#c4ccd4;`;
const dark = `--war-linechart-bg:#12171d;--war-linechart-text:#e4e7eb;--war-linechart-axis-label:#b0bac5;--war-linechart-axis-line:#8795a4;--war-linechart-grid:#3a434d;--war-linechart-tooltip-bg:#1c232b;--war-linechart-tooltip-border:#4a5663;`;

const palettes = (scheme: 'light' | 'dark', prefix: string): string =>
  names
    .map(
      (n) =>
        `${prefix.replace('%', `[palette='${n}']`)}{${tokens(LINE_PALETTES[n][scheme])}}`,
    )
    .join('\n');

export const lineChartThemeCss = `
:host{${tokens(LINE_PALETTES.default.light)}}
${palettes('light', ':host(%)')}
:host([theme='light']){${light}}
:host([theme='dark']){${dark}${tokens(LINE_PALETTES.default.dark)}}
${palettes('dark', ":host([theme='dark']%)")}
@media (prefers-color-scheme: dark){
:host([theme='auto']){${tokens(LINE_PALETTES.default.dark)}}
${palettes('dark', ":host([theme='auto']%)")}
}
`;

export const lineChartStyles = [
  unsafeCSS(lineChartThemeCss),
  css`
    :host {
      display: block;
      width: 100%;
      position: relative;
      color: var(--war-linechart-text, var(--war-color-on-surface));
      background: var(--war-linechart-bg, transparent);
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
      fill: var(
        --war-linechart-axis-label,
        var(--war-color-on-surface-variant, #52606d)
      );
    }
    .axis-line {
      stroke: var(--war-linechart-axis-line, var(--war-color-border, #7b8794));
      fill: none;
    }
    .grid-line {
      stroke: var(
        --war-linechart-grid,
        var(--war-color-border-subtle, #d5dae0)
      );
      fill: none;
    }
    .grid-above {
      pointer-events: none;
    }
    .line {
      fill: none;
      stroke-width: 2;
      stroke-linejoin: round;
      stroke-linecap: round;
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
      stroke: var(--war-linechart-bg, var(--war-color-surface, #fff));
      stroke-width: 1;
    }
    .crosshair {
      stroke: var(--war-linechart-axis-line, #7b8794);
      stroke-dasharray: 3 3;
      pointer-events: none;
    }
    .hit {
      fill: transparent;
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
        var(--war-linechart-tooltip-border, var(--war-color-border, #c4ccd4));
      background: var(
        --war-linechart-tooltip-bg,
        var(--war-color-surface, #fff)
      );
      color: var(--war-linechart-text, var(--war-color-on-surface));
      font: 12px/1.4 var(--war-font-family, system-ui, sans-serif);
      box-shadow: 0 2px 8px rgb(0 0 0 / 0.18);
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
