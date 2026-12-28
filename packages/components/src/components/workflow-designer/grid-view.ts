/** Keeps the lines of the grid under the steps while the view moves and zooms. */
import type { WarWorkflowDesigner } from './war-workflow-designer.js';

/** Lines closer than this on screen are not drawn. */
const MIN_SPACING = 8;

type Canvas = HTMLElement & {
  viewport: { x: number; y: number; zoom: number };
};

/** Writes the spacing and the offset of the grid lines on the canvas. */
export function applyGrid(host: WarWorkflowDesigner): void {
  if (!host.options.gridVisible) return;
  const canvas = host.renderRoot.querySelector<Canvas>('war-diagram');
  if (!canvas?.viewport) return;
  const { x, y, zoom } = canvas.viewport;
  const size = (host.options.gridSize ?? 20) * zoom;
  canvas.style.setProperty(
    '--_grid-size',
    `${size < MIN_SPACING ? 0 : size}px`,
  );
  canvas.style.setProperty('--_grid-at', `${x}px ${y}px`);
}
