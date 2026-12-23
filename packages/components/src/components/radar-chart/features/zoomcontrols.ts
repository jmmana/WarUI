/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-return */
import { html, nothing } from 'lit';
import { clampView } from '../radar-math.js';

type Host = Record<string, any>;
/** Renders the zoom buttons and the miniature overview of the radar chart. */
export function render(host: Host) {
  if (!host.zoomControls) return nothing;
  const text = host.text;
  const [width, height] = host.plot;
  const { zoom, pan } = clampView(host.zoom, host.pan, width, height);
  const view = getOverviewWindow(width, height, zoom, pan);
  return html`<div
    class="zoom"
    part="zoom-controls"
    role="group"
    aria-label=${text.zoomIn + ' / ' + text.zoomOut}
  >
    <button
      type="button"
      data-action="zoom-in"
      @click=${() => host.zoomTo(host.zoom * 1.5)}
    >
      ${text.zoomIn}
    </button>
    <button
      type="button"
      data-action="zoom-out"
      ?disabled=${zoom === 1}
      @click=${() => host.zoomTo(host.zoom / 1.5)}
    >
      ${text.zoomOut}
    </button>
    <button
      type="button"
      data-action="zoom-reset"
      ?disabled=${zoom === 1}
      @click=${() => host.resetView()}
    >
      ${text.resetView}
    </button>
    ${renderOverview(text, width, height, view)}
    <output aria-live="polite"
      >${zoom === 1 ? '' : `${Math.round(zoom * 100)}%`}</output
    >
  </div>`;
}

/** Computes the visible-window rectangle of the zoom overview. */
function getOverviewWindow(
  width: number,
  height: number,
  zoom: number,
  pan: [number, number],
) {
  return {
    x: ((width * (zoom - 1)) / 2 - pan[0]) / zoom,
    y: ((height * (zoom - 1)) / 2 - pan[1]) / zoom,
    width: width / zoom,
    height: height / zoom,
  };
}

/** Renders the miniature overview with the visible window. */
function renderOverview(
  text: Host,
  width: number,
  height: number,
  view: { x: number; y: number; width: number; height: number },
) {
  const mini = 64;
  const scale = mini / (width || 1);
  return html`<svg
    part="overview"
    role="img"
    aria-label=${text.overview}
    width=${mini}
    height=${Math.round(height * scale)}
    viewBox="0 0 ${width} ${height}"
  >
    <rect
      width=${width}
      height=${height}
      fill="none"
      stroke="currentColor"
      opacity="0.4"
    ></rect>
    <rect
      part="overview-window"
      x=${view.x}
      y=${view.y}
      width=${view.width}
      height=${view.height}
      fill="currentColor"
      fill-opacity="0.2"
      stroke="currentColor"
      stroke-width="4"
    ></rect>
  </svg>`;
}
