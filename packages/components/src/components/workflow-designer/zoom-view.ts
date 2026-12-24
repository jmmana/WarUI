/** The zoom buttons of the canvas, with one reading of the level. */
import { html } from 'lit';
import type { Translate } from './texts.js';
import type { WarWorkflowDesigner } from './war-workflow-designer.js';

type Canvas = HTMLElement & {
  zoomIn(): void;
  zoomOut(): void;
  fitToContent(): void;
  viewport: { zoom: number };
};

const getCanvas = (host: WarWorkflowDesigner) =>
  host.renderRoot.querySelector<Canvas>('war-diagram');

/** Writes the new level and keeps the event inside the designer. */
export function handleZoomLevel(
  host: WarWorkflowDesigner,
  event: CustomEvent<{ viewport: { zoom: number } }>,
): void {
  event.stopPropagation();
  const level = host.renderRoot.querySelector('.zoom output');
  if (level)
    level.textContent = `${Math.round(event.detail.viewport.zoom * 100)}%`;
}

/** Renders zoom out, the level, zoom in and fit. */
export function renderZoom(host: WarWorkflowDesigner, t: Translate) {
  return html`<div class="zoom" role="group" aria-label=${t('workflowZoom')}>
    <button
      type="button"
      aria-label=${t('workflowZoomOut')}
      @click=${() => getCanvas(host)?.zoomOut()}
    >
      −
    </button>
    <output></output>
    <button
      type="button"
      aria-label=${t('workflowZoomIn')}
      @click=${() => getCanvas(host)?.zoomIn()}
    >
      +
    </button>
    <button type="button" @click=${() => getCanvas(host)?.fitToContent()}>
      ${t('workflowFit')}
    </button>
  </div>`;
}
