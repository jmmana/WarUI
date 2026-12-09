import { css, html, nothing, svg, type TemplateResult } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import {
  assertDiagramViewport,
  calculateDiagramEdgePan,
  constrainDiagramViewport,
  createDiagramViewportHistory,
  createDiagramModel,
  createDiagramViewport,
  diagramPatterns,
  diagramShapes,
  ensureDiagramRectVisible,
  getDiagramContentBounds,
  getDiagramDecorator,
  getDiagramPointAlongRoute,
  getDiagramNodeGeometry,
  getDiagramShapeAnchors,
  groupDiagramParallelConnectors,
  intersectDiagramShapeOutline,
  normalizeDiagramDashArray,
  normalizeDiagramGradient,
  normalizeDiagramNode,
  normalizeDiagramShadow,
  resolveDiagramNodeStyle,
  sanitizeDiagramPaint,
  resolveDiagramDash,
  resolveDiagramNodeSize,
  routeDiagramConnector,
  validateDiagramPath,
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
  type DiagramDecoratorGeometry,
  type DiagramLazyShapeSet,
  type DiagramModel,
  type DiagramNode,
  type DiagramNodeInput,
  type DiagramNodeState,
  type DiagramNodeStyle,
  type DiagramPatternRegistry,
  type DiagramResolvedStyle,
  type DiagramRoute,
  type DiagramPoint,
  type DiagramRect,
  type DiagramShapeAnchor,
  type DiagramShapeRegistry,
  type DiagramViewportState,
} from '@warlockcode/warui-core';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';

/** Built-in state styles; shape, class and node styles can override them. */
const NODE_THEME: DiagramNodeStyle = {
  states: {
    highlighted: {
      stroke: 'var(--war-diagram-highlight, var(--war-color-focus-ring))',
      strokeWidth: 4,
    },
    selected: {
      stroke: 'var(--war-diagram-selection, var(--war-color-focus-ring))',
      strokeWidth: 3,
    },
    disabled: { opacity: 0.5 },
  },
};

function nodeLabel(node: DiagramNode): string {
  const label = node.data?.label;
  return typeof label === 'string' ? label : node.id;
}

/**
 * Accessible SVG diagram surface backed by the framework-free DiagramModel.
 * @tag war-diagram
 * @fires {CustomEvent<{previous: DiagramViewportState, viewport: DiagramViewportState}>} war-viewport-change - The viewport changed.
 * @fires {CustomEvent<{ids: string[], connectorIds: string[]}>} war-selection-change - The selected nodes or connectors changed.
 * @fires {CustomEvent<{id: string}>} war-connector-click - A connector was clicked or activated with the keyboard.
 * @fires {CustomEvent<{id: string | null}>} war-connector-hover - The pointer entered or left a connector.
 * @fires {CustomEvent<{connector: DiagramConnector}>} war-connector-add - A connector was added with addConnector().
 * @fires {CustomEvent<{id: string}>} war-connector-remove - A connector was removed with removeConnector().
 * @csspart surface - The interactive diagram surface.
 * @fires {CustomEvent<{id: string, node: DiagramNode}>} war-node-move - A node was dragged to a new position.
 * @fires {CustomEvent<{id: string, previous: {width: number, height: number}, size: {width: number, height: number}, clamped: boolean}>} war-node-resize - A node changed size.
 * @fires {CustomEvent<{id: string, previous: string | null, shape: string | null}>} war-shape-change - A node changed shape.
 * @fires {CustomEvent<{id: string, states: DiagramNodeState[]}>} war-node-state-change - A node gained or lost the hover or focused state.
 * @csspart node - The outline of a rendered node.
 * @cssprop --war-diagram-node-fill - Fill of nodes without a fill of their own.
 * @cssprop --war-diagram-node-stroke - Outline colour of nodes.
 * @cssprop --war-diagram-node-stroke-width - Outline width of nodes, as a length such as `2px`.
 * @cssprop --war-diagram-node-label - Label colour of nodes.
 * @cssprop --war-diagram-selection - Outline colour of selected nodes.
 * @cssprop --war-diagram-highlight - Outline colour of highlighted nodes.
 * @cssprop --war-diagram-connector - Colour of connectors.
 * @cssprop --war-diagram-connector-hover - Colour of the connector under the pointer.
 * @csspart connector - The visible line of a connector.
 * @csspart connector-label - A label of a connector.
 * @csspart anchor - A connection point shown by `show-anchors`.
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
    showAnchors: { type: Boolean, attribute: 'show-anchors' },
    styleClasses: { attribute: false },
    shapeDefaults: { attribute: false },
    highlightedIds: { attribute: false },
    renderShadows: { type: Boolean, attribute: 'render-shadows' },
    highContrast: { attribute: 'high-contrast' },
    connectorDefaults: { attribute: false },
    selectedConnectorIds: { attribute: false },
    connectorHitWidth: { type: Number, attribute: 'connector-hit-width' },
    connectorsSelectable: { type: Boolean, attribute: 'connectors-selectable' },
    parallelSpacing: { type: Number, attribute: 'parallel-spacing' },
    decoratorScaleWithStroke: {
      type: Boolean,
      attribute: 'decorator-scale-with-stroke',
    },
    dashScaleWithStroke: { type: Boolean, attribute: 'dash-scale-with-stroke' },
    hoveredConnectorId: { state: true },
    hoveredId: { state: true },
    focusedId: { state: true },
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
      .diagram-connector {
        color: var(--war-diagram-connector, var(--war-color-on-surface-subtle));
        outline: none;
      }
      .diagram-connector.selectable {
        cursor: pointer;
      }
      .diagram-connector.hover {
        color: var(--war-diagram-connector-hover, var(--war-color-primary));
      }
      .diagram-connector.selected {
        color: var(--war-diagram-selection, var(--war-color-focus-ring));
      }
      .connector {
        fill: none;
        stroke: currentColor;
        stroke-width: 2;
        pointer-events: none;
      }
      .connector-hit {
        fill: none;
        stroke: transparent;
        pointer-events: stroke;
      }
      .diagram-connector:focus-visible .connector-hit {
        stroke: var(--war-color-focus-ring);
        stroke-opacity: 0.35;
      }
      .connector-decorator {
        stroke: currentColor;
        stroke-width: 2;
        stroke-linejoin: round;
        pointer-events: none;
      }
      .connector-decorator.fill-stroke {
        fill: currentColor;
      }
      .connector-decorator.fill-surface {
        fill: var(--war-color-surface);
      }
      .connector-decorator.fill-none {
        fill: none;
      }
      .connector-label {
        fill: var(--war-color-on-surface);
        font: 12px var(--war-font-family);
        text-anchor: middle;
        dominant-baseline: middle;
        pointer-events: none;
      }
      .connector-label.halo {
        paint-order: stroke;
        stroke: var(--war-color-surface);
        stroke-width: 4px;
        stroke-linejoin: round;
      }
      .node,
      .node-stroke {
        fill: var(--war-diagram-node-fill, var(--war-color-primary-container));
        stroke: var(--war-diagram-node-stroke, var(--war-color-primary));
        stroke-width: var(--war-diagram-node-stroke-width, 2px);
      }
      .node-stroke,
      .node-decoration {
        fill: none;
        pointer-events: none;
      }
      .node-decoration {
        stroke: var(--war-diagram-node-stroke, var(--war-color-primary));
        stroke-width: var(--war-diagram-node-stroke-width, 2px);
      }
      .pattern-ink {
        stroke: var(--war-diagram-node-stroke, var(--war-color-primary));
        fill: none;
      }
      .pattern-ink.filled {
        fill: var(--war-diagram-node-stroke, var(--war-color-primary));
        stroke: none;
      }
      .pattern-ground {
        fill: var(--war-diagram-node-fill, var(--war-color-primary-container));
      }
      .high-contrast .node,
      .high-contrast .node-stroke,
      .high-contrast .node-decoration {
        stroke: var(--war-color-on-surface);
      }
      .high-contrast .node:not(.patterned),
      .high-contrast .pattern-ground {
        fill: var(--war-color-surface);
      }
      .high-contrast .pattern-ink {
        stroke: var(--war-color-on-surface);
      }
      .high-contrast .pattern-ink.filled {
        fill: var(--war-color-on-surface);
      }
      .high-contrast .node-label {
        fill: var(--war-color-on-surface);
      }
      @media (forced-colors: active) {
        .node,
        .node-stroke,
        .node-decoration {
          stroke: CanvasText !important;
          stroke-opacity: 1 !important;
          filter: none !important;
        }
        .node:not(.patterned),
        .pattern-ground {
          fill: Canvas !important;
          fill-opacity: 1 !important;
        }
        .pattern-ink {
          stroke: CanvasText !important;
        }
        .pattern-ink.filled {
          fill: CanvasText !important;
        }
        .node.selected,
        .node-stroke.selected {
          stroke: Highlight !important;
        }
        .node-label,
        .connector-label {
          fill: CanvasText !important;
        }
        .diagram-connector {
          color: CanvasText !important;
        }
        .diagram-connector.selected,
        .diagram-connector.hover {
          color: Highlight !important;
        }
        .connector-label.halo {
          stroke: Canvas !important;
        }
        .connector-decorator.fill-surface {
          fill: Canvas !important;
        }
        .diagram-node {
          opacity: 1 !important;
        }
      }
      .anchor {
        fill: var(--war-color-surface);
        stroke: var(--war-color-focus-ring);
        stroke-width: 1.5;
        pointer-events: none;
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
  /** Draws the connection points of every node. */
  declare showAnchors: boolean;
  /** Named styles that nodes apply through their `classes` list. */
  declare styleClasses: Record<string, DiagramNodeStyle>;
  /** Default style of each shape, keyed by shape name. */
  declare shapeDefaults: Record<string, DiagramNodeStyle>;
  /** Nodes drawn in the `highlighted` state. */
  declare highlightedIds: string[];
  /** Draws node shadows. Turn off for print or very large diagrams. */
  declare renderShadows: boolean;
  /**
   * High-contrast drawing: fills use the surface colour, outlines the text
   * colour and gradients become patterns. `auto` follows the system setting.
   */
  declare highContrast: 'auto' | 'on' | 'off';
  /** Values every connector starts from, for example a type or a decorator. */
  declare connectorDefaults: Partial<
    Omit<DiagramConnector, 'id' | 'source' | 'target'>
  >;
  declare selectedConnectorIds: string[];
  /** Width of the invisible area around a connector that reacts to the pointer. */
  declare connectorHitWidth: number;
  declare connectorsSelectable: boolean;
  /** Distance between connectors that join the same two nodes. */
  declare parallelSpacing: number;
  /** Grows end decorators with strokes wider than 2 units. */
  declare decoratorScaleWithStroke: boolean;
  /** Grows dash patterns with the stroke width. */
  declare dashScaleWithStroke: boolean;
  declare private hoveredConnectorId: string | undefined;
  declare private hoveredId: string | undefined;
  declare private focusedId: string | undefined;
  declare private animationEnabled: boolean;

  /**
   * Shapes available to every diagram. Register custom shapes here and load
   * the built-in `flowchart` and `geometric` sets ahead of time if needed.
   */
  static readonly shapes: DiagramShapeRegistry = diagramShapes;

  /** Fill patterns available to every diagram. */
  static readonly patterns: DiagramPatternRegistry = diagramPatterns;

  /** Reports whether SVG path data can be used by the `path` shape. */
  static validatePath(data: unknown): { valid: boolean; error?: string } {
    return validateDiagramPath(data);
  }

  private declaredNodes: readonly DiagramNodeInput[] | undefined;
  private declaredConnectors: readonly DiagramConnector[] | undefined;
  private readonly requestedShapeSets = new Set<DiagramLazyShapeSet>();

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
  private pressed: { connectorId?: string; x: number; y: number } | undefined;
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
    this.animationEnabled = false;
    this.showAnchors = false;
    this.styleClasses = {};
    this.shapeDefaults = {};
    this.highlightedIds = [];
    this.renderShadows = true;
    this.highContrast = 'auto';
    this.connectorDefaults = {};
    this.selectedConnectorIds = [];
    this.connectorHitWidth = 12;
    this.connectorsSelectable = true;
    this.parallelSpacing = 24;
    this.decoratorScaleWithStroke = true;
    this.dashScaleWithStroke = true;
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

  protected override updated(): void {
    // Options are rendered after the select's own bindings, so its value is
    // applied once they exist.
    const preset = this.shadowRoot?.querySelector<HTMLSelectElement>(
      'select[aria-label="Zoom preset"]',
    );
    if (preset)
      preset.value = this.zoomPresets.includes(this.viewport.zoom)
        ? String(this.viewport.zoom)
        : '';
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

  /**
   * Nodes of the diagram. Assigning an array replaces the model; only `id` is
   * required, the rest takes defaults.
   */
  get nodes(): DiagramNode[] {
    return this.model.nodes;
  }

  set nodes(value: readonly DiagramNodeInput[]) {
    this.declaredNodes = value ?? [];
    this.rebuildModel();
  }

  /** Connectors of the diagram. Those naming a missing node are left out. */
  get connectors(): DiagramConnector[] {
    return this.model.connectors;
  }

  set connectors(value: readonly DiagramConnector[]) {
    this.declaredConnectors = value ?? [];
    this.rebuildModel();
  }

  private rebuildModel(): void {
    const nodes = (this.declaredNodes ?? this.model.nodes).map((node) =>
      this.completeNode(node),
    );
    const ids = new Set(nodes.map((node) => node.id));
    this.model = createDiagramModel({
      nodes,
      connectors: (this.declaredConnectors ?? this.model.connectors).filter(
        (connector) =>
          ids.has(connector.source.nodeId) && ids.has(connector.target.nodeId),
      ),
    });
  }

  private completeNode(input: DiagramNodeInput): DiagramNode {
    if (resolveDiagramNodeSize(input).conflict)
      console.warn(
        `Diagram node ${input.id} has a minimum size above its maximum; the minimum is used.`,
      );
    return normalizeDiagramNode(input);
  }

  /**
   * Changes a node. Sizes are kept within the node's limits; a new size fires
   * `war-node-resize` and a new shape fires `war-shape-change`.
   */
  updateNode(
    id: string,
    update: Partial<Omit<DiagramNode, 'id'>>,
  ): DiagramNode | undefined {
    const previous = this.model.getNode(id);
    if (!previous) return undefined;
    const merged = this.completeNode({ ...previous, ...update, id });
    const clamped =
      (update.width !== undefined && update.width !== merged.width) ||
      (update.height !== undefined && update.height !== merged.height);
    this.model.updateNode(id, {
      ...update,
      width: merged.width,
      height: merged.height,
    });
    const node = this.model.getNode(id)!;
    this.requestUpdate();
    if (previous.width !== node.width || previous.height !== node.height)
      this.emit('node-resize', {
        id,
        previous: { width: previous.width, height: previous.height },
        size: { width: node.width, height: node.height },
        clamped,
      });
    const before = previous.shape ?? null;
    const after = node.shape ?? null;
    if (before !== after)
      this.emit('shape-change', { id, previous: before, shape: after });
    return node;
  }

  /** Connection points of a node in model coordinates. */
  getShapeAnchors(id: string): DiagramShapeAnchor[] {
    const node = this.model.getNode(id);
    return node ? getDiagramShapeAnchors(node, WarDiagram.shapes) : [];
  }

  /** Point where a line from the node's centre towards `toward` leaves its outline. */
  intersectShapeOutline(id: string, toward: DiagramPoint): DiagramPoint | null {
    const node = this.model.getNode(id);
    return node
      ? intersectDiagramShapeOutline(node, toward, WarDiagram.shapes)
      : null;
  }

  /** Adds or replaces a named style class; every node using it is redrawn. */
  defineStyleClass(name: string, style: DiagramNodeStyle): void {
    this.styleClasses = { ...this.styleClasses, [name]: style };
  }

  /** Adds a style class to a node. Returns false for an unknown node. */
  addNodeClass(id: string, name: string): boolean {
    const node = this.model.getNode(id);
    if (!node) return false;
    if (!node.classes?.includes(name)) {
      this.model.updateNode(id, { classes: [...(node.classes ?? []), name] });
      this.requestUpdate();
    }
    return true;
  }

  /** Removes a style class from a node. Returns false for an unknown node. */
  removeNodeClass(id: string, name: string): boolean {
    const node = this.model.getNode(id);
    if (!node) return false;
    if (node.classes?.includes(name)) {
      this.model.updateNode(id, {
        classes: node.classes.filter((item) => item !== name),
      });
      this.requestUpdate();
    }
    return true;
  }

  /** Sets the default style of a shape; pass `undefined` to clear it. */
  setShapeDefaults(shape: string, style: DiagramNodeStyle | undefined): void {
    const next = { ...this.shapeDefaults };
    const key = shape.trim().toLowerCase();
    if (style) next[key] = style;
    else delete next[key];
    this.shapeDefaults = next;
  }

  getShapeDefaults(shape: string): DiagramNodeStyle | undefined {
    return this.shapeDefaults[shape.trim().toLowerCase()];
  }

  /** States a node is in, from the weakest to the strongest. */
  getNodeStates(id: string): DiagramNodeState[] {
    const node = this.model.getNode(id);
    if (!node) return [];
    return this.statesOf(node);
  }

  /**
   * The style a node is drawn with and the cascade layer each value comes
   * from. Values the theme supplies through CSS are not listed.
   */
  getComputedNodeStyle(
    id: string,
  ): (DiagramResolvedStyle & { states: DiagramNodeState[] }) | undefined {
    const node = this.model.getNode(id);
    if (!node) return undefined;
    const states = this.statesOf(node);
    return { ...this.resolveStyle(node, states), states };
  }

  private statesOf(node: DiagramNode): DiagramNodeState[] {
    const states: DiagramNodeState[] = [];
    if (this.hoveredId === node.id) states.push('hover');
    if (this.focusedId === node.id) states.push('focused');
    if (this.highlightedIds.includes(node.id)) states.push('highlighted');
    if (this.selectedIds.includes(node.id)) states.push('selected');
    if (node.disabled) states.push('disabled');
    return states;
  }

  private resolveStyle(
    node: DiagramNode,
    states: readonly DiagramNodeState[],
  ): DiagramResolvedStyle {
    const shape = WarDiagram.shapes.resolve(node.shape);
    return resolveDiagramNodeStyle({
      theme: NODE_THEME,
      shape: shape.name,
      shapeDefinition: shape.definition.defaultStyle,
      shapeDefaults: this.shapeDefaults[shape.name],
      classes: (node.classes ?? []).map(
        (name) => [name, this.styleClasses[name]] as const,
      ),
      node: node.style,
      states,
    });
  }

  private get highContrastActive(): boolean {
    if (this.highContrast === 'on') return true;
    if (this.highContrast === 'off') return false;
    const view = this.ownerDocument.defaultView;
    if (typeof view?.matchMedia !== 'function') return false;
    return (
      view.matchMedia('(forced-colors: active)').matches ||
      view.matchMedia('(prefers-contrast: more)').matches
    );
  }

  private setNodeState(
    kind: 'hoveredId' | 'focusedId',
    id: string | undefined,
  ): void {
    const previous = this[kind];
    if (previous === id) return;
    this[kind] = id;
    for (const changed of [previous, id])
      if (changed !== undefined)
        this.emit('node-state-change', {
          id: changed,
          states: this.getNodeStates(changed),
        });
  }

  private loadShapeSet(set: DiagramLazyShapeSet): void {
    if (this.requestedShapeSets.has(set)) return;
    this.requestedShapeSets.add(set);
    void WarDiagram.shapes.load(set).then(
      () => this.requestUpdate(),
      () => this.requestedShapeSets.delete(set),
    );
  }

  getConnector(id: string): DiagramConnector | undefined {
    return this.model.connectors.find((connector) => connector.id === id);
  }

  /** Adds a connector between two existing nodes and fires `war-connector-add`. */
  addConnector(connector: DiagramConnector): void {
    this.model.addConnector(connector);
    this.requestUpdate();
    this.emit('connector-add', { connector: this.getConnector(connector.id) });
  }

  /** Removes a connector and fires `war-connector-remove`. */
  removeConnector(id: string): boolean {
    if (!this.model.removeConnector(id)) return false;
    if (this.selectedConnectorIds.includes(id))
      this.selectedConnectorIds = this.selectedConnectorIds.filter(
        (item) => item !== id,
      );
    this.requestUpdate();
    this.emit('connector-remove', { id });
    return true;
  }

  /**
   * The drawn route of a connector: its points, path data and the position
   * and direction of both ends.
   */
  getConnectorRoute(id: string): DiagramRoute | undefined {
    const connectors = this.model.connectors;
    const connector = connectors.find((item) => item.id === id);
    if (!connector) return undefined;
    const nodes = new Map(this.model.nodes.map((node) => [node.id, node]));
    return this.layoutConnector(
      connector,
      nodes,
      groupDiagramParallelConnectors(connectors),
    )?.route;
  }

  /** Selects a connector; `add` keeps or toggles the current selection. */
  selectConnector(id: string, options: { add?: boolean } = {}): void {
    if (!this.getConnector(id)) return;
    if (options.add) {
      this.selectedConnectorIds = this.selectedConnectorIds.includes(id)
        ? this.selectedConnectorIds.filter((item) => item !== id)
        : [...this.selectedConnectorIds, id];
    } else {
      this.selectedConnectorIds = [id];
      this.selectedIds = [];
    }
    this.emitSelection();
  }

  /** Deselects every node and connector. */
  clearSelection(): void {
    if (this.selectedIds.length + this.selectedConnectorIds.length === 0)
      return;
    this.selectedIds = [];
    this.selectedConnectorIds = [];
    this.emitSelection();
  }

  private emitSelection(): void {
    this.emit('selection-change', {
      ids: this.selectedIds,
      connectorIds: this.selectedConnectorIds,
    });
  }

  private layoutConnector(
    connector: DiagramConnector,
    nodes: Map<string, DiagramNode>,
    parallel: Map<string, { index: number; count: number }>,
  ) {
    const source = nodes.get(connector.source.nodeId);
    const target = nodes.get(connector.target.nodeId);
    if (!source || !target) return undefined;
    const merged: DiagramConnector = {
      ...this.connectorDefaults,
      ...connector,
      style: { ...this.connectorDefaults.style, ...connector.style },
    };
    const width =
      typeof merged.style?.strokeWidth === 'number' &&
      Number.isFinite(merged.style.strokeWidth)
        ? Math.max(0, Math.min(200, merged.style.strokeWidth))
        : 2;
    const sourceDecorator = getDiagramDecorator(
      merged.sourceDecorator,
      width,
      this.decoratorScaleWithStroke,
    );
    const targetDecorator = getDiagramDecorator(
      merged.targetDecorator,
      width,
      this.decoratorScaleWithStroke,
    );
    const position = parallel.get(connector.id);
    const route = routeDiagramConnector(merged, source, target, {
      registry: WarDiagram.shapes,
      parallelIndex: position?.index,
      parallelCount: position?.count,
      parallelSpacing: this.parallelSpacing,
      sourceInset: sourceDecorator?.inset,
      targetInset: targetDecorator?.inset,
    });
    return {
      merged,
      width,
      route,
      sourceDecorator,
      targetDecorator,
      source,
      target,
    };
  }

  private renderConnector(
    connector: DiagramConnector,
    nodes: Map<string, DiagramNode>,
    parallel: Map<string, { index: number; count: number }>,
  ) {
    const layout = this.layoutConnector(connector, nodes, parallel);
    if (!layout) return nothing;
    const { merged, width, route, source, target } = layout;
    const style = merged.style ?? {};
    const selected = this.selectedConnectorIds.includes(connector.id);
    const hover = this.hoveredConnectorId === connector.id;
    const line: Record<string, string> = {};
    if (style.strokeWidth !== undefined) line['stroke-width'] = String(width);
    const dash = resolveDiagramDash(
      style.dash,
      width,
      this.dashScaleWithStroke,
    );
    if (dash) line['stroke-dasharray'] = dash;
    if (['butt', 'round', 'square'].includes(style.lineCap as string))
      line['stroke-linecap'] = style.lineCap as string;
    const group: Record<string, string> = {};
    // Hover and selection colours come from the theme and win over the authored colour.
    const colour = sanitizeDiagramPaint(style.stroke);
    if (colour && !selected && !hover && !this.highContrastActive)
      group.color = colour;
    if (typeof style.opacity === 'number' && Number.isFinite(style.opacity))
      group.opacity = String(Math.max(0, Math.min(1, style.opacity)));
    const decorator = (
      geometry: DiagramDecoratorGeometry | undefined,
      end: DiagramRoute['source'],
      name: string,
    ) => {
      if (!geometry) return nothing;
      const own: Record<string, string> = {};
      if (style.strokeWidth !== undefined) own['stroke-width'] = String(width);
      const fill = sanitizeDiagramPaint(geometry.fillColor);
      const stroke = sanitizeDiagramPaint(geometry.strokeColor);
      if (fill && geometry.fill !== 'none') own.fill = fill;
      if (stroke) own.stroke = stroke;
      return svg`<path class=${`connector-decorator fill-${geometry.fill}`} data-decorator=${name} data-shape=${geometry.shape} d=${geometry.path} transform=${`translate(${end.x} ${end.y}) rotate(${(end.angle * 180) / Math.PI})`} style=${styleMap(own)}></path>`;
    };
    const labels = (merged.labels ?? []).map((label) => {
      if (typeof label?.text !== 'string') return nothing;
      const at = getDiagramPointAlongRoute(route, label.position ?? 0.5);
      const offset =
        typeof label.offset === 'number' && Number.isFinite(label.offset)
          ? label.offset
          : 0;
      const x = at.x - Math.sin(at.angle) * offset;
      const y = at.y + Math.cos(at.angle) * offset;
      let degrees = (at.angle * 180) / Math.PI;
      // Rotated text is kept the right way up.
      if (degrees > 90 || degrees < -90) degrees += 180;
      return svg`<text part="connector-label" class=${`connector-label${label.background === false ? '' : ' halo'}`} x=${x} y=${y} transform=${label.rotate ? `rotate(${degrees} ${x} ${y})` : nothing}>${label.text}</text>`;
    });
    const name = `Connector from ${nodeLabel(source) || source.id} to ${nodeLabel(target) || target.id}`;
    const selectable = this.connectorsSelectable;
    return svg`
      <g
        class=${`diagram-connector${selected ? ' selected' : ''}${hover ? ' hover' : ''}${selectable ? ' selectable' : ''}`}
        data-connector-id=${connector.id}
        data-route=${route.type}
        style=${styleMap(group)}
        role=${selectable ? 'button' : 'img'}
        tabindex=${selectable ? '0' : nothing}
        aria-label=${name}
        aria-roledescription="connector"
        aria-pressed=${selectable ? (selected ? 'true' : 'false') : nothing}
        @click=${(event: MouseEvent) => this.onConnectorClick(connector.id, event)}
        @keydown=${(event: KeyboardEvent) => this.onConnectorKeyDown(connector.id, event)}
        @pointerenter=${() => this.setHoveredConnector(connector.id)}
        @pointerleave=${() => this.setHoveredConnector(undefined)}
      >
        <path class="connector-hit" d=${route.path} stroke-width=${Math.max(width, this.connectorHitWidth)}></path>
        <path part="connector" class="connector" d=${route.path} style=${styleMap(line)}></path>
        ${decorator(layout.sourceDecorator, route.source, 'source')}
        ${decorator(layout.targetDecorator, route.target, 'target')}
        ${labels}
      </g>
    `;
  }

  private setHoveredConnector(id: string | undefined): void {
    if (this.hoveredConnectorId === id) return;
    this.hoveredConnectorId = id;
    this.emit('connector-hover', { id: id ?? null });
  }

  private activateConnector(id: string, add: boolean): void {
    this.emit('connector-click', { id });
    if (this.connectorsSelectable) this.selectConnector(id, { add });
  }

  /** Clicks without a pointer press, such as those of assistive technology. */
  private onConnectorClick(id: string, event: MouseEvent): void {
    if (Math.abs(event.timeStamp - this.pointerSelectedAt) < 500) return;
    this.activateConnector(id, event.shiftKey);
  }

  private onConnectorKeyDown(id: string, event: KeyboardEvent): void {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    event.stopPropagation();
    this.activateConnector(id, event.shiftKey);
  }

  addNode(node: DiagramNodeInput): void {
    this.model.addNode(this.completeNode(node));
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
    const nodeGroup = (event.target as Element).closest('.diagram-node');
    this.pressed =
      !nodeGroup && event.button === 0
        ? {
            connectorId:
              (event.target as Element)
                .closest('.diagram-connector')
                ?.getAttribute('data-connector-id') ?? undefined,
            x: event.clientX,
            y: event.clientY,
          }
        : undefined;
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
    const pressed = this.pressed;
    this.pressed = undefined;
    if (
      pressed &&
      event.type === 'pointerup' &&
      Math.hypot(event.clientX - pressed.x, event.clientY - pressed.y) < 4
    ) {
      // A press without movement on a connector selects it; on the empty
      // surface it clears the selection.
      this.pointerSelectedAt = event.timeStamp;
      if (pressed.connectorId)
        this.activateConnector(pressed.connectorId, event.shiftKey);
      else this.clearSelection();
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
    if (!event.shiftKey) this.selectedConnectorIds = [];
    this.emitSelection();
  }

  private onNodeKeyDown(id: string, event: KeyboardEvent): void {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    this.selectNode(id, event);
  }

  /**
   * Turns a resolved style into inline declarations and the gradient,
   * pattern, shadow, clip and mask definitions they refer to.
   */
  private paintNode(
    node: DiagramNode,
    path: string,
    index: number,
    defs: Map<string, { id: string; template: TemplateResult }>,
  ) {
    const { style, sources } = this.resolveStyle(node, this.statesOf(node));
    const highContrast = this.highContrastActive;
    // In high contrast only state colours, such as the selection, are kept:
    // authored colours give way to the surface and text colours.
    const authored = (name: 'stroke' | 'color') =>
      highContrast && !sources[name]?.startsWith('state:')
        ? undefined
        : style[name];
    const define = (key: string, build: (id: string) => TemplateResult) => {
      let entry = defs.get(key);
      if (!entry) {
        const id = `war-diagram-def-${defs.size}`;
        entry = { id, template: build(id) };
        defs.set(key, entry);
      }
      return `url(#${entry.id})`;
    };
    const shape: Record<string, string> = {};
    const stroke: Record<string, string> = {};
    let patterned = false;
    let fill = style.fill;
    // Colour alone must not carry meaning in high contrast: gradients become patterns.
    if (highContrast && typeof fill === 'object' && fill.type !== 'pattern')
      fill = { type: 'pattern', pattern: 'hatch' };
    if (typeof fill === 'string') {
      const paint = sanitizeDiagramPaint(fill);
      if (paint && (!highContrast || paint === 'none')) shape.fill = paint;
      if (paint === 'none')
        shape['pointer-events'] =
          style.hitTestTransparentFill === false ? 'visibleStroke' : 'all';
    } else if (fill && fill.type === 'pattern') {
      const pattern = WarDiagram.patterns.get(fill.pattern);
      if (pattern) {
        const ink = highContrast ? undefined : sanitizeDiagramPaint(fill.color);
        const ground = highContrast
          ? undefined
          : sanitizeDiagramPaint(fill.background);
        const scale =
          typeof fill.scale === 'number' && fill.scale > 0
            ? Math.min(20, Math.max(0.1, fill.scale))
            : 1;
        patterned = true;
        shape.fill = define(
          `pattern|${fill.pattern}|${ink}|${ground}|${scale}`,
          (id) => svg`
            <pattern id=${id} width=${pattern.size} height=${pattern.size} patternUnits="userSpaceOnUse" patternTransform=${`scale(${scale})`}>
              <rect class="pattern-ground" width=${pattern.size} height=${pattern.size} style=${styleMap(ground ? { fill: ground } : {})}></rect>
              <path class=${`pattern-ink${pattern.filled ? ' filled' : ''}`} d=${pattern.path} style=${styleMap(ink ? { [pattern.filled ? 'fill' : 'stroke']: ink } : {})}></path>
            </pattern>`,
        );
      }
    } else if (fill) {
      const gradient = normalizeDiagramGradient(fill);
      if (gradient) {
        const stops = gradient.stops.map(
          (stop) =>
            svg`<stop offset=${stop.offset} stop-opacity=${stop.opacity ?? 1} style=${styleMap({ 'stop-color': stop.color })}></stop>`,
        );
        shape.fill = define(`gradient|${JSON.stringify(gradient)}`, (id) =>
          gradient.type === 'radial'
            ? svg`<radialGradient id=${id}>${stops}</radialGradient>`
            : svg`<linearGradient id=${id} gradientTransform=${`rotate(${gradient.angle ?? 0} 0.5 0.5)`}>${stops}</linearGradient>`,
        );
      }
    }
    const number = (value: unknown, min: number, max: number) =>
      typeof value === 'number' && Number.isFinite(value)
        ? String(Math.max(min, Math.min(max, value)))
        : undefined;
    const set = (
      target: Record<string, string>,
      name: string,
      value: string | undefined,
    ) => {
      if (value !== undefined) target[name] = value;
    };
    set(shape, 'fill-opacity', number(style.fillOpacity, 0, 1));
    set(stroke, 'stroke', sanitizeDiagramPaint(authored('stroke')));
    set(stroke, 'stroke-opacity', number(style.strokeOpacity, 0, 1));
    set(
      stroke,
      'stroke-dasharray',
      normalizeDiagramDashArray(style.strokeDasharray),
    );
    if (['butt', 'round', 'square'].includes(style.strokeLinecap as string))
      stroke['stroke-linecap'] = style.strokeLinecap as string;
    if (['miter', 'round', 'bevel'].includes(style.strokeLinejoin as string))
      stroke['stroke-linejoin'] = style.strokeLinejoin as string;
    const alignment =
      style.strokeAlignment === 'inside' || style.strokeAlignment === 'outside'
        ? style.strokeAlignment
        : 'center';
    const width = number(style.strokeWidth, 0, 200);
    if (alignment === 'center') set(stroke, 'stroke-width', width);
    else {
      // Draw twice the width and keep the half on the wanted side. The value
      // is a plain number: Firefox rejects a unitless calc() here.
      stroke['stroke-width'] =
        width === undefined
          ? 'calc(2 * var(--war-diagram-node-stroke-width, 2px))'
          : String(Number(width) * 2);
      const reach = Number(width ?? 2) * 2 + 4;
      if (alignment === 'inside')
        stroke['clip-path'] = define(
          `clip|${index}|${path}`,
          (id) => svg`<clipPath id=${id}><path d=${path}></path></clipPath>`,
        );
      else
        stroke.mask = define(
          `mask|${index}|${path}|${reach}`,
          (id) => svg`
            <mask id=${id} maskUnits="userSpaceOnUse" x=${-reach} y=${-reach} width=${node.width + reach * 2} height=${node.height + reach * 2}>
              <rect x=${-reach} y=${-reach} width=${node.width + reach * 2} height=${node.height + reach * 2} fill="white"></rect>
              <path d=${path} fill="black"></path>
            </mask>`,
        );
    }
    const shadow = this.renderShadows
      ? normalizeDiagramShadow(style.shadow)
      : undefined;
    const group: Record<string, string> = {};
    set(group, 'opacity', number(style.opacity, 0, 1));
    if (shadow)
      group.filter = define(`shadow|${JSON.stringify(shadow)}`, (id) => {
        const reach =
          shadow.blur * 2 +
          shadow.spread +
          Math.max(Math.abs(shadow.offsetX), Math.abs(shadow.offsetY)) +
          4;
        return svg`
          <filter id=${id} filterUnits="userSpaceOnUse" x=${-reach} y=${-reach} width=${node.width + reach * 2} height=${node.height + reach * 2} color-interpolation-filters="sRGB">
            ${shadow.spread > 0 ? svg`<feMorphology in="SourceAlpha" operator="dilate" radius=${shadow.spread} result="spread"></feMorphology>` : nothing}
            <feGaussianBlur in=${shadow.spread > 0 ? 'spread' : 'SourceAlpha'} stdDeviation=${shadow.blur / 2}></feGaussianBlur>
            <feOffset dx=${shadow.offsetX} dy=${shadow.offsetY} result="offset"></feOffset>
            <feFlood flood-opacity=${shadow.opacity} style=${styleMap({ 'flood-color': shadow.color })}></feFlood>
            <feComposite in2="offset" operator="in"></feComposite>
            <feMerge><feMergeNode></feMergeNode><feMergeNode in="SourceGraphic"></feMergeNode></feMerge>
          </filter>`;
      });
    return {
      shape,
      stroke,
      group,
      alignment,
      patterned,
      label: sanitizeDiagramPaint(authored('color')),
    };
  }

  private renderNode(
    node: DiagramNode,
    index: number,
    defs: Map<string, { id: string; template: TemplateResult }>,
  ) {
    const geometry = getDiagramNodeGeometry(node, WarDiagram.shapes);
    if (geometry.pending) this.loadShapeSet(geometry.pending);
    const region = geometry.textRegion;
    const selected = this.selectedIds.includes(node.id);
    const paint = this.paintNode(node, geometry.path, index, defs);
    const split = paint.alignment !== 'center';
    const classes = `${selected ? ' selected' : ''}${paint.patterned ? ' patterned' : ''}`;
    return svg`
      <g
        class="diagram-node"
        data-node-id=${node.id}
        data-shape=${geometry.shape}
        transform=${`translate(${node.x} ${node.y})`}
        style=${styleMap(paint.group)}
        role="button"
        tabindex="0"
        aria-label=${nodeLabel(node) || node.id}
        aria-roledescription=${`${geometry.shape} node`}
        aria-pressed=${selected ? 'true' : 'false'}
        aria-disabled=${node.disabled ? 'true' : nothing}
        @click=${(event: MouseEvent) => this.onNodeClick(node.id, event)}
        @keydown=${(event: KeyboardEvent) => this.onNodeKeyDown(node.id, event)}
        @pointerenter=${() => this.setNodeState('hoveredId', node.id)}
        @pointerleave=${() => this.setNodeState('hoveredId', undefined)}
        @focus=${() => this.setNodeState('focusedId', node.id)}
        @blur=${() => this.setNodeState('focusedId', undefined)}
      >
        <path part="node" class=${`node${classes}`} d=${geometry.path} style=${styleMap(split ? { ...paint.shape, stroke: 'none' } : { ...paint.shape, ...paint.stroke })}></path>
        ${split ? svg`<path class=${`node-stroke${classes}`} d=${geometry.path} style=${styleMap(paint.stroke)}></path>` : nothing}
        ${geometry.decoration ? svg`<path class="node-decoration" d=${geometry.decoration} style=${styleMap(Object.fromEntries(Object.entries(paint.stroke).filter(([name]) => name !== 'clip-path' && name !== 'mask' && name !== 'stroke-width')))}></path>` : nothing}
        <text class="node-label" x=${region.x + region.width / 2} y=${region.y + region.height / 2} style=${styleMap(paint.label ? { fill: paint.label } : {})}>${nodeLabel(node)}</text>
        ${
          this.showAnchors
            ? geometry.anchors.map(
                (anchor) =>
                  svg`<circle part="anchor" class="anchor" data-anchor=${anchor.id} cx=${anchor.x} cy=${anchor.y} r="3.5"></circle>`,
              )
            : nothing
        }
      </g>
    `;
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
    const connectors = this.model.connectors;
    const parallel = groupDiagramParallelConnectors(connectors);
    const defs = new Map<string, { id: string; template: TemplateResult }>();
    const drawnNodes = renderedNodes.map((node, index) =>
      this.renderNode(node, index, defs),
    );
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
      <section
        class=${`frame${this.highContrastActive ? ' high-contrast' : ''}`}
        aria-label=${this.label}
      >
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
            @change=${(event: Event) => this.onZoomPreset(event)}
          >
            ${
              this.zoomPresets.includes(this.viewport.zoom)
                ? nothing
                : html`<option value="">Custom</option>`
            }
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
            ${connectors.map((connector) => this.renderConnector(connector, nodeById, parallel))}
            <defs>${[...defs.values()].map((entry) => entry.template)}</defs>
            ${drawnNodes}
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
