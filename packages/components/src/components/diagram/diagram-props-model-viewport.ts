import { DEFAULT_DIAGRAM_LAYER } from '@warlockcode/warui-core/diagram/layers';
import { createDiagramModel,type DiagramModel } from '@warlockcode/warui-core/diagram/model';
import { createDiagramViewport,type DiagramViewportState } from '@warlockcode/warui-core/diagram/viewport';
import type { DiagramLayoutOptions,DiagramLayoutType } from '@warlockcode/warui-core/diagram/layout';
import type { PropertyDeclarations } from 'lit';
import { getDiagramHost } from './diagram-host.js';
import { layout,setLayout } from './diagram-options-layout.js';
import { DiagramBaseViewportData } from './diagram-base-viewport-data.js';
import type { DiagramTransformOptions } from './transform-controller.js';

export class DiagramPropsModelViewport extends DiagramBaseViewportData {
  static override properties: PropertyDeclarations = {
    model: { attribute: false },
    viewport: { attribute: false, state: true },
    selectedIds: { attribute: false, state: true },
    transformOptions: { attribute: false },
    selectionMode: { attribute: 'selection-mode' },
    clearOnBackgroundClick: { type: Boolean, attribute: 'clear-on-background-click' },
    selectionAnnouncement: { state: true },
    pointerBubbling: { type: Boolean, attribute: 'pointer-bubbling' },
    readOnly: { type: Boolean, attribute: 'read-only', reflect: true },
    readOnlyExceptions: { attribute: false },
    activeLayer: { attribute: 'active-layer' },
    nudgeStep: { type: Number, attribute: 'nudge-step' },
    soloLayer: { attribute: 'solo-layer' },
    lockIndicators: { type: Boolean, attribute: 'lock-indicators' },
    editPolicy: { attribute: false },
    dragAxis: { attribute: 'drag-axis' },
    selectableTypes: { attribute: false },
    connectorLayer: { attribute: 'connector-layer' },
    strictLock: { type: Boolean, attribute: 'strict-lock' },
    tooltipEnabled: { type: Boolean, attribute: 'tooltip-enabled' },
    tooltipTargets: { attribute: 'tooltip-targets' },
    tooltipTextField: { attribute: 'tooltip-text-field' },
    tooltipShowDelay: { type: Number, attribute: 'tooltip-show-delay' },
    tooltipHideDelay: { type: Number, attribute: 'tooltip-hide-delay' },
    tooltip: { state: true },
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
    layout: { attribute: 'layout', noAccessor: true, converter: { fromAttribute: (v: string | null) => v } },
  };

  declare model: DiagramModel;

  declare viewport: DiagramViewportState;

  declare selectedIds: string[];

  /** Direct manipulation: marquee, lasso, resize and rotate handles, guides, keyboard transform mode. */
  declare transformOptions: DiagramTransformOptions;

  /** Which clicks may select: nothing, one element, or several (Shift toggles). API calls ignore it. */
  declare selectionMode: 'none' | 'single' | 'multiple';

  /** Clicking empty canvas clears the selection. */
  declare clearOnBackgroundClick: boolean;

  declare selectionAnnouncement: string;

  /** When true a port or column event is also reported for its table. */
  declare pointerBubbling: boolean;

  /** View-only: gestures, shortcuts and toolbar commands that change the model are blocked. */
  declare readOnly: boolean;

  /** Layer that receives nodes added with addNode() (A11-F07). */
  declare activeLayer: string;

  /** Distance of one Alt+Arrow nudge of the selection, 0 turns nudging off; Shift multiplies by 10 (A07-F10). */
  declare nudgeStep: number;

  /** Shows only this layer while set (A11-F25). */
  declare soloLayer: string | undefined;

  /** Draws a padlock on locked nodes (A11-F15). */
  declare lockIndicators: boolean;

  /**
   * Called before a user action on a node; returning false denies it (A11-F24).
   * Use it for role-based rules.
   */
  declare editPolicy: ((request: { action: string; id: string }) => boolean) | undefined;

  /** Restricts node drags to one axis (A07-F09). */
  declare dragAxis: 'both' | 'x' | 'y';

  /** Node types the user may select; undefined allows all (A07-F19). */
  declare selectableTypes: readonly string[] | undefined;

  declare connectorLayer: 'below' | 'above';

  declare readOnlyExceptions: { actions?: string[]; layers?: string[] };

  /** Also blocks programmatic mutations while read-only. */
  declare strictLock: boolean;

  /** Shows a tooltip when the pointer rests on an item. */
  declare tooltipEnabled: boolean;

  /** Which items show tooltips. */
  declare tooltipTargets: 'nodes' | 'links' | 'both';

  /** Field of the item data that supplies the text; `id` and `label` are always available. */
  declare tooltipTextField: string;

  /** Milliseconds the pointer rests before the tooltip shows. */
  declare tooltipShowDelay: number;

  /** Milliseconds after the pointer leaves before the tooltip is removed. */
  declare tooltipHideDelay: number;

  declare tooltip:
    | { text: string; x: number; y: number; targetType: string; nodeId?: string; connectorId?: string }
    | undefined;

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

    /**
   * Layout settings: an options object, or a preset name (`hierarchical`,
   * `tree`, `radial`, `force`, `circular`, `grid`) that lays the diagram out
   * once drawn. The attribute is the string form; `manual` clears the layout.
   * Unknown names are ignored with a console warning.
   */
  get layout(): DiagramLayoutOptions { return layout(getDiagramHost(this)); }

  set layout(value: DiagramLayoutOptions | DiagramLayoutType | (string & {}) | 'manual' | null | undefined) { setLayout(getDiagramHost(this), value); }

  constructor() {
    super();
    this.model = createDiagramModel();
    this.layout = {};
    this.viewport = createDiagramViewport(800, 480);
    this.selectedIds = [];
    this.transformOptions = {};
    this.selectionMode = 'multiple';
    this.clearOnBackgroundClick = true;
    this.selectionAnnouncement = '';
    this.pointerBubbling = false;
    this.readOnly = false;
    this.activeLayer = DEFAULT_DIAGRAM_LAYER;
    this.nudgeStep = 0;
    this.soloLayer = undefined;
    this.lockIndicators = false;
    this.editPolicy = undefined;
    this.dragAxis = 'both';
    this.selectableTypes = undefined;
    this.connectorLayer = 'below';
    this.readOnlyExceptions = {};
    this.strictLock = false;
    this.tooltipEnabled = false;
    this.tooltipTargets = 'both';
    this.tooltipTextField = 'description';
    this.tooltipShowDelay = 400;
    this.tooltipHideDelay = 100;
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
  }
}
