import { css, html, svg } from 'lit';
import {
  assertDiagramViewport,
  calculateDiagramEdgePan,
  constrainDiagramViewport,
  createDiagramViewportHistory,
  createDiagramModel,
  createDiagramViewport,
  ER_NODE_TYPE,
  deserializeDiagram,
  exportErSql,
  layoutErTables,
  serializeDiagram,
  ER_CARDINALITIES,
  ER_SQL_TYPES,
  createErTableNode,
  erColumnsOf as erColumnsOfNode,
  type ErCardinality,
  type ErColumn,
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
  type DiagramJsonValue,
  type DiagramModel,
  type DiagramModelSnapshot,
  type DiagramNode,
  type DiagramPoint,
  type DiagramRect,
  type DiagramViewportState,
} from '@warlockcode/warui-core';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';

type ErEditor =
  | { kind: 'edge'; id: string; x: number; y: number }
  | { kind: 'column'; nodeId: string; columnId: string; x: number; y: number }
  | { kind: 'table'; nodeId: string; x: number; y: number };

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
    snapToGrid: { type: Number, attribute: 'snap-to-grid' },
    motion: {
      converter: {
        fromAttribute: (value: string | null) =>
          value !== 'false' && value !== 'off' && value !== '0',
      },
    },
    animatedEdges: { type: Boolean, attribute: 'animated-edges' },
    effect: { state: true },
    selectedEdgeId: { state: true },
    editor: { state: true },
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
      .tool-check {
        display: inline-flex;
        align-items: center;
        gap: 0.25rem;
        font: 13px var(--war-font-family);
        color: var(--war-color-on-surface);
      }
      .tool-check.import {
        position: relative;
        cursor: pointer;
        padding: 0.25rem 0.5rem;
        border: 1px solid var(--war-color-border-subtle);
        border-radius: var(--war-radius-small);
      }
      .tool-check.import input {
        position: absolute;
        inset: 0;
        opacity: 0;
        cursor: pointer;
      }
      .toolbar {
        flex-wrap: wrap;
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
      .er-edge.drawing {
        stroke-dasharray: 1;
        animation: er-draw 0.9s ease-out both;
      }
      .er-edge.flow {
        stroke-dasharray: 8 6;
        animation: er-flow 0.8s linear infinite;
      }
      .er-ripple {
        fill: none;
        stroke: var(--war-color-primary);
        stroke-width: 2;
        opacity: 0;
        transform-box: fill-box;
        transform-origin: center;
        animation: er-ripple 1s ease-out both;
      }
      .er-dot {
        fill: var(--war-color-primary);
        stroke: var(--war-color-surface);
        stroke-width: 1.5;
      }
      @keyframes er-draw {
        from {
          stroke-dashoffset: 1;
        }
        to {
          stroke-dashoffset: 0;
        }
      }
      @keyframes er-flow {
        to {
          stroke-dashoffset: -14;
        }
      }
      @keyframes er-ripple {
        0% {
          opacity: 0.9;
          transform: scale(0.4);
        }
        100% {
          opacity: 0;
          transform: scale(5);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .er-ripple,
        .er-edge.drawing,
        .er-edge.flow {
          animation: none;
        }
        .er-effect {
          display: none;
        }
      }
      .er-edge.selected {
        stroke: var(--war-color-focus-ring);
        stroke-width: 3;
      }
      .er-edge.non-identifying {
        stroke-dasharray: 8 5;
      }
      .er-handle {
        fill: var(--war-color-focus-ring);
        stroke: var(--war-color-surface);
        stroke-width: 2;
        cursor: grab;
      }
      .er-editor {
        position: absolute;
        z-index: 5;
        display: flex;
        flex-direction: column;
        gap: 0.375rem;
        min-inline-size: 13rem;
        padding: 0.625rem;
        border: 1px solid var(--war-color-border);
        border-radius: var(--war-radius-small);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        font: 13px var(--war-font-family);
      }
      .er-editor label {
        display: flex;
        flex-direction: column;
        gap: 0.125rem;
      }
      .er-editor label.inline {
        flex-direction: row;
        align-items: center;
        gap: 0.375rem;
      }
      .er-editor input[type='text'],
      .er-editor select,
      .er-editor button {
        font: inherit;
        padding: 0.25rem 0.375rem;
        color: var(--war-color-on-surface);
        background: var(--war-color-surface);
        border: 1px solid var(--war-color-border);
        border-radius: var(--war-radius-small);
      }
      .er-editor button {
        cursor: pointer;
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
  declare snapToGrid: number;
  private clipboard: DiagramModelSnapshot | undefined;
  declare motion: boolean;
  declare animatedEdges: boolean;
  declare private effect:
    { id: string; a: DiagramPoint; b: DiagramPoint } | undefined;
  private effectTimer: ReturnType<typeof setTimeout> | undefined;
  declare relationshipRouting: 'orthogonal' | 'curved' | 'straight';
  declare allowSelfReference: boolean;
  declare private connectPreview:
    { from: DiagramPoint; to: DiagramPoint; valid: boolean } | undefined;
  declare private animationEnabled: boolean;
  declare private selectedEdgeId: string | undefined;
  declare private editor: ErEditor | undefined;
  private history: DiagramModelSnapshot[] = [];
  private future: DiagramModelSnapshot[] = [];
  private lastTap:
    { key: string; at: number; x: number; y: number } | undefined;
  private tableCounter = 0;
  private connecting:
    | {
        nodeId: string;
        portId: string;
        pointerId: number;
        reconnect?: { id: string; end: 'source' | 'target' };
      }
    | undefined;
  private resizing:
    | { id: string; startX: number; startWidth: number; pointerId: number }
    | undefined;
  private relationshipCounter = 0;
  private dragSnapshot: DiagramModelSnapshot | undefined;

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
    this.snapToGrid = 0;
    this.motion = true;
    this.animatedEdges = false;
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
    const handle = target.closest('.er-handle');
    if (handle && event.button === 0 && this.selectedEdgeId) {
      const connector = this.model.connectors.find(
        (c) => c.id === this.selectedEdgeId,
      );
      const end =
        handle.getAttribute('data-end') === 'source' ? 'source' : 'target';
      if (connector) {
        // The fixed end of the relationship stays; the moving end follows the pointer.
        const fixed = end === 'source' ? connector.target : connector.source;
        const fixedNode = this.model.getNode(fixed.nodeId);
        if (fixedNode && fixed.portId) {
          this.connecting = {
            nodeId: fixed.nodeId,
            portId: fixed.portId,
            pointerId: event.pointerId,
            reconnect: { id: connector.id, end },
          };
          const from = erPortPoint(fixedNode, fixed.portId);
          this.connectPreview = { from, to: from, valid: true };
          this.editor = undefined;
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
    }
    const edgeHit = target.closest('.er-edge-hit');
    if (edgeHit && event.button === 0) {
      const id = edgeHit
        .closest('.er-relationship')
        ?.getAttribute('data-connector-id');
      const at = this.clientToModel({ x: event.clientX, y: event.clientY });
      if (id && at) {
        this.selectedEdgeId = id;
        this.selectedIds = [];
        this.editor = { kind: 'edge', id, x: at.x, y: at.y };
        return;
      }
    }
    if (
      event.button === 0 &&
      !target.closest('.er-editor') &&
      this.handleDoubleTap(event, target)
    )
      return;
    if (event.button === 0 && !target.closest('.er-edge-hit, .er-handle')) {
      this.selectedEdgeId = undefined;
      if (!target.closest('.diagram-node') && this.editor?.kind === 'edge')
        this.editor = undefined;
    }
    const resizeEl = target.closest('.er-resize');
    if (resizeEl && event.button === 0) {
      const id = resizeEl
        .closest('.diagram-node')
        ?.getAttribute('data-node-id');
      const node = id ? this.model.getNode(id) : undefined;
      if (node) {
        this.record();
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
      this.dragSnapshot = this.model.getSnapshot();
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
      if (!this.draggedNode.moved && this.dragSnapshot)
        this.record(this.dragSnapshot);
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
        x: this.snap(point.x - this.draggedNode.offset.x),
        y: this.snap(point.y - this.draggedNode.offset.y),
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
        if (hit && from.reconnect) this.reconnect(from, hit);
        else if (hit) this.connectPorts(from, hit);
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
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') {
      event.preventDefault();
      if (event.shiftKey) this.redo();
      else this.undo();
      return;
    }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'y') {
      event.preventDefault();
      this.redo();
      return;
    }
    if (event.ctrlKey || event.metaKey) {
      const key = event.key.toLowerCase();
      if (key === 'a') {
        event.preventDefault();
        this.selectAll();
        return;
      }
      if (key === 'c' && this.copySelection()) {
        event.preventDefault();
        return;
      }
      if (key === 'v') {
        event.preventDefault();
        this.paste();
        return;
      }
    }
    if (event.key === 'Delete' || event.key === 'Backspace') {
      if (this.selectedEdgeId || this.selectedIds.length) {
        event.preventDefault();
        this.removeSelection();
        return;
      }
    }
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
  // ---- history -------------------------------------------------------

  /** Pushes a snapshot (default: the current model) so the next change can be undone. */
  private record(
    snapshot: DiagramModelSnapshot = this.model.getSnapshot(),
  ): void {
    this.history.push(snapshot);
    if (this.history.length > 100) this.history.shift();
    this.future = [];
  }

  get canUndo(): boolean {
    return this.history.length > 0;
  }

  get canRedo(): boolean {
    return this.future.length > 0;
  }

  private restore(snapshot: DiagramModelSnapshot): void {
    for (const node of this.model.nodes) this.model.removeNode(node.id);
    for (const node of snapshot.nodes) this.model.addNode(node);
    for (const connector of snapshot.connectors)
      this.model.addConnector(connector);
    this.selectedEdgeId = undefined;
    this.editor = undefined;
    this.selectedIds = this.selectedIds.filter((id) => this.model.getNode(id));
    this.requestUpdate();
  }

  undo(): boolean {
    const previous = this.history.pop();
    if (!previous) return false;
    this.future.push(this.model.getSnapshot());
    this.restore(previous);
    this.emit('history-change', {
      canUndo: this.canUndo,
      canRedo: this.canRedo,
    });
    return true;
  }

  redo(): boolean {
    const next = this.future.pop();
    if (!next) return false;
    this.history.push(this.model.getSnapshot());
    this.restore(next);
    this.emit('history-change', {
      canUndo: this.canUndo,
      canRedo: this.canRedo,
    });
    return true;
  }

  // ---- relationship editing -------------------------------------------

  /** Changes a relationship's cardinalities, label or identifying flag. */
  updateRelationship(
    id: string,
    patch: {
      sourceCard?: ErCardinality;
      targetCard?: ErCardinality;
      label?: string;
      identifying?: boolean;
    },
  ): boolean {
    const connector = this.model.connectors.find((c) => c.id === id);
    if (!connector) return false;
    this.record();
    this.replaceConnector({
      ...connector,
      data: { ...connector.data, ...patch },
    });
    this.emit('relationship-change', {
      id,
      connector: this.model.connectors.find((c) => c.id === id),
    });
    return true;
  }

  private replaceConnector(next: DiagramConnector): void {
    const index = this.model.connectors.findIndex((c) => c.id === next.id);
    const rest = this.model.connectors.filter((c) => c.id !== next.id);
    for (const c of this.model.connectors) this.model.removeConnector(c.id);
    rest.splice(index, 0, next);
    for (const c of rest) this.model.addConnector(c);
    this.requestUpdate();
  }

  removeRelationship(id: string): boolean {
    if (!this.model.connectors.some((c) => c.id === id)) return false;
    this.record();
    this.model.removeConnector(id);
    if (this.selectedEdgeId === id) this.selectedEdgeId = undefined;
    this.editor = undefined;
    this.requestUpdate();
    this.emit('relationship-remove', { id });
    return true;
  }

  private reconnect(
    from: {
      nodeId: string;
      portId: string;
      reconnect?: { id: string; end: 'source' | 'target' };
    },
    hit: { nodeId: string; portId: string },
  ): void {
    if (!from.reconnect) return;
    const connector = this.model.connectors.find(
      (c) => c.id === from.reconnect?.id,
    );
    if (!connector) return;
    const moving = from.reconnect.end;
    const source =
      moving === 'source' ? hit : { nodeId: from.nodeId, portId: from.portId };
    const target =
      moving === 'target' ? hit : { nodeId: from.nodeId, portId: from.portId };
    const error = validateErRelationship(
      this.model.connectors,
      source,
      target,
      { allowSelfReference: this.allowSelfReference },
      connector.id,
    );
    if (error) {
      this.emit('relationship-rejected', { reason: error, source, target });
      return;
    }
    this.record();
    this.replaceConnector({ ...connector, source, target });
    this.playConnectEffect({ ...connector, source, target });
    this.emit('relationship-change', {
      id: connector.id,
      connector: this.model.connectors.find((c) => c.id === connector.id),
    });
  }

  // ---- table editing ----------------------------------------------------

  /** Adds an empty table at a model position and returns its id. */
  addTable(position?: DiagramPoint, name?: string): string {
    let id: string;
    do id = `table_${(this.tableCounter += 1)}`;
    while (this.model.getNode(id));
    const at = position ?? {
      x: (this.viewport.width / 2 - this.viewport.x) / this.viewport.zoom - 100,
      y: (this.viewport.height / 3 - this.viewport.y) / this.viewport.zoom,
    };
    this.record();
    this.model.addNode(
      createErTableNode({
        id,
        name: name ?? id,
        x: Math.round(at.x),
        y: Math.round(at.y),
        columns: [{ id: 'id', name: 'id', type: 'INTEGER', pk: true }],
      }),
    );
    this.selectedIds = [id];
    this.requestUpdate();
    this.emit('table-add', { id });
    return id;
  }

  /** Applies an edit to a table's columns, name or width and keeps size and ports in sync. */
  private editTable(
    nodeId: string,
    edit: (
      columns: ErColumn[],
      name: string,
    ) => { columns: ErColumn[]; name: string },
  ): void {
    const node = this.model.getNode(nodeId);
    if (!node) return;
    const name =
      typeof node.data?.label === 'string' ? node.data.label : node.id;
    const result = edit(
      erColumnsOfNode(node).map((c) => ({ ...c })),
      name,
    );
    const columnIds = new Set(result.columns.map((c) => `${c.id}:`));
    const next = refreshErTableNode({
      ...node,
      data: {
        ...node.data,
        label: result.name,
        columns: result.columns as unknown as DiagramJsonValue,
      },
    });
    // Relationships that point at a removed column go with it.
    for (const c of this.model.connectors) {
      for (const end of [c.source, c.target]) {
        if (
          end.nodeId === nodeId &&
          end.portId &&
          !columnIds.has(end.portId.replace(/[lr]$/, ''))
        ) {
          this.model.removeConnector(c.id);
          break;
        }
      }
    }
    this.model.updateNode(nodeId, {
      width: next.width,
      height: next.height,
      ports: next.ports,
      data: next.data,
    });
    this.requestUpdate();
  }

  /** Public column API: add, remove, move or change a column. */
  addColumn(nodeId: string, column?: Partial<ErColumn>): string | undefined {
    const node = this.model.getNode(nodeId);
    if (!node) return undefined;
    const existing = erColumnsOfNode(node);
    let n = existing.length + 1;
    while (existing.some((c) => c.id === `column_${n}`)) n += 1;
    const id = column?.id ?? `column_${n}`;
    this.record();
    this.editTable(nodeId, (cols, name) => ({
      name,
      columns: [...cols, { id, name: id, type: 'VARCHAR(255)', ...column }],
    }));
    return id;
  }

  removeColumn(nodeId: string, columnId: string): void {
    this.record();
    this.editTable(nodeId, (cols, name) => ({
      name,
      columns: cols.filter((c) => c.id !== columnId),
    }));
    if (this.editor?.kind === 'column' && this.editor.columnId === columnId)
      this.editor = undefined;
  }

  moveColumn(nodeId: string, columnId: string, delta: number): void {
    this.record();
    this.editTable(nodeId, (cols, name) => {
      const from = cols.findIndex((c) => c.id === columnId);
      const to = Math.max(0, Math.min(cols.length - 1, from + delta));
      if (from >= 0) cols.splice(to, 0, ...cols.splice(from, 1));
      return { name, columns: cols };
    });
  }

  updateColumn(
    nodeId: string,
    columnId: string,
    patch: Partial<Omit<ErColumn, 'id'>>,
    record = true,
  ): void {
    if (record) this.record();
    this.editTable(nodeId, (cols, name) => ({
      name,
      columns: cols.map((c) => (c.id === columnId ? { ...c, ...patch } : c)),
    }));
  }

  renameTable(nodeId: string, name: string, record = true): void {
    if (record) this.record();
    this.editTable(nodeId, (cols) => ({ name, columns: cols }));
  }

  removeSelection(): void {
    if (this.selectedEdgeId) {
      this.removeRelationship(this.selectedEdgeId);
      return;
    }
    if (!this.selectedIds.length) return;
    this.record();
    for (const id of this.selectedIds) this.model.removeNode(id);
    this.selectedIds = [];
    this.editor = undefined;
    this.requestUpdate();
    this.emit('selection-change', { ids: [] });
  }

  /** Two quick presses at the same spot open an editor (or add a table on the empty canvas). */
  private handleDoubleTap(event: PointerEvent, target: Element): boolean {
    const row = target.closest('.er-row');
    const title = target.closest('.er-title-hit');
    const node = target.closest('.diagram-node');
    const key = row
      ? `row:${node?.getAttribute('data-node-id')}:${row.getAttribute('data-column-id')}`
      : title
        ? `title:${node?.getAttribute('data-node-id')}`
        : node
          ? ''
          : 'canvas';
    const prev = this.lastTap;
    this.lastTap = key
      ? { key, at: event.timeStamp, x: event.clientX, y: event.clientY }
      : undefined;
    if (!key || !prev || prev.key !== key) return false;
    if (
      event.timeStamp - prev.at > 400 ||
      Math.hypot(event.clientX - prev.x, event.clientY - prev.y) > 8
    )
      return false;
    this.lastTap = undefined;
    const at = this.clientToModel({ x: event.clientX, y: event.clientY });
    if (!at) return false;
    const nodeId = node?.getAttribute('data-node-id') ?? '';
    if (key.startsWith('row:')) {
      this.openEditor({
        kind: 'column',
        nodeId,
        columnId: row?.getAttribute('data-column-id') ?? '',
        x: at.x,
        y: at.y,
      });
    } else if (key.startsWith('title:')) {
      this.openEditor({ kind: 'table', nodeId, x: at.x, y: at.y });
    } else {
      this.addTable(at);
    }
    return true;
  }

  private openEditor(editor: ErEditor): void {
    this.draggedNode = undefined;
    this.pointer = undefined;
    this.editor = editor;
    this.record();
    this.updateComplete.then(
      () => {
        this.shadowRoot
          ?.querySelector<HTMLElement>('.er-editor input, .er-editor select')
          ?.focus();
      },
      () => undefined,
    );
  }

  private editorStyle(editor: ErEditor): string {
    const svgEl = this.shadowRoot?.querySelector('svg');
    const frame = this.shadowRoot?.querySelector('.frame');
    const a = svgEl?.getBoundingClientRect();
    const b = frame?.getBoundingClientRect();
    const left =
      (a?.left ?? 0) -
      (b?.left ?? 0) +
      editor.x * this.viewport.zoom +
      this.viewport.x;
    const top =
      (a?.top ?? 0) -
      (b?.top ?? 0) +
      editor.y * this.viewport.zoom +
      this.viewport.y;
    return `inset-inline-start:${Math.max(0, Math.round(left))}px;inset-block-start:${Math.max(0, Math.round(top))}px`;
  }

  private renderEditor() {
    const editor = this.editor;
    if (!editor) return '';
    const close = () => {
      this.editor = undefined;
    };
    const keys = (event: KeyboardEvent) => {
      event.stopPropagation();
      if (event.key === 'Escape' || event.key === 'Enter') {
        event.preventDefault();
        close();
        this.shadowRoot?.querySelector<SVGElement>('svg')?.focus();
      }
    };
    if (editor.kind === 'edge') {
      const connector = this.model.connectors.find((c) => c.id === editor.id);
      if (!connector) return '';
      const card = (end: 'source' | 'target', labelText: string) =>
        html` <label
          >${labelText}
          <select
            @change=${(e: Event) => this.updateRelationship(connector.id, { [end === 'source' ? 'sourceCard' : 'targetCard']: (e.target as HTMLSelectElement).value as ErCardinality })}
          >
            ${ER_CARDINALITIES.map((c) => html`<option value=${c} ?selected=${c === erCardinalityOf(connector, end)}>${c}</option>`)}
          </select>
        </label>`;
      return html`<div
        class="er-editor"
        role="dialog"
        aria-label="Edit relationship"
        style=${this.editorStyle(editor)}
        @keydown=${keys}
      >
        ${card('source', 'From end')}${card('target', 'To end')}
        <label
          >Name
          <input
            type="text"
            .value=${typeof connector.data?.label === 'string' ? connector.data.label : ''}
            @change=${(e: Event) => this.updateRelationship(connector.id, { label: (e.target as HTMLInputElement).value })}
          />
        </label>
        <label class="inline"
          ><input
            type="checkbox"
            ?checked=${connector.data?.identifying !== false}
            @change=${(e: Event) => this.updateRelationship(connector.id, { identifying: (e.target as HTMLInputElement).checked })}
          />
          Identifying</label
        >
        <button
          type="button"
          @click=${() => this.removeRelationship(connector.id)}
        >
          Delete
        </button>
        <button type="button" @click=${close}>Close</button>
      </div>`;
    }
    const node = this.model.getNode(editor.nodeId);
    if (!node) return '';
    if (editor.kind === 'table') {
      return html`<div
        class="er-editor"
        role="dialog"
        aria-label="Edit table"
        style=${this.editorStyle(editor)}
        @keydown=${keys}
      >
        <label
          >Table name
          <input
            type="text"
            .value=${nodeLabel(node)}
            @input=${(e: Event) => this.renameTable(node.id, (e.target as HTMLInputElement).value, false)}
          />
        </label>
        <button type="button" @click=${() => this.addColumn(node.id)}>
          Add column
        </button>
        <button
          type="button"
          @click=${() => {
            this.selectedIds = [node.id];
            this.removeSelection();
          }}
        >
          Delete table
        </button>
        <button type="button" @click=${close}>Close</button>
      </div>`;
    }
    const column = erColumnsOfNode(node).find((c) => c.id === editor.columnId);
    if (!column) return '';
    const types = ER_SQL_TYPES.includes(column.type)
      ? ER_SQL_TYPES
      : [column.type, ...ER_SQL_TYPES];
    const flag = (key: 'pk' | 'fk' | 'unique' | 'nullable', text: string) =>
      html` <label class="inline"
        ><input
          type="checkbox"
          ?checked=${column[key] === true}
          @change=${(e: Event) => this.updateColumn(node.id, column.id, { [key]: (e.target as HTMLInputElement).checked })}
        />
        ${text}</label
      >`;
    return html`<div
      class="er-editor"
      role="dialog"
      aria-label="Edit column"
      style=${this.editorStyle(editor)}
      @keydown=${keys}
    >
      <label
        >Column name
        <input
          type="text"
          .value=${column.name}
          @input=${(e: Event) => this.updateColumn(node.id, column.id, { name: (e.target as HTMLInputElement).value }, false)}
        />
      </label>
      <label
        >Type
        <select
          @change=${(e: Event) => this.updateColumn(node.id, column.id, { type: (e.target as HTMLSelectElement).value })}
        >
          ${types.map((t) => html`<option value=${t} ?selected=${t === column.type}>${t}</option>`)}
        </select>
      </label>
      ${flag('pk', 'PK')}${flag('fk', 'FK')}${flag('unique', 'Unique')}${flag('nullable', 'Nullable')}
      <button
        type="button"
        aria-label="Move column up"
        @click=${() => this.moveColumn(node.id, column.id, -1)}
      >
        Up
      </button>
      <button
        type="button"
        aria-label="Move column down"
        @click=${() => this.moveColumn(node.id, column.id, 1)}
      >
        Down
      </button>
      <button
        type="button"
        @click=${() => this.removeColumn(node.id, column.id)}
      >
        Remove
      </button>
      <button type="button" @click=${close}>Close</button>
    </div>`;
  }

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
    this.record();
    this.model.addConnector(connector);
    this.requestUpdate();
    this.playConnectEffect(connector);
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
    const isSelected = this.selectedEdgeId === connector.id;
    return svg`<g class="er-relationship" data-connector-id=${connector.id}>
      <path pathLength="1" class=${`er-edge${this.effect?.id === connector.id ? ' drawing' : ''}${this.animatedEdges && this.motionAllowed() ? ' flow' : ''}${isSelected ? ' selected' : ''}${connector.data?.identifying === false ? ' non-identifying' : ''}`} d=${route.d}></path>
      <path class="er-edge-hit" d=${route.d}></path>
      ${marker('source')}${marker('target')}
      ${typeof label === 'string' && label ? svg`<text class="er-label" x=${route.mid.x} y=${route.mid.y - 6}>${label}</text>` : ''}
    </g>`;
  }

  /** True when connection effects may play: `motion` is on and the user does not prefer reduced motion. */
  private motionAllowed(): boolean {
    if (!this.motion || this.motionPolicy === 'never') return false;
    if (this.motionPolicy === 'always') return true;
    return !(
      this.ownerDocument.defaultView?.matchMedia?.(
        '(prefers-reduced-motion: reduce)',
      ).matches ?? false
    );
  }

  private playConnectEffect(connector: DiagramConnector): void {
    if (!this.motionAllowed()) return;
    const source = this.model.getNode(connector.source.nodeId);
    const target = this.model.getNode(connector.target.nodeId);
    if (!source || !target) return;
    clearTimeout(this.effectTimer);
    this.effect = {
      id: connector.id,
      a: erPortPoint(source, connector.source.portId),
      b: erPortPoint(target, connector.target.portId),
    };
    this.effectTimer = setTimeout(() => {
      this.effect = undefined;
    }, 1600);
  }

  private renderEffect() {
    const fx = this.effect;
    if (!fx) return '';
    const ripple = (c: DiagramPoint, key: string) =>
      [0, 1, 2].map(
        (i) =>
          svg`<circle class="er-ripple" cx=${c.x} cy=${c.y} r="6" style=${`animation-delay:${i * 180}ms`} data-fx=${key}></circle>`,
      );
    const connector = this.model.connectors.find((c) => c.id === fx.id);
    const nodeById = new Map(this.model.nodes.map((n) => [n.id, n]));
    const src = connector && nodeById.get(connector.source.nodeId);
    const tgt = connector && nodeById.get(connector.target.nodeId);
    const route =
      connector && src && tgt
        ? routeErRelationship(
            erPortPoint(src, connector.source.portId),
            erPortSide(connector.source.portId),
            erPortPoint(tgt, connector.target.portId),
            erPortSide(connector.target.portId),
            this.relationshipRouting,
          )
        : undefined;
    return svg`<g class="er-effect" pointer-events="none">
      ${ripple(fx.a, 'source')}${ripple(fx.b, 'target')}
      ${route ? svg`<circle class="er-dot" r="4"><animateMotion dur="0.9s" begin="0s" fill="freeze" path=${route.d}></animateMotion></circle>` : ''}
    </g>`;
  }

  private snap(value: number): number {
    return this.snapToGrid > 0
      ? Math.round(value / this.snapToGrid) * this.snapToGrid
      : value;
  }

  /** Selects every table. */
  selectAll(): void {
    this.selectedIds = this.model.nodes.map((n) => n.id);
    this.selectedEdgeId = undefined;
    this.emit('selection-change', { ids: this.selectedIds });
  }

  /** Copies the selected tables and the relationships between them. */
  copySelection(): boolean {
    const ids = new Set(this.selectedIds);
    if (!ids.size) return false;
    this.clipboard = {
      nodes: this.model.nodes.filter((n) => ids.has(n.id)),
      connectors: this.model.connectors.filter(
        (c) => ids.has(c.source.nodeId) && ids.has(c.target.nodeId),
      ),
    };
    return true;
  }

  /** Pastes the copied tables, offset so they do not cover the originals; returns the new ids. */
  paste(offset = 32): string[] {
    const clip = this.clipboard;
    if (!clip) return [];
    this.record();
    const map = new Map<string, string>();
    for (const node of clip.nodes) {
      let id: string;
      do id = `${node.id}_copy${(this.tableCounter += 1)}`;
      while (this.model.getNode(id));
      map.set(node.id, id);
      this.model.addNode({
        ...node,
        id,
        x: node.x + offset,
        y: node.y + offset,
        data: node.data && {
          ...node.data,
          label: `${typeof node.data.label === 'string' ? node.data.label : node.id}_copy`,
        },
      });
    }
    for (const c of clip.connectors) {
      this.model.addConnector({
        ...c,
        id: `rel-${(this.relationshipCounter += 1)}-${map.get(c.source.nodeId)}`,
        source: { ...c.source, nodeId: map.get(c.source.nodeId)! },
        target: { ...c.target, nodeId: map.get(c.target.nodeId)! },
      });
    }
    this.clipboard = {
      nodes: clip.nodes.map((n) => ({
        ...n,
        x: n.x + offset,
        y: n.y + offset,
      })),
      connectors: clip.connectors,
    };
    this.selectedIds = [...map.values()];
    this.requestUpdate();
    this.emit('selection-change', { ids: this.selectedIds });
    return this.selectedIds;
  }

  /** Arranges the tables in left-to-right layers following the relationships. */
  autoLayout(): void {
    this.record();
    const positions = layoutErTables(this.model.nodes, this.model.connectors);
    for (const [id, at] of positions)
      this.model.updateNode(id, { x: this.snap(at.x), y: this.snap(at.y) });
    this.requestUpdate();
    this.updateComplete.then(
      () => this.fitToContent(),
      () => undefined,
    );
  }

  exportJson(): string {
    return serializeDiagram(this.model, this.viewport);
  }

  /** Replaces the diagram with a JSON document made by exportJson(); throws on invalid input. */
  importJson(text: string): void {
    const doc = deserializeDiagram(text);
    this.record();
    this.restore(doc.model);
    this.fitToContent();
  }

  exportSql(): string {
    return exportErSql(this.model.nodes, this.model.connectors);
  }

  /** Standalone SVG of the content, with theme colours resolved so it renders anywhere. */
  exportSvg(padding = 24): string {
    const surface = this.shadowRoot?.querySelector('svg');
    const group = surface?.querySelector('.viewport-group');
    const bounds = this.getContentBounds();
    if (!surface || !group || !bounds) return '';
    const view = this.ownerDocument.defaultView;
    const clone = group.cloneNode(true) as SVGGElement;
    clone.removeAttribute('style');
    const props = [
      'fill',
      'stroke',
      'stroke-width',
      'stroke-dasharray',
      'opacity',
      'font-family',
      'font-size',
      'font-weight',
      'text-anchor',
      'dominant-baseline',
      'paint-order',
    ];
    const live = [...group.querySelectorAll('*')];
    const copies = [...clone.querySelectorAll('*')];
    live.forEach((el, i) => {
      const target = copies[i];
      if (!target || !view) return;
      const cs = view.getComputedStyle(el);
      target.setAttribute(
        'style',
        props.map((p) => `${p}:${cs.getPropertyValue(p)}`).join(';'),
      );
    });
    const helpers =
      '.er-port, .er-handle, .er-resize, .er-effect, .er-preview, .er-edge-hit, .er-row-hit, .er-title-hit, .page';
    clone.querySelectorAll(helpers).forEach((e) => e.remove());
    const x = bounds.x - padding;
    const y = bounds.y - padding;
    const w = bounds.width + padding * 2;
    const h = bounds.height + padding * 2;
    const bg =
      view?.getComputedStyle(surface).getPropertyValue('background-color') ||
      'none';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${w}" height="${h}"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${bg}"/>${new XMLSerializer().serializeToString(clone)}</svg>`;
  }

  /** PNG of the content at the given pixel ratio. */
  async exportPng(scale = 2): Promise<Blob> {
    const svgText = this.exportSvg();
    const match = /viewBox="[^"]*" width="([\d.]+)" height="([\d.]+)"/.exec(
      svgText,
    );
    if (!match) throw new Error('Nothing to export.');
    const image = new Image();
    const url = URL.createObjectURL(
      new Blob([svgText], { type: 'image/svg+xml' }),
    );
    try {
      await new Promise<void>((resolve, reject) => {
        image.onload = () => resolve();
        image.onerror = () =>
          reject(new Error('Could not render the diagram.'));
        image.src = url;
      });
      const canvas = this.ownerDocument.createElement('canvas');
      canvas.width = Math.ceil(Number(match[1]) * scale);
      canvas.height = Math.ceil(Number(match[2]) * scale);
      canvas
        .getContext('2d')
        ?.drawImage(image, 0, 0, canvas.width, canvas.height);
      return await new Promise<Blob>((resolve, reject) =>
        canvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error('PNG failed.'))),
          'image/png',
        ),
      );
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  private download(name: string, blob: Blob): void {
    const url = URL.createObjectURL(blob);
    const a = this.ownerDocument.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    this.emit('export', { name, size: blob.size });
  }

  private onExport(kind: 'json' | 'svg' | 'png' | 'sql'): void {
    if (kind === 'png') {
      this.exportPng().then(
        (b) => this.download('diagram.png', b),
        () => undefined,
      );
      return;
    }
    const text =
      kind === 'json'
        ? this.exportJson()
        : kind === 'svg'
          ? this.exportSvg()
          : this.exportSql();
    const type =
      kind === 'json'
        ? 'application/json'
        : kind === 'svg'
          ? 'image/svg+xml'
          : 'text/plain';
    this.download(`diagram.${kind}`, new Blob([text], { type }));
  }

  private onImportFile(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    file.text().then(
      (text) => {
        try {
          this.importJson(text);
        } catch (error) {
          this.emit('import-error', {
            message: error instanceof Error ? error.message : 'Invalid file.',
          });
        }
        input.value = '';
      },
      () => undefined,
    );
  }

  private renderEdgeHandles(nodeById: Map<string, DiagramNode>) {
    const connector = this.model.connectors.find(
      (c) => c.id === this.selectedEdgeId,
    );
    const source = connector && nodeById.get(connector.source.nodeId);
    const target = connector && nodeById.get(connector.target.nodeId);
    if (!connector || !source || !target) return '';
    const a = erPortPoint(source, connector.source.portId);
    const b = erPortPoint(target, connector.target.portId);
    return svg`<circle class="er-handle" data-end="source" cx=${a.x} cy=${a.y} r="7"></circle><circle class="er-handle" data-end="target" cx=${b.x} cy=${b.y} r="7"></circle>`;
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
      <rect class="er-title-hit" x=${node.x} y=${node.y} width=${node.width} height=${ER_HEADER_HEIGHT} fill="transparent"></rect>
      <text class="er-title" x=${node.x + 12} y=${node.y + ER_HEADER_HEIGHT / 2}>${nodeLabel(node)}</text>
      ${columns.map((c, i) => {
        const y = node.y + ER_HEADER_HEIGHT + i * ER_ROW_HEIGHT;
        const tags = badges(c);
        return svg`<g class="er-row" data-column-id=${c.id}>
          <rect class="er-row-hit" x=${node.x} y=${y} width=${node.width} height=${ER_ROW_HEIGHT} fill="transparent"></rect>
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
    const node = this.model.getNode(id);
    if (node?.type === ER_NODE_TYPE) {
      const step = event.shiftKey ? 40 : 10;
      const move: Record<string, [number, number]> = {
        ArrowLeft: [-step, 0],
        ArrowRight: [step, 0],
        ArrowUp: [0, -step],
        ArrowDown: [0, step],
      };
      const delta = move[event.key];
      if (delta && (event.altKey || !event.ctrlKey)) {
        event.preventDefault();
        event.stopPropagation();
        this.record();
        this.model.updateNode(id, {
          x: this.snap(node.x + delta[0]),
          y: this.snap(node.y + delta[1]),
        });
        this.requestUpdate();
        this.emit('node-move', { id, node: this.model.getNode(id) });
        return;
      }
      if (event.key === 'Enter') {
        event.preventDefault();
        event.stopPropagation();
        this.selectNode(id, event);
        this.openEditor({
          kind: 'table',
          nodeId: id,
          x: node.x + 20,
          y: node.y + 20,
        });
        return;
      }
    }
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
            aria-label="Add table"
            @click=${() => this.addTable()}
          >
            + Table
          </button>
          <button
            type="button"
            aria-label="Auto layout"
            @click=${() => this.autoLayout()}
          >
            Layout
          </button>
          <label class="tool-check"
            ><input
              type="checkbox"
              aria-label="Snap to grid"
              .checked=${this.snapToGrid > 0}
              @change=${(e: Event) => {
                this.snapToGrid = (e.target as HTMLInputElement).checked
                  ? 20
                  : 0;
              }}
            />
            Snap</label
          >
          <select
            aria-label="Export"
            @change=${(e: Event) => {
              const el = e.target as HTMLSelectElement;
              if (el.value)
                this.onExport(el.value as 'json' | 'svg' | 'png' | 'sql');
              el.value = '';
            }}
          >
            <option value="">Export</option>
            <option value="json">JSON</option>
            <option value="svg">SVG</option>
            <option value="png">PNG</option>
            <option value="sql">SQL (CREATE TABLE)</option>
          </select>
          <label class="tool-check import"
            >Import<input
              type="file"
              accept="application/json,.json"
              aria-label="Import JSON"
              @change=${(e: Event) => this.onImportFile(e)}
          /></label>
          <button
            type="button"
            aria-label="Undo"
            ?disabled=${!this.canUndo}
            @click=${() => this.undo()}
          >
            Undo
          </button>
          <button
            type="button"
            aria-label="Redo"
            ?disabled=${!this.canRedo}
            @click=${() => this.redo()}
          >
            Redo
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
            ${this.renderEdgeHandles(nodeById)} ${this.renderEffect()}
            ${this.connectPreview ? svg`<path class=${`er-preview${this.connectPreview.valid ? '' : ' invalid'}`} d=${`M${this.connectPreview.from.x} ${this.connectPreview.from.y}L${this.connectPreview.to.x} ${this.connectPreview.to.y}`}></path>` : ''}
          </g>
        </svg>
        ${this.renderEditor()}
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
