/**
 * Minimap navigator: the node boxes and the visible area, draggable to move
 * the view. Loaded when `showMinimap` is set.
 */
import { css, html, nothing, svg } from 'lit';
import { sanitizeDiagramPaint } from '@warlockcode/warui-core/diagram/style';
import type { DiagramNode, DiagramRect } from '@warlockcode/warui-core/diagram/model';
import type { DiagramHost } from '../diagram-host.js';
import { handleMinimapPointer } from '../diagram-minimap-pointer.js';
import type { WarDiagram } from '../war-diagram.js';

export const styles = css`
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
`;

const WIDTH = 160;
const HEIGHT = 96;

/** Scales a model rectangle into the minimap; `least` keeps tiny ones visible. */
function computeBox(rect: DiagramRect, bounds: DiagramRect, least: number): DiagramRect {
  const width = Math.max(bounds.width, 1);
  const height = Math.max(bounds.height, 1);
  return {
    x: ((rect.x - bounds.x) / width) * WIDTH,
    y: ((rect.y - bounds.y) / height) * HEIGHT,
    width: Math.max(least, (rect.width / width) * WIDTH),
    height: Math.max(least, (rect.height / height) * HEIGHT),
  };
}

/** Keeps the visible area inside the minimap, so it always reads as a frame. */
function computeClampedBox(box: DiagramRect): DiagramRect {
  const x = Math.min(Math.max(box.x, 1), WIDTH - 3);
  const y = Math.min(Math.max(box.y, 1), HEIGHT - 3);
  const width = Math.max(2, Math.min(box.x + box.width, WIDTH - 1) - x);
  const height = Math.max(2, Math.min(box.y + box.height, HEIGHT - 1) - y);
  return { x, y, width, height };
}

/** The colour the data gives a node, not the one of the theme. */
function getOwnFill(element: WarDiagram, node: DiagramNode): string | undefined {
  const host = element as unknown as DiagramHost;
  // Resolving a style costs: a pan redraws every box, and most nodes have no colour of their own.
  if (host.highContrastActive || !(node.style || node.classes?.length)) return undefined;
  const { style, sources } = host.resolveStyle(node, []);
  return sources.fill === 'theme' || typeof style.fill !== 'string' ? undefined : sanitizeDiagramPaint(style.fill);
}

/** Renders the minimap. */
export function render(element: WarDiagram, nodes: DiagramNode[], bounds: DiagramRect, visible: DiagramRect) {
  const host = element as unknown as DiagramHost;
  const view = computeClampedBox(computeBox(visible, bounds, 2));
  return html`<div class="minimap" role="group" aria-label=${host.extras.t('minimap.label')}>
    <svg
      viewBox="0 0 160 96"
      aria-label=${host.extras.t('minimap.navigator')}
      @pointerdown=${(event: PointerEvent) => handleMinimapPointer(host, event, true)}
      @pointermove=${(event: PointerEvent) => {
        if (host.minimapPointer) handleMinimapPointer(host, event);
      }}
      @pointerup=${() => {
        host.minimapPointer = false;
      }}
    >
      ${nodes.map((node) => {
        const box = computeBox(node, bounds, 1);
        const fill = getOwnFill(element, node);
        return svg`<rect class="minimap-node" style=${fill ? `fill:${fill}` : nothing} x=${box.x} y=${box.y} width=${box.width} height=${box.height}></rect>`;
      })}
      <rect class="minimap-viewport" x=${view.x} y=${view.y} width=${view.width} height=${view.height}></rect>
    </svg>
  </div>`;
}
