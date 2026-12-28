/**
 * HTML drawn over the diagram: light-DOM children with `slot="node:<id>"`,
 * `slot="edge:<id>"` or `slot="panel-<corner>"`, plus a text list of the
 * connections for screen readers. Loaded when `htmlOverlay` is set.
 */
import {
  getDiagramPointAlongRoute,
  type DiagramRoute,
} from '@warlockcode/warui-core/diagram/edges';
import type {
  DiagramConnector,
  DiagramNode,
} from '@warlockcode/warui-core/diagram/model';
import { css, html, nothing } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import type { WarFeatureController } from '../../../base/features.js';
import { nodeLabel } from '../diagram-constants.js';
import type { DiagramHost } from '../diagram-host.js';
import type { WarDiagram } from '../war-diagram.js';

export const styles = css`
  .html-anchor {
    position: relative;
    flex: none;
    block-size: 0;
  }
  .html-layer {
    position: absolute;
    left: 0;
    bottom: 0;
    width: 100%;
    overflow: hidden;
    pointer-events: none;
  }
  .html-world {
    position: absolute;
    left: 0;
    top: 0;
    transform-origin: 0 0;
  }
  .html-world.animate {
    transition: transform var(--war-diagram-motion-duration)
      var(--war-diagram-motion-easing);
  }
  .html-node {
    position: absolute;
    box-sizing: border-box;
    display: grid;
    padding: 3px;
    overflow: var(--_war-diagram-node-overflow, hidden);
  }
  .html-edge {
    position: absolute;
    width: max-content;
    transform: translate(-50%, -50%);
  }
  .html-panel {
    position: absolute;
    margin: 0.75rem;
  }
  .html-panel slot::slotted(*) {
    pointer-events: auto;
  }
  .html-panel.top-left {
    left: 0;
    top: 0;
  }
  .html-panel.top-right {
    right: 0;
    top: 0;
    /* Stays clear of the "View only" badge. */
    margin-top: 2.5rem;
  }
  .html-panel.bottom-left {
    left: 0;
    bottom: 0;
  }
  .html-panel.bottom-right {
    right: 0;
    bottom: 0;
  }
  .diagram-node[data-html] > .node-label,
  .diagram-connector[data-html] [part='connector-label'] {
    visibility: hidden;
  }
`;

/** Keys the drawn nodes and connectors by id, for diagrams whose data changes live. */
export function renderKeyed<T extends { id: string }>(
  items: T[],
  draw: (item: T, index: number) => unknown,
) {
  return repeat(items, (item) => item.id, draw);
}

const PANELS = ['top-left', 'top-right', 'bottom-left', 'bottom-right'];

/** Lists the slot names the light-DOM children of the diagram ask for. */
function getSlotNames(host: HTMLElement): Set<string> {
  return new Set(
    [...host.children].map((child) => child.getAttribute('slot') ?? ''),
  );
}

/** Places the slot of one node over its box. */
function renderNodeSlot(node: DiagramNode) {
  const turn = node.rotation ? `;transform:rotate(${node.rotation}deg)` : '';
  return html`<div
    class="html-node"
    style=${`left:${node.x}px;top:${node.y}px;width:${node.width}px;height:${node.height}px${turn}`}
  >
    <slot name=${`node:${node.id}`}></slot>
  </div>`;
}

/** Room kept between the HTML of a connection and a box. */
const CLEARANCE = 12;
const FRACTIONS = [0.5, 0.35, 0.65, 0.2, 0.8, 0.1, 0.9];

/** The middle of a route or, when a box covers it, the nearest point that is free. */
function computeEdgePlace(host: DiagramHost, route: DiagramRoute) {
  const isFree = ({ x, y }: { x: number; y: number }) =>
    host.model.nodes.every(
      (node) =>
        x < node.x - CLEARANCE ||
        x > node.x + node.width + CLEARANCE ||
        y < node.y - CLEARANCE ||
        y > node.y + node.height + CLEARANCE,
    );
  const places = FRACTIONS.map((fraction) =>
    getDiagramPointAlongRoute(route, fraction),
  );
  return places.find(isFree) ?? places[0]!;
}

/** Places the slot of one connector on a free point of its route. */
function renderEdgeSlot(host: DiagramHost, connector: DiagramConnector) {
  const route = host.getConnectorRoute(connector.id);
  if (!route) return nothing;
  const at = computeEdgePlace(host, route);
  return html`<div class="html-edge" style=${`left:${at.x}px;top:${at.y}px`}>
    <slot name=${`edge:${connector.id}`}></slot>
  </div>`;
}

/** Writes the connections as text, the alternative to the drawn lines. */
function renderTextAlternative(
  host: DiagramHost,
  connectors: DiagramConnector[],
) {
  const name = (id: string) => {
    const node = host.model.getNode(id);
    return node ? nodeLabel(node) : id;
  };
  return html`<ul
    class="sr-only html-connections"
    aria-label=${host.extras.t('overlay.connections')}
  >
    ${repeat(
      connectors,
      (connector) => connector.id,
      (connector) => {
        const label = connector.labels?.[0]?.text;
        const ends = `${name(connector.source.nodeId)} → ${name(connector.target.nodeId)}`;
        return html`<li>${label ? `${ends}: ${label}` : ends}</li>`;
      },
    )}
  </ul>`;
}

/** Whether an element scrolls its own content, and whether it can go further. */
function getScrollState(element: Element, event: WheelEvent): 'none' | 'moves' | 'ended' {
  const style = getComputedStyle(element);
  const axes = [
    [event.deltaY, style.overflowY, element.scrollTop, element.scrollHeight - element.clientHeight],
    [event.deltaX, style.overflowX, element.scrollLeft, element.scrollWidth - element.clientWidth],
  ] as const;
  let state: 'none' | 'ended' = 'none';
  for (const [delta, overflow, position, room] of axes) {
    if (!delta || room < 1 || !/auto|scroll/.test(overflow)) continue;
    if (delta < 0 ? position > 0 : position < room - 1) return 'moves';
    state = 'ended';
  }
  return state;
}

/** Zooms or pans with the wheel over the HTML of a node, unless it scrolls itself. */
function handleNodeWheel(host: DiagramHost, event: WheelEvent): void {
  const path = event.composedPath();
  const end = path.findIndex((target) => target instanceof Element && target.classList.contains('html-node'));
  if (end < 0) return;
  // Pinch on a trackpad arrives with `ctrlKey` and always zooms.
  for (const target of event.ctrlKey ? [] : path.slice(0, end + 1)) {
    if (!(target instanceof Element)) continue;
    const state = getScrollState(target, event);
    if (state === 'moves') return;
    if (state === 'ended') return event.preventDefault();
  }
  host.handleWheel(event);
}

/** Renders the HTML layer over the surface and the text alternative. */
export function render(
  element: WarDiagram,
  nodes: DiagramNode[],
  connectors: DiagramConnector[],
) {
  const host = element as unknown as DiagramHost;
  const names = getSlotNames(element);
  const { x, y, zoom, height } = host.viewport;
  return html`<div class="html-anchor">
      <div class="html-layer" style=${`height:${height}px`} @wheel=${(event: WheelEvent) => handleNodeWheel(host, event)}>
        <div
          class=${`html-world${host.animationEnabled ? ' animate' : ''}`}
          style=${`transform:translate(${x}px,${y}px) scale(${zoom});--war-diagram-motion-duration:${host.motionDuration}ms;--war-diagram-motion-easing:${host.motionEasing}`}
        >
          ${repeat(
            nodes.filter((node) => names.has(`node:${node.id}`)),
            (node) => node.id,
            renderNodeSlot,
          )}
          ${repeat(
            connectors.filter((c) => names.has(`edge:${c.id}`)),
            (c) => c.id,
            (c) => renderEdgeSlot(host, c),
          )}
        </div>
        ${PANELS.map((corner) => (names.has(`panel-${corner}`) ? html`<div class=${`html-panel ${corner}`}><slot name=${`panel-${corner}`}></slot></div>` : nothing))}
      </div>
    </div>
    ${renderTextAlternative(host, connectors)}`;
}

/** Marks the drawn items that have HTML, so their own SVG label stays out of sight. */
function setFilledItems(element: WarDiagram): void {
  const names = getSlotNames(element);
  const items = element.shadowRoot?.querySelectorAll(
    '.diagram-node[data-node-id], .diagram-connector[data-connector-id]',
  );
  for (const item of items ?? []) {
    const node = item.getAttribute('data-node-id');
    const name =
      node === null
        ? `edge:${item.getAttribute('data-connector-id')}`
        : `node:${node}`;
    item.toggleAttribute('data-html', names.has(name));
  }
}

/** Redraws when slotted children come and go, and marks what they cover. */
export function createController(host: never): WarFeatureController {
  const element = host as WarDiagram;
  const observer = new MutationObserver((changes) => {
    // Changes inside a slotted child (live text, a React update) need no redraw.
    if (
      changes.some(
        (c) =>
          (c.type === 'attributes' ? c.target.parentNode : c.target) ===
          element,
      )
    )
      element.requestUpdate();
  });
  const watch = () =>
    observer.observe(element, {
      childList: true,
      subtree: true,
      attributeFilter: ['slot'],
    });
  return {
    hostConnected: watch,
    hostDisconnected: () => observer.disconnect(),
    hostUpdated: () => setFilledItems(element),
  };
}
