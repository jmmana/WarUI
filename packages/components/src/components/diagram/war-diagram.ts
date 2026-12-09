import { css, html, svg } from 'lit';
import {
  assertDiagramViewport,
  calculateDiagramEdgePan,
  constrainDiagramViewport,
  createDiagramViewportHistory,
  createDiagramModel,
  createDiagramViewport,
  ER_NODE_TYPE,
  ER_HEADER_HEIGHT,
  ER_ROW_HEIGHT,
  createErRelationship,
  erCardinalityOf,
  erColumnsOf,
  erMarkerShape,
  erMarkerTransform,
  erPortPoint,
  erPortSide,
  refreshErTableNode,
  routeErRelationship,
  validateErRelationship,
  type ErRouting,
  ensureDiagramRectVisible,
  getDiagramContentBounds,
  getDiagramVisibleNodes,
  diagramModelToScreen,
  diagramScreenToModel,
  fitDiagramViewportToRect,
  fitDiagramViewportToSelection,
  getDiagramVisibleRect,
  panDiagramViewport,
  resizeDiagramViewport,
  zoomDiagramViewportAt,
  type DiagramConnector,
  type DiagramModel,
  type DiagramNode,
  type DiagramPoint,
  type DiagramRect,
  type DiagramViewportState,
} from '@warlockcode/warui-core';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';

function badgeWidth(text: string): number {
  return 10 + text.length * 6;
}

function badgeOffset(tags: readonly string[], index: number): number {
  return tags.slice(0, index).reduce((sum, t) => sum + badgeWidth(t) + 3, 0);
}

function nodeLabel(node: DiagramNode): string {
  const label = node.data?.label;
  return typeof label === 'string' ? label : node.id;
}

/**
 * Accessible SVG diagram surface backed by the framework-free DiagramModel.
 * @tag war-diagram
 * @fires {CustomEvent<{previous: DiagramViewportState, viewport: DiagramViewportState}>} war-viewport-change - The viewport changed.
 * @fires {CustomEvent<{ids: string[]}>} war-selection-change - The selected node IDs changed.
 * @csspart surface - The interactive diagram surface.
 * @csspart node - A rendered node.
 */
export class WarDiagram extends WarElement {
  static override properties = {
    model: { attribute: false },
    viewport: { attribute: false, state: true },
    selectedIds: { attribute: false, state: true },
    minZoom: { type: Number, attribute: 'min-zoom' },
    maxZoom: { type: Number, attribute: 'max-zoom' },
    label: {},
    background: {},
    canvasMode: { attribute: 'canvas-mode' },
    canvasWidth: { type: Number, attribute: 'canvas-width' },
    canvasHeight: { type: Number, attribute: 'canvas-height' },
    panEnabled: { type: Boolean, attribute: 'pan-enabled' },
    panTriggers: { attribute: false },
    panBoundsMode: { attribute: 'pan-bounds-mode' },
    panBoundsSlack: { type: Number, attribute: 'pan-bounds-slack' },
    showScrollbars: { type: Boolean, attribute: 'show-scrollbars' },
    virtualizationEnabled: { type: Boolean, attribute: 'virtualization' },
    virtualizationBuffer: { type: Number, attribute: 'virtualization-buffer' },
    wheelZoomSensitivity: { type: Number, attribute: 'wheel-zoom-sensitivity' },
    adaptiveGrid: { type: Boolean, attribute: 'adaptive-grid' },
    zoomStep: { type: Number, attribute: 'zoom-step' },
    zoomPresets: { attribute: false },
    pageWidth: { type: Number, attribute: 'page-width' },
    pageHeight: { type: Number, attribute: 'page-height' },
    autoExpandPages: { type: Boolean, attribute: 'auto-expand-pages' },
    clampNodesToCanvas: { type: Boolean, attribute: 'clamp-nodes-to-canvas' },
    showMinimap: { type: Boolean, attribute: 'minimap' },
    autoPanEnabled: { type: Boolean, attribute: 'auto-pan' },
    autoPanEdgeSize: { type: Number, attribute: 'auto-pan-edge-size' },
    autoPanMaxSpeed: { type: Number, attribute: 'auto-pan-max-speed' },
    touchOneFingerAction: { attribute: 'touch-one-finger-action' },
    touchInertia: { type: Boolean, attribute: 'touch-inertia' },
    touchInertiaFriction: { type: Number, attribute: 'touch-inertia-friction' },
    motionPolicy: { attribute: 'motion-policy' },
    motionDuration: { type: Number, attribute: 'motion-duration' },
    motionEasing: { attribute: 'motion-easing' },
    relationshipRouting: { attribute: 'relationship-routing' },
    allowSelfReference: { type: Boolean, attribute: 'allow-self-reference' },
    connectPreview: { state: true },
    animationEnabled: { state: true },
  };

  static override styles = [
    WarElement.styles,
    css`
      :host {
        display: block;
        min-inline-size: 16rem;
        min-block-size: 12rem;
        color: var(--war-color-on-surface);
      }
      .frame {
        position: relative;
        display: flex;
        flex-direction: column;
        inline-size: 100%;
        block-size: 100%;
        min-block-size: inherit;
        border: 1px solid var(--war-color-border-subtle);
        border-radius: var(--war-radius-medium);
        overflow: hidden;
        background: var(--war-color-surface);
      }
      .toolbar {
        display: flex;
        align-items: center;
        gap: 0.375rem;
        padding: 0.375rem;
        border-block-end: 1px solid var(--war-color-border-subtle);
      }
      .toolbar button {
        min-inline-size: 2rem;
        min-block-size: 2rem;
        border: 1px solid var(--war-color-border-subtle);
        border-radius: var(--war-radius-small);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        font: inherit;
        cursor: pointer;
      }
      .toolbar button:hover {
        background: var(--war-color-primary-container);
      }
      .zoom-readout {
        min-inline-size: 3.5rem;
        text-align: center;
        font-variant-numeric: tabular-nums;
      }
      .zoom-value {
        inline-size: 4.5rem;
        min-block-size: 2rem;
        border: 1px solid var(--war-color-border-subtle);
        border-radius: var(--war-radius-small);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        text-align: center;
        font: inherit;
      }
      .scrollbars {
        display: flex;
        align-items: center;
        gap: 0.375rem;
        padding: 0.25rem 0.5rem;
        border-block-start: 1px solid var(--war-color-border-subtle);
      }
      .scrollbars input[type='range'] {
        min-inline-size: 0;
        accent-color: var(--war-color-primary);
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
        border: 1px solid var(--war-color-border-subtle);
        border-radius: var(--war-radius-small);
        background: var(--war-color-surface);
        cursor: crosshair;
      }
      .minimap svg {
        inline-size: 100%;
        block-size: 100%;
        touch-action: none;
      }
      .minimap-node {
        fill: var(--war-color-primary-container);
        stroke: var(--war-color-primary);
        stroke-width: 0.75;
      }
      .minimap-viewport {
        fill: var(--war-color-surface);
        fill-opacity: 0.35;
        stroke: var(--war-color-focus-ring);
        stroke-width: 1.5;
      }
      .viewport-group {
        transform-box: view-box;
        transform-origin: 0 0;
      }
      .viewport-group.animate {
        transition: transform var(--war-diagram-motion-duration, 250ms)
          var(--war-diagram-motion-easing, ease-out);
      }
      svg {
        display: block;
        flex: 1 1 auto;
        inline-size: 100%;
        min-block-size: 0;
        touch-action: none;
        background-color: var(--war-color-surface);
        background-image: radial-gradient(
          var(--war-color-border-subtle) 1px,
          var(--war-color-surface) 1px
        );
        background-size: 1.25rem 1.25rem;
        cursor: grab;
      }
      svg:active {
        cursor: grabbing;
      }
      .page {
        fill: var(--war-color-surface);
        stroke: var(--war-color-border-subtle);
        stroke-width: 1;
      }
      .connector {
        stroke: var(--war-color-on-surface);
        stroke-width: 2;
      }
      .node {
        fill: var(--war-color-primary-container);
        stroke: var(--war-color-primary);
        stroke-width: 2;
      }
      .er-table {
        fill: var(--war-color-surface);
        stroke: var(--war-color-border);
        stroke-width: 1.5;
      }
      .er-table.selected {
        stroke: var(--war-color-focus-ring);
        stroke-width: 3;
      }
      .er-header {
        fill: var(--war-color-primary);
      }
      .er-title {
        fill: var(--war-color-on-primary);
        font: 600 14px var(--war-font-family);
        dominant-baseline: middle;
        pointer-events: none;
      }
      .er-cell {
        fill: var(--war-color-on-surface);
        font: 13px var(--war-font-family);
        dominant-baseline: middle;
        pointer-events: none;
      }
      .er-type {
        fill: var(--war-color-on-surface);
        font: 12px var(--war-font-family);
        dominant-baseline: middle;
        text-anchor: end;
        opacity: 0.7;
        pointer-events: none;
      }
      .er-row-line {
        stroke: var(--war-color-border-subtle);
      }
      .er-badge {
        fill: var(--war-color-primary-container);
        stroke: var(--war-color-primary);
      }
      .er-badge-text {
        fill: var(--war-color-on-primary-container);
        font: 600 9px var(--war-font-family);
        text-anchor: middle;
        dominant-baseline: middle;
        pointer-events: none;
      }
      .er-port {
        fill: var(--war-color-surface);
        stroke: var(--war-color-primary);
        stroke-width: 1.5;
        opacity: 0.35;
        cursor: crosshair;
      }
      .diagram-node:hover .er-port,
      .diagram-node:focus-within .er-port,
      .er-port.target,
      .connecting .er-port {
        opacity: 1;
      }
      .er-port.target {
        fill: var(--war-color-success);
      }
      .er-resize {
        fill: transparent;
        cursor: ew-resize;
      }
      .er-edge {
        fill: none;
        stroke: var(--war-color-on-surface);
        stroke-width: 2;
      }
      .er-edge-hit {
        fill: none;
        stroke: transparent;
        stroke-width: 12;
        cursor: pointer;
      }
      .er-marker {
        fill: none;
        stroke: var(--war-color-on-surface);
        stroke-width: 2;
      }
      .er-marker-circle {
        fill: var(--war-color-surface);
      }
      .er-preview {
        pointer-events: none;
        fill: none;
        stroke: var(--war-color-primary);
        stroke-width: 2;
        stroke-dasharray: 6 4;
      }
      .er-preview.invalid {
        stroke: var(--war-color-danger);
      }
      .er-label {
        fill: var(--war-color-on-surface);
        font: 12px var(--war-font-family);
        text-anchor: middle;
        paint-order: stroke;
        stroke: var(--war-color-surface);
        stroke-width: 4px;
      }
      .node.selected {
        stroke: var(--war-color-focus-ring);
        stroke-width: 3;
      }
      .node-label {
        fill: var(--war-color-on-surface);
        font: 14px var(--war-font-family);
        text-anchor: middle;
        dominant-baseline: middle;
        pointer-events: none;
      }
      .sr-only {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
        border: 0;
      }
    `,
  ];

  declare model: DiagramModel;
  declare viewport: DiagramViewportState;
  declare selectedIds: string[];
  declare minZoom: number;
  declare maxZoom: number;
  declare label: string;
  declare background: 'grid' | 'plain';
  declare canvasMode: 'bounded' | 'infinite';
  declare canvasWidth: number;
  declare canvasHeight: number;
  declare panEnabled: boolean;
  declare panTriggers: readonly (
    'empty-drag' | 'space-drag' | 'middle-drag' | 'right-drag'
  )[];
  declare panBoundsMode: 'none' | 'content' | 'pages';
  declare panBoundsSlack: number;
  declare showScrollbars: boolean;
  declare virtualizationEnabled: boolean;
  declare virtualizationBuffer: number;
  declare wheelZoomSensitivity: number;
  declare adaptiveGrid: boolean;
  declare zoomStep: number;
  declare zoomPresets: readonly number[];
  declare pageWidth: number;
  declare pageHeight: number;
  declare autoExpandPages: boolean;
  declare clampNodesToCanvas: boolean;
  declare showMinimap: boolean;
  declare autoPanEnabled: boolean;
  declare autoPanEdgeSize: number;
  declare autoPanMaxSpeed: number;
  declare touchOneFingerAction: 'pan' | 'select' | 'none';
  declare touchInertia: boolean;
  declare touchInertiaFriction: number;
  declare motionPolicy: 'system' | 'always' | 'never';
  declare motionDuration: number;
  declare motionEasing: string;
  declare relationshipRouting: 'orthogonal' | 'curved' | 'straight';
  declare allowSelfReference: boolean;
  declare private connectPreview:
    { from: DiagramPoint; to: DiagramPoint; valid: boolean } | undefined;
  declare private animationEnabled: boolean;
  private connecting:
    { nodeId: string; portId: string; pointerId: number } | undefined;
  private resizing:
    | { id: string; startX: number; startWidth: number; pointerId: number }
    | undefined;
  private relationshipCounter = 0;

  private pointer:
    { id: number; x: number; y: number; pointerType: string } | undefined;
  private readonly activePointers = new Map<
    number,
    { x: number; y: number; pointerType: string }
  >();
  private pinchStart:
    { distance: number; zoom: number; anchor: DiagramPoint } | undefined;
  private touchVelocity: DiagramPoint = { x: 0, y: 0 };
  private lastPointerMoveAt = 0;
  private inertiaFrame: number | undefined;
  private draggedNode:
    | { id: string; offset: DiagramPoint; start: DiagramPoint; moved: boolean }
    | undefined;
  private pointerSelectedAt = -Infinity;
  private minimapPointer = false;
  private animationTimer: ReturnType<typeof setTimeout> | undefined;
  private resizeObserver: ResizeObserver | undefined;
  private readonly viewportHistory = createDiagramViewportHistory();
  private spaceHeld = false;
  private surfaceMeasured = false;

  constructor() {
    super();
    this.model = createDiagramModel();
    this.viewport = createDiagramViewport(800, 480);
    this.selectedIds = [];
    this.minZoom = 0.1;
    this.maxZoom = 4;
    this.label = 'Diagram';
    this.background = 'grid';
    this.canvasMode = 'infinite';
    this.canvasWidth = 1200;
    this.canvasHeight = 800;
    this.panEnabled = true;
    this.panTriggers = ['empty-drag'];
    this.panBoundsMode = 'none';
    this.panBoundsSlack = 0;
    this.showScrollbars = true;
    this.virtualizationEnabled = false;
    this.virtualizationBuffer = 160;
    this.wheelZoomSensitivity = 0.002;
    this.adaptiveGrid = true;
    this.zoomStep = 0.2;
    this.zoomPresets = [0.25, 0.5, 1, 1.5, 2, 3, 4];
    this.pageWidth = 1200;
    this.pageHeight = 800;
    this.autoExpandPages = false;
    this.clampNodesToCanvas = false;
    this.showMinimap = false;
    this.autoPanEnabled = false;
    this.autoPanEdgeSize = 32;
    this.autoPanMaxSpeed = 12;
    this.touchOneFingerAction = 'pan';
    this.touchInertia = false;
    this.touchInertiaFriction = 0.12;
    this.motionPolicy = 'system';
    this.motionDuration = 250;
    this.motionEasing = 'ease-out';
    this.relationshipRouting = 'orthogonal';
    this.allowSelfReference = false;
    this.animationEnabled = false;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    // A custom element constructor must not add attributes (createElement
    // throws otherwise), so the default tab stop is set here and never
    // replaces one the application provided.
    if (!this.hasAttribute('tabindex')) this.tabIndex = 0;
    void this.updateComplete.then(() => this.observeSurface());
  }

  /**
   * Keeps the viewport size equal to the drawn surface, so pointer positions
   * map to model coordinates exactly. The first measurement only sets the
   * size; later ones keep the model point at the centre in place.
   */
  private observeSurface(): void {
    const surface = this.shadowRoot?.querySelector('svg[part="surface"]');
    if (!surface || !this.isConnected || this.resizeObserver) return;
    if (typeof ResizeObserver === 'undefined') return;
    this.resizeObserver = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (!rect || rect.width <= 0 || rect.height <= 0) return;
      if (
        rect.width === this.viewport.width &&
        rect.height === this.viewport.height
      )
        return;
      this.setViewport(
        this.surfaceMeasured
          ? resizeDiagramViewport(this.viewport, rect.width, rect.height)
          : { ...this.viewport, width: rect.width, height: rect.height },
      );
      this.surfaceMeasured = true;
    });
    this.resizeObserver.observe(surface);
  }

  override disconnectedCallback(): void {
    this.resizeObserver?.disconnect();
    this.resizeObserver = undefined;
    this.pointer = undefined;
    this.draggedNode = undefined;
    if (this.animationTimer) clearTimeout(this.animationTimer);
    this.animationTimer = undefined;
    if (this.inertiaFrame !== undefined)
      this.ownerDocument.defaultView?.cancelAnimationFrame(this.inertiaFrame);
    this.inertiaFrame = undefined;
    this.activePointers.clear();
    super.disconnectedCallback();
  }

  get canNavigateBack(): boolean {
    return this.viewportHistory.canGoBack;
  }

  get canNavigateForward(): boolean {
    return this.viewportHistory.canGoForward;
  }

  getContentBounds(): DiagramRect | null {
    return getDiagramContentBounds(this.model.nodes);
  }

  clientToModel(point: DiagramPoint): DiagramPoint | null {
    const surface = this.shadowRoot?.querySelector('svg');
    if (!surface) return null;
    const bounds = surface.getBoundingClientRect();
    return diagramScreenToModel(this.viewport, {
      x: point.x - bounds.left,
      y: point.y - bounds.top,
    });
  }

  modelToClient(point: DiagramPoint): DiagramPoint | null {
    const surface = this.shadowRoot?.querySelector('svg');
    if (!surface) return null;
    const bounds = surface.getBoundingClientRect();
    const screen = diagramModelToScreen(this.viewport, point);
    return { x: screen.x + bounds.left, y: screen.y + bounds.top };
  }

  ensureVisible(id: string, margin = 16): boolean {
    const node = this.model.getNode(id);
    if (!node) return false;
    this.setViewport(ensureDiagramRectVisible(this.viewport, node, margin), {
      animate: true,
    });
    return true;
  }

  navigateBack(): boolean {
    const viewport = this.viewportHistory.back();
    if (!viewport) return false;
    this.setViewport(viewport, { animate: true });
    return true;
  }

  navigateForward(): boolean {
    const viewport = this.viewportHistory.forward();
    if (!viewport) return false;
    this.setViewport(viewport, { animate: true });
    return true;
  }

  setViewport(
    viewport: DiagramViewportState,
    options: {
      recordHistory?: boolean;
      animate?: boolean;
      forceMotion?: boolean;
    } = {},
  ): void {
    assertDiagramViewport(viewport);
    const previous = this.viewport;
    let next = { ...viewport };
    if (this.panBoundsMode !== 'none') {
      const bounds =
        this.panBoundsMode === 'pages'
          ? { x: 0, y: 0, width: this.canvasWidth, height: this.canvasHeight }
          : this.getContentBounds();
      if (bounds)
        next = constrainDiagramViewport(next, bounds, this.panBoundsSlack);
    }
    if (options.recordHistory) {
      this.viewportHistory.record(previous);
      this.viewportHistory.record(next);
    }
    const reducedMotion =
      this.ownerDocument.defaultView?.matchMedia?.(
        '(prefers-reduced-motion: reduce)',
      ).matches ?? false;
    const canAnimate =
      this.motionDuration > 0 &&
      (this.motionPolicy === 'always' ||
        (this.motionPolicy === 'system' && !reducedMotion) ||
        (this.motionPolicy === 'never' && options.forceMotion === true));
    this.animationEnabled = options.animate === true && canAnimate;
    if (this.animationTimer) clearTimeout(this.animationTimer);
    this.animationTimer = this.animationEnabled
      ? setTimeout(() => {
          this.animationEnabled = false;
        }, this.motionDuration)
      : undefined;
    this.viewport = next;
    this.emit('viewport-change', { previous, viewport: next });
  }

  panBy(deltaX: number, deltaY: number): void {
    this.setViewport(
      panDiagramViewport(this.viewport, { x: deltaX, y: deltaY }),
    );
  }

  zoomAt(
    zoom: number,
    x = this.viewport.width / 2,
    y = this.viewport.height / 2,
  ): void {
    this.setViewport(
      zoomDiagramViewportAt(
        this.viewport,
        zoom,
        { x, y },
        { minZoom: this.minZoom, maxZoom: this.maxZoom },
      ),
    );
  }

  zoomIn(): void {
    this.zoomAt(this.viewport.zoom * (1 + this.zoomStep));
  }

  zoomOut(): void {
    this.zoomAt(this.viewport.zoom / (1 + this.zoomStep));
  }

  fitToContent(): void {
    const bounds = this.getContentBounds();
    if (bounds)
      this.setViewport(
        fitDiagramViewportToRect(this.viewport, bounds, {
          padding: 32,
          minZoom: this.minZoom,
          maxZoom: this.maxZoom,
        }),
        { recordHistory: true, animate: true },
      );
  }

  fitToSelection(): void {
    const nodes = this.selectedIds
      .map((id) => this.model.getNode(id))
      .filter((node): node is DiagramNode => node !== undefined);
    this.setViewport(
      fitDiagramViewportToSelection(this.viewport, nodes, {
        padding: 32,
        minZoom: this.minZoom,
        maxZoom: this.maxZoom,
      }),
      { recordHistory: true, animate: true },
    );
  }

  addNode(node: DiagramNode): void {
    this.model.addNode(node);
    this.requestUpdate();
  }

  private getPageBounds(): DiagramRect {
    if (!this.autoExpandPages)
      return { x: 0, y: 0, width: this.canvasWidth, height: this.canvasHeight };
    const bounds = this.getContentBounds();
    const width =
      Number.isFinite(this.pageWidth) && this.pageWidth > 0
        ? this.pageWidth
        : 1200;
    const height =
      Number.isFinite(this.pageHeight) && this.pageHeight > 0
        ? this.pageHeight
        : 800;
    const columns = Math.min(
      100,
      Math.max(
        1,
        Math.ceil(
          Math.max(this.canvasWidth, (bounds?.x ?? 0) + (bounds?.width ?? 0)) /
            width,
        ),
      ),
    );
    const rows = Math.min(
      100,
      Math.max(
        1,
        Math.ceil(
          Math.max(
            this.canvasHeight,
            (bounds?.y ?? 0) + (bounds?.height ?? 0),
          ) / height,
        ),
      ),
    );
    return { x: 0, y: 0, width: columns * width, height: rows * height };
  }

  private onPointerDown = (event: PointerEvent): void => {
    const view = this.ownerDocument.defaultView;
    if (this.inertiaFrame !== undefined)
      view?.cancelAnimationFrame(this.inertiaFrame);
    this.inertiaFrame = undefined;
    this.touchVelocity = { x: 0, y: 0 };
    if (event.pointerType === 'touch') {
      this.activePointers.set(event.pointerId, {
        x: event.clientX,
        y: event.clientY,
        pointerType: event.pointerType,
      });
      if (this.activePointers.size >= 2) {
        const [first, second] = [...this.activePointers.values()];
        if (!first || !second) return;
        const surface = event.currentTarget as SVGSVGElement;
        const dx = second.x - first.x;
        const dy = second.y - first.y;
        const center = {
          x: (first.x + second.x) / 2,
          y: (first.y + second.y) / 2,
        };
        const anchor = this.clientToModel(center);
        if (anchor) {
          this.pinchStart = {
            distance: Math.max(1, Math.hypot(dx, dy)),
            zoom: this.viewport.zoom,
            anchor,
          };
          this.pointer = undefined;
          this.draggedNode = undefined;
          try {
            surface.setPointerCapture?.(event.pointerId);
          } catch {
            // Some embedded and test DOMs do not implement pointer capture.
          }
          return;
        }
      }
    }
    const target = event.target as Element;
    const portEl = target.closest('.er-port');
    if (portEl && event.button === 0) {
      const nodeId = portEl
        .closest('.diagram-node')
        ?.getAttribute('data-node-id');
      const portId = portEl.getAttribute('data-port-id');
      const node = nodeId ? this.model.getNode(nodeId) : undefined;
      if (node && portId) {
        const from = erPortPoint(node, portId);
        this.connecting = {
          nodeId: node.id,
          portId,
          pointerId: event.pointerId,
        };
        this.connectPreview = { from, to: from, valid: true };
        try {
          (event.currentTarget as SVGSVGElement).setPointerCapture?.(
            event.pointerId,
          );
        } catch {
          // Pointer capture is not available in every DOM.
        }
        return;
      }
    }
    const resizeEl = target.closest('.er-resize');
    if (resizeEl && event.button === 0) {
      const id = resizeEl
        .closest('.diagram-node')
        ?.getAttribute('data-node-id');
      const node = id ? this.model.getNode(id) : undefined;
      if (node) {
        this.resizing = {
          id: node.id,
          startX: event.clientX,
          startWidth: node.width,
          pointerId: event.pointerId,
        };
        try {
          (event.currentTarget as SVGSVGElement).setPointerCapture?.(
            event.pointerId,
          );
        } catch {
          // Pointer capture is not available in every DOM.
        }
        return;
      }
    }
    const nodeGroup = target.closest('.diagram-node');
    if (nodeGroup) {
      if (event.button !== 0) return;
      if (event.pointerType === 'touch' && this.touchOneFingerAction !== 'pan')
        return;
      const id = nodeGroup.getAttribute('data-node-id');
      const node = id ? this.model.getNode(id) : undefined;
      const point = this.clientToModel({ x: event.clientX, y: event.clientY });
      if (!node || !point) return;
      this.draggedNode = {
        id: node.id,
        offset: { x: point.x - node.x, y: point.y - node.y },
        start: { x: event.clientX, y: event.clientY },
        moved: false,
      };
      this.pointer = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        pointerType: event.pointerType,
      };
      try {
        (event.currentTarget as SVGSVGElement).setPointerCapture?.(
          event.pointerId,
        );
      } catch {
        // Some embedded and test DOMs do not implement pointer capture.
      }
      return;
    }
    if (event.pointerType === 'touch' && this.touchOneFingerAction !== 'pan')
      return;
    if (!this.panEnabled) return;
    const trigger =
      event.button === 1
        ? 'middle-drag'
        : event.button === 2
          ? 'right-drag'
          : this.spaceHeld
            ? 'space-drag'
            : 'empty-drag';
    if (!this.panTriggers.includes(trigger)) return;
    if (trigger === 'right-drag') event.preventDefault();
    this.pointer = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      pointerType: event.pointerType,
    };
    try {
      (event.currentTarget as SVGSVGElement).setPointerCapture?.(
        event.pointerId,
      );
    } catch {
      // Some embedded and test DOMs do not implement pointer capture.
    }
  };

  private onPointerMove = (event: PointerEvent): void => {
    if (this.connecting && this.connecting.pointerId === event.pointerId) {
      const point = this.clientToModel({ x: event.clientX, y: event.clientY });
      const source = this.model.getNode(this.connecting.nodeId);
      if (point && source) {
        const hit = this.portAt(event);
        this.connectPreview = {
          from: erPortPoint(source, this.connecting.portId),
          to: hit ? erPortPoint(hit.node, hit.portId) : point,
          valid: !hit || !this.relationshipError(this.connecting, hit),
        };
      }
      return;
    }
    if (this.resizing && this.resizing.pointerId === event.pointerId) {
      const node = this.model.getNode(this.resizing.id);
      if (node) {
        const width =
          this.resizing.startWidth +
          (event.clientX - this.resizing.startX) / this.viewport.zoom;
        this.model.updateNode(node.id, refreshErTableNode({ ...node, width }));
        this.requestUpdate();
      }
      return;
    }
    if (
      event.pointerType === 'touch' &&
      this.activePointers.has(event.pointerId)
    ) {
      this.activePointers.set(event.pointerId, {
        x: event.clientX,
        y: event.clientY,
        pointerType: event.pointerType,
      });
      if (this.pinchStart && this.activePointers.size >= 2) {
        const [first, second] = [...this.activePointers.values()];
        if (!first || !second) return;
        const rect = (
          event.currentTarget as SVGSVGElement
        ).getBoundingClientRect();
        const distance = Math.max(
          1,
          Math.hypot(second.x - first.x, second.y - first.y),
        );
        const center = {
          x: (first.x + second.x) / 2 - rect.left,
          y: (first.y + second.y) / 2 - rect.top,
        };
        const zoom = Math.min(
          this.maxZoom,
          Math.max(
            this.minZoom,
            this.pinchStart.zoom * (distance / this.pinchStart.distance),
          ),
        );
        this.setViewport({
          ...this.viewport,
          zoom,
          x: center.x - this.pinchStart.anchor.x * zoom,
          y: center.y - this.pinchStart.anchor.y * zoom,
        });
        return;
      }
    }
    if (!this.pointer || this.pointer.id !== event.pointerId) return;
    if (this.draggedNode) {
      // A press that barely moves is a click, not a drag.
      if (
        !this.draggedNode.moved &&
        Math.hypot(
          event.clientX - this.draggedNode.start.x,
          event.clientY - this.draggedNode.start.y,
        ) < 4
      )
        return;
      this.draggedNode.moved = true;
      if (this.autoPanEnabled) {
        const surface = event.currentTarget as SVGSVGElement;
        const rect = surface.getBoundingClientRect();
        const edgePan = calculateDiagramEdgePan(
          { x: event.clientX - rect.left, y: event.clientY - rect.top },
          { width: rect.width, height: rect.height },
          this.autoPanEdgeSize,
          this.autoPanMaxSpeed,
        );
        if (edgePan.x !== 0 || edgePan.y !== 0)
          this.panBy(-edgePan.x, -edgePan.y);
      }
      const point = this.clientToModel({ x: event.clientX, y: event.clientY });
      if (!point) return;
      const node = this.model.getNode(this.draggedNode.id);
      if (!node) return;
      this.model.updateNode(node.id, {
        x: point.x - this.draggedNode.offset.x,
        y: point.y - this.draggedNode.offset.y,
      });
      this.requestUpdate();
      this.pointer = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        pointerType: event.pointerType,
      };
      return;
    }
    const deltaX = event.clientX - this.pointer.x;
    const deltaY = event.clientY - this.pointer.y;
    if (event.pointerType === 'touch') {
      const elapsed = Math.max(1, event.timeStamp - this.lastPointerMoveAt);
      this.touchVelocity = {
        x: (deltaX / elapsed) * 16,
        y: (deltaY / elapsed) * 16,
      };
      this.lastPointerMoveAt = event.timeStamp;
    }
    this.panBy(deltaX, deltaY);
    this.pointer = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      pointerType: event.pointerType,
    };
  };

  private onPointerUp = (event: PointerEvent): void => {
    if (this.resizing?.pointerId === event.pointerId) {
      this.emit('node-resize', {
        id: this.resizing.id,
        node: this.model.getNode(this.resizing.id),
      });
      this.resizing = undefined;
      return;
    }
    if (this.connecting?.pointerId === event.pointerId) {
      const from = this.connecting;
      this.connecting = undefined;
      this.connectPreview = undefined;
      if (event.type === 'pointerup') {
        const hit = this.portAt(event);
        if (hit) this.connectPorts(from, hit);
      }
      return;
    }
    if (event.pointerType === 'touch')
      this.activePointers.delete(event.pointerId);
    if (this.pinchStart) {
      this.pinchStart = undefined;
      const remaining = [...this.activePointers.entries()][0];
      this.pointer = remaining
        ? {
            id: remaining[0],
            x: remaining[1].x,
            y: remaining[1].y,
            pointerType: 'touch',
          }
        : undefined;
      return;
    }
    if (this.pointer?.id !== event.pointerId) return;
    if (this.draggedNode && !this.draggedNode.moved) {
      // The surface captures the pointer, so browsers send the click to the
      // surface and not to the node: select here instead.
      if (event.type === 'pointerup') {
        this.pointerSelectedAt = event.timeStamp;
        this.selectNode(this.draggedNode.id, event);
      }
    } else if (this.draggedNode) {
      const node = this.model.getNode(this.draggedNode.id);
      if (node && this.canvasMode === 'bounded' && this.clampNodesToCanvas) {
        const bounds = this.getPageBounds();
        this.model.updateNode(node.id, {
          x: Math.max(
            bounds.x,
            Math.min(bounds.x + bounds.width - node.width, node.x),
          ),
          y: Math.max(
            bounds.y,
            Math.min(bounds.y + bounds.height - node.height, node.y),
          ),
        });
      }
      if (node)
        this.emit('node-move', {
          id: node.id,
          node: this.model.getNode(node.id),
        });
    }
    this.draggedNode = undefined;
    this.pointer = undefined;
    if (event.pointerType === 'touch') this.startTouchInertia();
  };

  private startTouchInertia(): void {
    const reducedMotion =
      this.ownerDocument.defaultView?.matchMedia?.(
        '(prefers-reduced-motion: reduce)',
      ).matches ?? false;
    const view = this.ownerDocument.defaultView;
    if (!this.touchInertia || reducedMotion || !view?.requestAnimationFrame)
      return;
    let x = this.touchVelocity.x;
    let y = this.touchVelocity.y;
    const step = () => {
      if (Math.hypot(x, y) < 0.5) {
        this.inertiaFrame = undefined;
        return;
      }
      this.panBy(x, y);
      const friction = Math.max(0, Math.min(0.95, this.touchInertiaFriction));
      x *= 1 - friction;
      y *= 1 - friction;
      this.inertiaFrame = view.requestAnimationFrame(step);
    };
    this.inertiaFrame = view.requestAnimationFrame(step);
  }

  private onWheel = (event: WheelEvent): void => {
    event.preventDefault();
    const bounds = (
      event.currentTarget as SVGSVGElement
    ).getBoundingClientRect();
    this.zoomAt(
      this.viewport.zoom * Math.exp(-event.deltaY * this.wheelZoomSensitivity),
      event.clientX - bounds.left,
      event.clientY - bounds.top,
    );
  };

  private onKeyDown = (event: KeyboardEvent): void => {
    if (event.key === ' ' && !event.repeat) {
      this.spaceHeld = true;
      event.preventDefault();
      return;
    }
    const delta = 48;
    if (event.altKey && event.key === 'ArrowLeft') this.navigateBack();
    else if (event.altKey && event.key === 'ArrowRight') this.navigateForward();
    else if (event.key === 'ArrowLeft') this.panBy(delta, 0);
    else if (event.key === 'ArrowRight') this.panBy(-delta, 0);
    else if (event.key === 'ArrowUp') this.panBy(0, delta);
    else if (event.key === 'ArrowDown') this.panBy(0, -delta);
    else if (event.key === '+' || event.key === '=') this.zoomIn();
    else if (event.key === '-') this.zoomOut();
    else if (event.key === 'Home') this.fitToContent();
    else return;
    event.preventDefault();
  };

  private onKeyUp = (event: KeyboardEvent): void => {
    if (event.key === ' ') this.spaceHeld = false;
  };

  private onScrollbarInput(axis: 'x' | 'y', event: Event): void {
    const value = Number((event.currentTarget as HTMLInputElement).value);
    this.setViewport({ ...this.viewport, [axis]: value });
  }

  private onZoomPreset(event: Event): void {
    const value = Number((event.currentTarget as HTMLSelectElement).value);
    if (Number.isFinite(value) && value > 0) this.zoomAt(value);
  }

  private onZoomValue(event: Event): void {
    const input = event.currentTarget as HTMLInputElement;
    const value = Number(input.value) / 100;
    if (Number.isFinite(value) && value > 0) this.zoomAt(value);
  }

  private onMinimapPointer(event: PointerEvent, begin = false): void {
    if (begin) this.minimapPointer = true;
    event.preventDefault();
    const svg = event.currentTarget as SVGSVGElement;
    const rect = svg.getBoundingClientRect();
    const bounds = this.getContentBounds();
    if (!bounds || rect.width <= 0 || rect.height <= 0) return;
    const x =
      bounds.x + ((event.clientX - rect.left) / rect.width) * bounds.width;
    const y =
      bounds.y + ((event.clientY - rect.top) / rect.height) * bounds.height;
    this.setViewport(
      {
        ...this.viewport,
        x: this.viewport.width / 2 - x * this.viewport.zoom,
        y: this.viewport.height / 2 - y * this.viewport.zoom,
      },
      { recordHistory: begin },
    );
  }

  /** Clicks without a pointer press, such as those of assistive technology. */
  private portAt(
    event: PointerEvent,
  ): { nodeId: string; portId: string; node: DiagramNode } | undefined {
    const el =
      this.shadowRoot?.elementFromPoint?.(event.clientX, event.clientY) ??
      this.ownerDocument.elementFromPoint(event.clientX, event.clientY);
    const port = el?.closest?.('.er-port');
    const nodeId = port?.closest('.diagram-node')?.getAttribute('data-node-id');
    const portId = port?.getAttribute('data-port-id');
    const node = nodeId ? this.model.getNode(nodeId) : undefined;
    return node && portId ? { nodeId: node.id, portId, node } : undefined;
  }

  private relationshipError(
    from: { nodeId: string; portId: string },
    to: { nodeId: string; portId: string },
  ): string | undefined {
    return validateErRelationship(
      this.model.connectors,
      { nodeId: from.nodeId, portId: from.portId },
      { nodeId: to.nodeId, portId: to.portId },
      { allowSelfReference: this.allowSelfReference },
    );
  }

  /** Creates a relationship between two column ports; returns its id, or undefined when invalid. */
  connectPorts(
    from: { nodeId: string; portId: string },
    to: { nodeId: string; portId: string },
    options: Parameters<typeof createErRelationship>[3] = {},
  ): string | undefined {
    const error = this.relationshipError(from, to);
    if (error) {
      this.emit('relationship-rejected', {
        reason: error,
        source: from,
        target: to,
      });
      return undefined;
    }
    let id: string;
    do id = `rel-${(this.relationshipCounter += 1)}`;
    while (this.model.connectors.some((c) => c.id === id));
    const connector = createErRelationship(id, from, to, options);
    this.model.addConnector(connector);
    this.requestUpdate();
    this.emit('relationship-create', { id, connector });
    return id;
  }

  private renderRelationship(
    connector: DiagramConnector,
    nodeById: Map<string, DiagramNode>,
  ) {
    const source = nodeById.get(connector.source.nodeId);
    const target = nodeById.get(connector.target.nodeId);
    if (!source || !target) return '';
    if (connector.type !== 'er-relationship')
      return svg`<line class="connector" x1=${source.x + source.width / 2} y1=${source.y + source.height / 2} x2=${target.x + target.width / 2} y2=${target.y + target.height / 2}></line>`;
    const route = routeErRelationship(
      erPortPoint(source, connector.source.portId),
      erPortSide(connector.source.portId),
      erPortPoint(target, connector.target.portId),
      erPortSide(connector.target.portId),
      this.relationshipRouting,
    );
    const marker = (end: 'source' | 'target') => {
      const shape = erMarkerShape(erCardinalityOf(connector, end));
      const isSource = end === 'source';
      return svg`<g transform=${erMarkerTransform(isSource ? route.points[0]! : route.points[route.points.length - 1]!, isSource ? route.startDir : route.endDir)}>
        ${shape.circle ? svg`<circle class="er-marker er-marker-circle" cx=${shape.circle.cx} cy="0" r=${shape.circle.r}></circle>` : ''}
        <path class="er-marker" d=${shape.d}></path></g>`;
    };
    const label = connector.data?.label;
    return svg`<g class="er-relationship" data-connector-id=${connector.id}>
      <path class="er-edge" d=${route.d}></path>
      <path class="er-edge-hit" d=${route.d}></path>
      ${marker('source')}${marker('target')}
      ${typeof label === 'string' && label ? svg`<text class="er-label" x=${route.mid.x} y=${route.mid.y - 6}>${label}</text>` : ''}
    </g>`;
  }

  private renderErTable(node: DiagramNode) {
    const columns = erColumnsOf(node);
    const selected = this.selectedIds.includes(node.id);
    const badges = (c: (typeof columns)[number]) =>
      [
        c.pk ? 'PK' : '',
        c.fk ? 'FK' : '',
        c.unique ? 'UQ' : '',
        c.nullable ? 'NULL' : '',
      ].filter(Boolean);
    return svg`<g class="diagram-node er-node${this.connecting ? ' connecting' : ''}" data-node-id=${node.id}
        role="button" tabindex="0"
        aria-label=${`Table ${nodeLabel(node)}, ${columns.length} columns`}
        @click=${(event: MouseEvent) => this.onNodeClick(node.id, event)}
        @keydown=${(event: KeyboardEvent) => this.onNodeKeyDown(node.id, event)}>
      <rect part="node" class=${`er-table${selected ? ' selected' : ''}`} x=${node.x} y=${node.y} width=${node.width} height=${node.height} rx="6"></rect>
      <path class="er-header" d=${`M${node.x} ${node.y + ER_HEADER_HEIGHT}V${node.y + 6}a6 6 0 0 1 6 -6H${node.x + node.width - 6}a6 6 0 0 1 6 6V${node.y + ER_HEADER_HEIGHT}Z`}></path>
      <text class="er-title" x=${node.x + 12} y=${node.y + ER_HEADER_HEIGHT / 2}>${nodeLabel(node)}</text>
      ${columns.map((c, i) => {
        const y = node.y + ER_HEADER_HEIGHT + i * ER_ROW_HEIGHT;
        const tags = badges(c);
        return svg`<g class="er-row" data-column-id=${c.id}>
          ${i > 0 ? svg`<line class="er-row-line" x1=${node.x} x2=${node.x + node.width} y1=${y} y2=${y}></line>` : ''}
          ${tags.map((t, k) => svg`<rect class="er-badge" x=${node.x + 8 + badgeOffset(tags, k)} y=${y + 6} width=${badgeWidth(t)} height="14" rx="3"></rect><text class="er-badge-text" x=${node.x + 8 + badgeOffset(tags, k) + badgeWidth(t) / 2} y=${y + 13.5}>${t}</text>`)}
          <text class="er-cell" x=${node.x + 12 + badgeOffset(tags, tags.length)} y=${y + ER_ROW_HEIGHT / 2}>${c.name}</text>
          <text class="er-type" x=${node.x + node.width - 12} y=${y + ER_ROW_HEIGHT / 2}>${c.type}</text>
        </g>`;
      })}
      <rect class="er-resize" x=${node.x + node.width - 4} y=${node.y + ER_HEADER_HEIGHT} width="8" height=${Math.max(0, node.height - ER_HEADER_HEIGHT)}></rect>
      ${(node.ports ?? []).map((p) => svg`<circle class="er-port" data-port-id=${p.id} cx=${node.x + p.x} cy=${node.y + p.y} r="5" role="presentation"></circle>`)}
    </g>`;
  }

  private onNodeClick(id: string, event: MouseEvent): void {
    if (Math.abs(event.timeStamp - this.pointerSelectedAt) < 500) return;
    this.selectNode(id, event);
  }

  private selectNode(id: string, event: MouseEvent | KeyboardEvent): void {
    const selected = event.shiftKey
      ? this.selectedIds.includes(id)
        ? this.selectedIds.filter((selectedId) => selectedId !== id)
        : [...this.selectedIds, id]
      : [id];
    this.selectedIds = selected;
    this.emit('selection-change', { ids: selected });
  }

  private onNodeKeyDown(id: string, event: KeyboardEvent): void {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    this.selectNode(id, event);
  }

  protected override render() {
    const nodes = this.model.nodes;
    const nodeById = new Map(nodes.map((node) => [node.id, node]));
    const visible = getDiagramVisibleRect(this.viewport);
    const contentBounds = this.getContentBounds() ?? visible;
    const pageWidth =
      Number.isFinite(this.pageWidth) && this.pageWidth > 0
        ? this.pageWidth
        : 1200;
    const pageHeight =
      Number.isFinite(this.pageHeight) && this.pageHeight > 0
        ? this.pageHeight
        : 800;
    const canvas =
      this.canvasMode === 'bounded' ? this.getPageBounds() : visible;
    const pageColumns = Math.min(
      100,
      Math.max(1, Math.ceil(canvas.width / pageWidth)),
    );
    const pageRows = Math.min(
      100,
      Math.max(1, Math.ceil(canvas.height / pageHeight)),
    );
    const renderedNodes = this.virtualizationEnabled
      ? getDiagramVisibleNodes(nodes, this.viewport, this.virtualizationBuffer)
      : nodes;
    const renderedIds = new Set(renderedNodes.map((node) => node.id));
    const offscreenNodes = nodes.filter((node) => !renderedIds.has(node.id));
    const scrollMinX = Math.min(
      this.viewport.width -
        (contentBounds.x + contentBounds.width) * this.viewport.zoom,
      -contentBounds.x * this.viewport.zoom,
    );
    const scrollMaxX = Math.max(
      this.viewport.width -
        (contentBounds.x + contentBounds.width) * this.viewport.zoom,
      -contentBounds.x * this.viewport.zoom,
    );
    const scrollMinY = Math.min(
      this.viewport.height -
        (contentBounds.y + contentBounds.height) * this.viewport.zoom,
      -contentBounds.y * this.viewport.zoom,
    );
    const scrollMaxY = Math.max(
      this.viewport.height -
        (contentBounds.y + contentBounds.height) * this.viewport.zoom,
      -contentBounds.y * this.viewport.zoom,
    );
    return html`
      <section class="frame" aria-label=${this.label}>
        <div
          class="toolbar"
          role="toolbar"
          aria-label="Diagram viewport controls"
        >
          <button
            type="button"
            aria-label="Zoom out"
            @click=${() => this.zoomOut()}
          >
            −
          </button>
          <input
            class="zoom-value"
            type="number"
            aria-label="Zoom percentage"
            min=${this.minZoom * 100}
            max=${this.maxZoom * 100}
            .value=${String(Math.round(this.viewport.zoom * 100))}
            @change=${(event: Event) => this.onZoomValue(event)}
          />
          <span class="zoom-readout" aria-live="polite"
            >${Math.round(this.viewport.zoom * 100)}%</span
          >
          <select
            aria-label="Zoom preset"
            .value=${String(this.viewport.zoom)}
            @change=${(event: Event) => this.onZoomPreset(event)}
          >
            ${this.zoomPresets.map((zoom) => html`<option value=${zoom}>${Math.round(zoom * 100)}%</option>`)}
          </select>
          <button
            type="button"
            aria-label="Zoom in"
            @click=${() => this.zoomIn()}
          >
            +
          </button>
          <button
            type="button"
            aria-label="Fit diagram"
            @click=${() => this.fitToContent()}
          >
            Fit
          </button>
          <button
            type="button"
            aria-label="Fit selection"
            @click=${() => this.fitToSelection()}
          >
            Selection
          </button>
          <button
            type="button"
            aria-label="Previous viewport"
            ?disabled=${!this.canNavigateBack}
            @click=${() => this.navigateBack()}
          >
            Back
          </button>
          <button
            type="button"
            aria-label="Next viewport"
            ?disabled=${!this.canNavigateForward}
            @click=${() => this.navigateForward()}
          >
            Forward
          </button>
        </div>
        <svg
          part="surface"
          role="application"
          tabindex="0"
          aria-label=${`${this.label}; ${nodes.length} nodes`}
          viewBox=${`0 0 ${this.viewport.width} ${this.viewport.height}`}
          @pointerdown=${this.onPointerDown}
          @pointermove=${this.onPointerMove}
          @pointerup=${this.onPointerUp}
          @pointercancel=${this.onPointerUp}
          @wheel=${this.onWheel}
          @keydown=${this.onKeyDown}
          @keyup=${this.onKeyUp}
          style=${
            this.background === 'plain'
              ? 'background-image:none'
              : this.adaptiveGrid
                ? `background-size:${Math.max(10, 20 * this.viewport.zoom)}px ${Math.max(10, 20 * this.viewport.zoom)}px`
                : ''
          }
        >
          <title>${this.label}</title>
          <g
            class=${`viewport-group${this.animationEnabled ? ' animate' : ''}`}
            style=${`transform:translate(${this.viewport.x}px, ${this.viewport.y}px) scale(${this.viewport.zoom});--war-diagram-motion-duration:${this.motionDuration}ms;--war-diagram-motion-easing:${this.motionEasing}`}
          >
            ${
              this.canvasMode === 'bounded'
                ? svg`
            ${
              this.autoExpandPages
                ? Array.from({ length: pageColumns * pageRows }, (_, index) => {
                    return svg`<rect class="page" x=${(index % pageColumns) * pageWidth} y=${Math.floor(index / pageColumns) * pageHeight} width=${pageWidth} height=${pageHeight}></rect>`;
                  })
                : svg`<rect class="page" x=${canvas.x} y=${canvas.y} width=${canvas.width} height=${canvas.height}></rect>`
            }
          `
                : ''
            }
            ${this.model.connectors.map((connector) => this.renderRelationship(connector, nodeById))}
            ${renderedNodes.map((node) =>
              node.type === ER_NODE_TYPE
                ? this.renderErTable(node)
                : svg`
              <g
                class="diagram-node"
                data-node-id=${node.id}
                role="button"
                tabindex="0"
                aria-label=${nodeLabel(node)}
                @click=${(event: MouseEvent) => this.onNodeClick(node.id, event)}
                @keydown=${(event: KeyboardEvent) => this.onNodeKeyDown(node.id, event)}
              >
                <rect part="node" class=${`node${this.selectedIds.includes(node.id) ? ' selected' : ''}`} x=${node.x} y=${node.y} width=${node.width} height=${node.height} rx="8"></rect>
                <text class="node-label" x=${node.x + node.width / 2} y=${node.y + node.height / 2}>${nodeLabel(node)}</text>
              </g>
            `,
            )}
            ${this.connectPreview ? svg`<path class=${`er-preview${this.connectPreview.valid ? '' : ' invalid'}`} d=${`M${this.connectPreview.from.x} ${this.connectPreview.from.y}L${this.connectPreview.to.x} ${this.connectPreview.to.y}`}></path>` : ''}
          </g>
        </svg>
        ${
          this.showScrollbars
            ? html`
                <div
                  class="scrollbars"
                  role="group"
                  aria-label="Diagram scroll bars"
                >
                  <input
                    class="scrollbar-x"
                    type="range"
                    aria-label="Horizontal scroll"
                    min=${scrollMinX}
                    max=${scrollMaxX}
                    .value=${String(this.viewport.x)}
                    @input=${(event: Event) => this.onScrollbarInput('x', event)}
                  />
                  <input
                    class="scrollbar-y"
                    type="range"
                    aria-label="Vertical scroll"
                    min=${scrollMinY}
                    max=${scrollMaxY}
                    .value=${String(this.viewport.y)}
                    @input=${(event: Event) => this.onScrollbarInput('y', event)}
                  />
                </div>
              `
            : ''
        }
        ${
          this.showMinimap && nodes.length > 0
            ? html`
                <div class="minimap" role="group" aria-label="Diagram overview">
                  <svg
                    viewBox="0 0 160 96"
                    aria-label="Minimap navigator"
                    @pointerdown=${(event: PointerEvent) => this.onMinimapPointer(event, true)}
                    @pointermove=${(event: PointerEvent) => {
                      if (this.minimapPointer) this.onMinimapPointer(event);
                    }}
                    @pointerup=${() => {
                      this.minimapPointer = false;
                    }}
                  >
                    ${nodes.map((node) => svg`<rect class="minimap-node" x=${((node.x - contentBounds.x) / Math.max(contentBounds.width, 1)) * 160} y=${((node.y - contentBounds.y) / Math.max(contentBounds.height, 1)) * 96} width=${Math.max(1, (node.width / Math.max(contentBounds.width, 1)) * 160)} height=${Math.max(1, (node.height / Math.max(contentBounds.height, 1)) * 96)}></rect>`)}
                    <rect
                      class="minimap-viewport"
                      x=${((visible.x - contentBounds.x) / Math.max(contentBounds.width, 1)) * 160}
                      y=${((visible.y - contentBounds.y) / Math.max(contentBounds.height, 1)) * 96}
                      width=${Math.max(2, (visible.width / Math.max(contentBounds.width, 1)) * 160)}
                      height=${Math.max(2, (visible.height / Math.max(contentBounds.height, 1)) * 96)}
                    ></rect>
                  </svg>
                </div>
              `
            : ''
        }
        ${
          offscreenNodes.length > 0
            ? html`
                <div
                  class="sr-only"
                  role="list"
                  aria-label="Offscreen diagram nodes"
                >
                  ${offscreenNodes.map((node) => html`<button type="button" aria-label=${nodeLabel(node)} @click=${() => this.ensureVisible(node.id)}>${nodeLabel(node)}</button>`)}
                </div>
              `
            : ''
        }
        <span class="sr-only" aria-live="polite"
          >Visible area ${Math.round(visible.x)}, ${Math.round(visible.y)}</span
        >
      </section>
    `;
  }
}

defineWarElement('diagram', WarDiagram);
