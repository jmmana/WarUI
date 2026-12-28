import { type DiagramConnector,type DiagramModelSnapshot } from '@warlockcode/warui-core/diagram/model';
import { type DiagramNodeStyle } from '@warlockcode/warui-core/diagram/style';
import type { PropertyDeclarations } from 'lit';
import { DiagramPropsModelViewport } from './diagram-props-model-viewport.js';
import type { DiagramExportNode } from './diagram-types.js';

export class DiagramPropsGridMotionConnectors extends DiagramPropsModelViewport {
  static override properties: PropertyDeclarations = {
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
    snapToGrid: { type: Number, attribute: 'snap-to-grid' },
    htmlOverlay: { type: Boolean, attribute: 'html-overlay' },
    fitOnLoad: { type: Boolean, attribute: 'fit-on-load' },
    exportNode: { attribute: false },
    wheelAction: { attribute: 'wheel-action' },
    toolbar: {},
  };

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

  declare snapToGrid: number;
  /**
   * Draws light-DOM children over the diagram: `slot="node:<id>"` inside a
   * node, `slot="edge:<id>"` on a connector and `slot="panel-top-left"` (or
   * another corner) as a fixed panel. Also keys the drawn items by id, so
   * live data updates keep their elements and focus. Exports keep the SVG
   * labels instead of the HTML.
   */
  declare htmlOverlay: boolean;
  /**
   * Draws your own content of a node in SVG and PNG exports, such as the HTML
   * slotted over it. The result is cleaned: no scripts, handlers or outside links.
   */
  declare exportNode: DiagramExportNode | undefined;
  /** Fits the content in view once, as soon as there are nodes and a measured size. */
  declare fitOnLoad: boolean;
  /** What the wheel does: `zoom` (default), `pan`, or `none` to scroll the page. */
  declare wheelAction: 'zoom' | 'pan' | 'none';
  /** `full` (default), `view` (zoom and fit only) or `none`. */
  declare toolbar: 'full' | 'view' | 'none';

  private clipboard: DiagramModelSnapshot | undefined;

  constructor() {
    super();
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
    this.snapToGrid = 0;
    this.htmlOverlay = false;
    this.fitOnLoad = false;
    this.wheelAction = 'zoom';
    this.toolbar = 'full';
  }
}
