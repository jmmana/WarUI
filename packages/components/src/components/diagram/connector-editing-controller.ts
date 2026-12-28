/**
 * Pointer and keyboard editing of connector waypoints. It listens on the
 * shadow root and draws its handles there, so the diagram core carries none
 * of this.
 */
import { diagramAddWaypoint, diagramRemoveWaypoint } from '@warlockcode/warui-core/diagram/edge-tools';
import type { DiagramConnector, DiagramPoint } from '@warlockcode/warui-core/diagram/model';
import { css, render, svg } from 'lit';
import type { WarFeatureController } from '../../base/features.js';
import {
  getBorderPlace,
  getEndKeyPlace,
  getMovedEnd,
  renderEndHandles,
  type ConnectorEnd,
} from './connector-ends.js';
import type { DiagramHost } from './diagram-host.js';

export const styles = css`
  .war-waypoint,
  .war-end,
  .war-reset-path {
    fill: var(--war-diagram-color-surface, Canvas);
    stroke: var(--war-diagram-selection, Highlight);
    stroke-width: 2px;
    cursor: move;
    touch-action: none;
  }
  .war-reset-path {
    cursor: pointer;
  }
  .war-reset-path-label {
    fill: var(--war-diagram-color-on-surface, CanvasText);
    font-size: 11px;
    pointer-events: none;
  }
  .war-waypoint:focus-visible,
  .war-end:focus-visible,
  .war-reset-path:focus-visible {
    stroke-width: 4px;
  }
`;

const STEPS: Record<string, DiagramPoint> = {
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
};

interface Drag {
  id: string;
  pointerId: number;
  x: number;
  y: number;
  /** Waypoint being moved; undefined until a new one is inserted. */
  index: number | undefined;
  moved: boolean;
  /** Set while an end slides along its node. */
  end?: ConnectorEnd;
}

const getConnector = (host: DiagramHost, id: string) => host.model.connectors.find((c) => c.id === id);

/** Swaps one connector, keeping the drawing order. */
function setConnector(host: DiagramHost, next: DiagramConnector) {
  const all = host.model.connectors.map((c) => (c.id === next.id ? next : c));
  for (const c of all) host.model.removeConnector(c.id);
  for (const c of all) host.model.addConnector(c);
  host.requestUpdate();
}

/** Stores new waypoints, records history once per gesture and tells the page. */
export function updateWaypoints(host: DiagramHost, connector: DiagramConnector, points: DiagramPoint[], record = true) {
  if (record) host.setSnapshot();
  const next = { ...connector, points };
  if (!points.length) delete (next as DiagramConnector).points;
  setConnector(host, next);
  if (record) host.emit('connector-route-change', { id: connector.id, points });
}

/** Inserts a waypoint where the route passes closest to `at`; returns its index. */
function createWaypoint(host: DiagramHost, id: string, at: DiagramPoint): number | undefined {
  const connector = getConnector(host, id);
  const route = host.getConnectorRoute(id);
  if (!connector || !route) return undefined;
  const full = [route.points[0]!, ...(connector.points ?? []), route.points.at(-1)!];
  const added = diagramAddWaypoint(full, at);
  host.setSnapshot();
  updateWaypoints(host, connector, added.points, false);
  return added.index;
}

class ConnectorEditing implements WarFeatureController {
  #drag: Drag | undefined;
  #layer: SVGGElement | undefined;
  #isListening = false;

  constructor(private readonly host: DiagramHost) {}

  hostConnected() {
    this.#syncListeners();
  }

  // Lit's own controller hook: the diagram's `updated` does not forward to features.
  hostUpdated() {
    this.#syncListeners();
    this.#renderLayer();
  }

  #syncListeners() {
    const root = this.host.shadowRoot;
    if (!root || this.#isListening) return;
    this.#isListening = true;
    // Capture phase: a gesture on a connector must not also pan the diagram.
    for (const type of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'keydown', 'dblclick'])
      root.addEventListener(type, this, true);
  }

  handleEvent(event: Event) {
    if (!this.host.connectorEditing || this.host.readOnly) return;
    if (event.type === 'keydown') this.#handleKey(event as KeyboardEvent);
    else if (event.type === 'dblclick') this.#handleDoubleClick(event as MouseEvent);
    else if (event.type === 'pointerdown') this.#handlePointerDown(event as PointerEvent);
    else if (event.type === 'pointermove') this.#handlePointerMove(event as PointerEvent);
    else this.#handlePointerUp(event as PointerEvent);
  }

  #handlePointerDown(event: PointerEvent) {
    const target = event.target as Element;
    if (event.button !== 0) return;
    if (target.closest('.war-reset-path')) return event.stopPropagation();
    const end = target.closest('.war-end');
    const handle = end ?? target.closest('.war-waypoint');
    const id = (handle ?? target.closest('.diagram-connector'))?.getAttribute('data-connector-id');
    if (!id) return;
    event.stopPropagation();
    const index = handle && !end ? Number(handle.getAttribute('data-waypoint')) : undefined;
    this.#drag = { id, index, pointerId: event.pointerId, x: event.clientX, y: event.clientY, moved: false, end: (end?.getAttribute('data-end') ?? undefined) as ConnectorEnd | undefined };
  }

  #handlePointerMove(event: PointerEvent) {
    const drag = this.#drag;
    if (!drag || drag.pointerId !== event.pointerId) return;
    event.stopPropagation();
    if (!drag.moved && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 4) return;
    const at = this.host.clientToModel({ x: event.clientX, y: event.clientY });
    if (!at) return;
    if (!drag.moved) {
      drag.moved = true;
      (event.target as Element).closest('svg')?.setPointerCapture?.(event.pointerId);
      if (!drag.end && drag.index === undefined) drag.index = createWaypoint(this.host, drag.id, at);
      else this.host.setSnapshot();
    }
    if (drag.end) this.#updateEnd(drag.id, drag.end, at);
    else this.#updateWaypoint(drag.id, drag.index!, at);
  }

  #updateEnd(id: string, end: ConnectorEnd, at: DiagramPoint) {
    const connector = getConnector(this.host, id);
    const node = connector && this.host.model.getNode(connector[end].nodeId);
    if (node) setConnector(this.host, getMovedEnd(connector, end, getBorderPlace(node, at)));
  }

  #emitRoute(id: string) {
    const connector = getConnector(this.host, id);
    if (!connector) return;
    const { points = [], source, target } = connector;
    this.host.emit('connector-route-change', { id, points, source, target });
  }

  #updateWaypoint(id: string, index: number, at: DiagramPoint) {
    const connector = getConnector(this.host, id);
    if (!connector?.points?.[index]) return;
    const points = connector.points.map((p, i) => (i === index ? { x: Math.round(at.x), y: Math.round(at.y) } : p));
    updateWaypoints(this.host, connector, points, false);
  }

  #handlePointerUp(event: PointerEvent) {
    const drag = this.#drag;
    if (!drag || drag.pointerId !== event.pointerId) return;
    this.#drag = undefined;
    // Without movement it was a click: the connector selects itself.
    if (!drag.moved) return;
    event.stopPropagation();
    this.host.pointerSelectedAt = event.timeStamp;
    this.#emitRoute(drag.id);
  }

  #handleDoubleClick(event: MouseEvent) {
    const handle = (event.target as Element).closest('.war-waypoint');
    if (!handle) return;
    event.stopPropagation();
    this.#handleRemove(handle);
  }

  #handleRemove(handle: Element) {
    const connector = getConnector(this.host, handle.getAttribute('data-connector-id') ?? '');
    if (!connector?.points) return;
    updateWaypoints(this.host, connector, diagramRemoveWaypoint(connector.points, Number(handle.getAttribute('data-waypoint'))));
  }

  #handleKey(event: KeyboardEvent) {
    const target = event.target as Element;
    const id = target.getAttribute('data-connector-id');
    const connector = id ? getConnector(this.host, id) : undefined;
    if (!connector || event.ctrlKey || event.metaKey || event.altKey) return;
    const key = event.key.toLowerCase();
    if (target.matches('.war-end')) {
      const end = target.getAttribute('data-end') as ConnectorEnd;
      const place = getEndKeyPlace(this.host, connector, end, event);
      if (!place) return;
      this.host.setSnapshot();
      setConnector(this.host, getMovedEnd(connector, end, place));
      this.#emitRoute(connector.id);
    } else if (target.matches('.war-waypoint')) this.#handleWaypointKey(event, target, connector);
    else if (target.matches('.war-reset-path') ? key === 'enter' || key === ' ' : key === 'r') {
      updateWaypoints(this.host, connector, []);
    } else if (key === 'w' && target.matches('.diagram-connector')) this.#createMiddleWaypoint(connector.id);
    else return;
    event.preventDefault();
    event.stopPropagation();
  }

  #handleWaypointKey(event: KeyboardEvent, handle: Element, connector: DiagramConnector) {
    const index = Number(handle.getAttribute('data-waypoint'));
    const point = connector.points?.[index];
    const step = STEPS[event.key];
    if (event.key === 'Delete' || event.key === 'Backspace') this.#handleRemove(handle);
    else if (step && point) {
      const size = event.shiftKey ? 1 : 10;
      const points = connector.points!.map((p, i) => (i === index ? { x: p.x + step.x * size, y: p.y + step.y * size } : p));
      updateWaypoints(this.host, connector, points);
    }
  }

  #createMiddleWaypoint(id: string) {
    const route = this.host.getConnectorRoute(id);
    if (!route) return;
    const a = route.points[Math.floor((route.points.length - 1) / 2)]!;
    const b = route.points[Math.ceil((route.points.length - 1) / 2) || 1]!;
    const at = a === b ? a : { x: Math.round((a.x + b.x) / 2), y: Math.round((a.y + b.y) / 2) };
    if (createWaypoint(this.host, id, at) !== undefined)
      this.host.emit('connector-route-change', { id, points: getConnector(this.host, id)?.points ?? [] });
  }

  /** Draws the handles of the selected connectors and of those with waypoints. */
  #renderLayer() {
    const viewport = this.host.shadowRoot?.querySelector('.viewport-group');
    const editable = this.host.connectorEditing && !this.host.readOnly;
    const shown = editable
      ? this.host.model.connectors.filter((c) => this.host.selectedConnectorIds.includes(c.id) || c.points?.length)
      : [];
    if (!viewport || (!shown.length && !this.#layer)) return;
    if (this.#layer?.parentNode !== viewport) {
      this.#layer = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      this.#layer.classList.add('war-routing');
      viewport.append(this.#layer);
    }
    render(svg`${shown.map((c) => this.#renderHandles(c))}`, this.#layer);
    this.#updateResetSizes();
  }

  /** Fits each reset button to its text, whose length depends on the language. */
  #updateResetSizes() {
    for (const rect of this.#layer?.querySelectorAll('.war-reset-path') ?? []) {
      const text = rect.nextElementSibling as SVGTextElement;
      const length = text.getComputedTextLength?.() || (text.textContent?.length ?? 0) * 6;
      rect.setAttribute('width', String(Math.ceil(length) + 12));
    }
  }

  #renderHandles(connector: DiagramConnector) {
    const points = connector.points ?? [];
    const first = points[0];
    const selected = this.host.selectedConnectorIds.includes(connector.id);
    return svg`${points.map(
      (p, index) => svg`<circle class="war-waypoint" part="waypoint" cx=${p.x} cy=${p.y} r="6" tabindex="0" role="button"
        aria-label=${this.host.extras.t('waypoint.label', { index: index + 1, connector: connector.id })}
        data-connector-id=${connector.id} data-waypoint=${index}></circle>`,
    )}${selected ? renderEndHandles(this.host, connector) : ''}${
      selected && first && this.host.resetPathButton ? this.#renderReset(connector, first) : ''
    }`;
  }

  #renderReset(connector: DiagramConnector, first: DiagramPoint) {
    const text = this.host.extras.t('waypoint.reset');
    return svg`<rect class="war-reset-path" part="reset-path" x=${first.x + 10} y=${first.y - 26} height="18" rx="4" tabindex="0" role="button" aria-label=${text} data-connector-id=${connector.id}
      @click=${() => updateWaypoints(this.host, connector, [])}></rect><text class="war-reset-path-label" part="reset-path-label" x=${first.x + 16} y=${first.y - 13}>${text}</text>`;
  }
}

/** Creates the editing behaviour of one diagram. */
export function createController(host: never): WarFeatureController {
  return new ConnectorEditing(host as DiagramHost);
}
