/** Keeps the lines of the grid under the steps while the view moves and zooms. */
import type { WarWorkflowDesigner } from './war-workflow-designer.js';

/** Lines closer than this on screen are not drawn. */
const MIN_SPACING = 8;

type Canvas = HTMLElement & {
  viewport: { x: number; y: number; zoom: number };
};

/** With `edgeLayer: 'above'`, paints the connections again over the steps. */
export function applyEdgeLayer(host: WarWorkflowDesigner): void {
  const root = host.renderRoot;
  root.querySelector('.edges-above')?.remove();
  if (host.options.edgeLayer !== 'above') return;
  const canvas = root.querySelector<Canvas>('war-diagram');
  const main = root.querySelector('.main');
  const surface = canvas?.shadowRoot?.querySelector('svg[part="surface"]');
  if (!canvas || !main || !surface) return;
  const document = host.ownerDocument;
  const space = 'http://www.w3.org/2000/svg';
  const layer = document.createElementNS(space, 'svg');
  const group = document.createElementNS(space, 'g');
  layer.setAttribute('class', 'edges-above');
  layer.setAttribute('aria-hidden', 'true');
  const { x, y, zoom } = canvas.viewport;
  group.setAttribute('transform', `translate(${x} ${y}) scale(${zoom})`);
  for (const path of canvas.shadowRoot!.querySelectorAll(
    '.diagram-connector path[d]',
  )) {
    if (getComputedStyle(path).stroke === 'transparent') continue;
    const copy = document.createElementNS(space, 'path');
    copy.setAttribute('d', path.getAttribute('d')!);
    group.append(copy);
  }
  layer.append(group);
  const [from, to] = [main, surface].map((el) => el.getBoundingClientRect());
  layer.style.left = `${to!.x - from!.x}px`;
  layer.style.top = `${to!.y - from!.y}px`;
  layer.style.width = `${to!.width}px`;
  layer.style.height = `${to!.height}px`;
  main.append(layer);
}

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
