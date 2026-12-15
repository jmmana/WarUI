import { css, html, LitElement, nothing, svg, unsafeCSS, type TemplateResult } from 'lit';
import { guard } from 'lit/directives/guard.js';
import type { DiagramPort } from '@warlockcode/warui-core/diagram/model';
import { unsafeSVG } from 'lit/directives/unsafe-svg.js';
import type { DiagramTransformOptions } from './transform-controller.js';
import { styleMap } from 'lit/directives/style-map.js';
import { themes } from '@warlockcode/warui-themes';
import {
  DiagramExportError,
  escapeDiagramXml,
  namespaceDiagramSvgIds,
  resolveDiagramRasterSize,
  setDiagramPngDpi,
} from '@warlockcode/warui-core/diagram/export';
import {
  DIAGRAM_GROUP_HEADER,
  getDiagramChildren,
  getDiagramParent,
  layoutDiagramGroups,
  validateDiagramParent,
  type DiagramGroupLayout,
} from '@warlockcode/warui-core/diagram/groups';
import {
  diagramLabelAccessibility,
  diagramNodeLabels,
  estimateDiagramLabelWidth,
  placeDiagramLabel,
} from '@warlockcode/warui-core/diagram/labels';
import {
  assertDiagramViewport,
  calculateDiagramEdgePan,
  constrainDiagramViewport,
  createDiagramViewport,
  ensureDiagramRectVisible,
  getDiagramContentBounds,
  diagramModelToScreen,
  diagramScreenToModel,
  fitDiagramViewportToRect,
  fitDiagramViewportToSelection,
  getDiagramVisibleRect,
  panDiagramViewport,
  resizeDiagramViewport,
  zoomDiagramViewportAt,
  type DiagramViewportState,
} from '@warlockcode/warui-core/diagram/viewport';
import { createDiagramViewportHistory } from '@warlockcode/warui-core/diagram/navigation';
import {
  createDiagramModel,
  type DiagramConnector,
  type DiagramJsonValue,
  type DiagramModel,
  type DiagramModelSnapshot,
  type DiagramNode,
  type DiagramPoint,
  type DiagramRect,
} from '@warlockcode/warui-core/diagram/model';
import {
  diagramPatterns,
  normalizeDiagramDashArray,
  normalizeDiagramGradient,
  normalizeDiagramShadow,
  resolveDiagramNodeStyle,
  sanitizeDiagramPaint,
  type DiagramNodeState,
  type DiagramNodeStyle,
  type DiagramPatternRegistry,
  type DiagramResolvedStyle,
} from '@warlockcode/warui-core/diagram/style';
import {
  diagramShapes,
  getDiagramNodeGeometry,
  getDiagramShapeAnchors,
  intersectDiagramShapeOutline,
  normalizeDiagramNode,
  resolveDiagramNodeSize,
  type DiagramLazyShapeSet,
  type DiagramNodeInput,
  type DiagramShapeAnchor,
  type DiagramShapeRegistry,
} from '@warlockcode/warui-core/diagram/shapes';
import {
  ER_NODE_TYPE,
  exportErSql,
  layoutErTables,
  ER_CARDINALITIES,
  ER_SQL_TYPES,
  createErTableNode,
  erColumnsOf as erColumnsOfNode,
  type ErCardinality,
  type ErColumn,
  ER_HEADER_HEIGHT,
  ER_ROW_HEIGHT,
  createErRelationship,
  applyErRelationship,
  erCardinalityOf,
  erPortPoint,
  refreshErTableNode,
  validateErRelationship,
} from '@warlockcode/warui-core/diagram/er';
import {
  deserializeDiagram,
  serializeDiagram,
  validateDiagramDocument,
  type DiagramValidationIssue,
} from '@warlockcode/warui-core/diagram/serialization';
import {
  layoutDiagram,
  getDiagramLayoutNames,
  type DiagramLayoutOptions,
  type DiagramLayoutType,
} from '@warlockcode/warui-core/diagram/layout';
import {
  bindDiagramData,
  reconcileDiagramData,
  type DiagramEdgeFields,
  type DiagramNodeFields,
  type DiagramReconcileMode,
} from '@warlockcode/warui-core/diagram/binding';
import {
  getDiagramDecorator,
  getDiagramPointAlongRoute,
  groupDiagramParallelConnectors,
  resolveDiagramDash,
  routeDiagramConnector,
  type DiagramDecoratorGeometry,
  type DiagramRoute,
} from '@warlockcode/warui-core/diagram/edges';
import { validateDiagramPath } from '@warlockcode/warui-core/diagram/path';
import { findDiagramElements, stepDiagramMatch } from '@warlockcode/warui-core/diagram/search';
import {
  DIAGRAM_TOKENS,
  normalizeDiagramTheme,
  type DiagramThemeName,
} from '@warlockcode/warui-core/diagram/theme';
import { type DiagramAnimationConfig } from '@warlockcode/warui-core/diagram/animation';
import {
  type DiagramMessages,
  type DiagramTextDirectionOption,
} from '@warlockcode/warui-core/diagram/i18n';
import {
  navigateDiagramDirection,
  stepDiagramOrder,
  type DiagramDirection,
} from '@warlockcode/warui-core/diagram/a11y';
import {
  buildDiagramSpatialIndex,
  type DiagramSpatialIndex,
  queryDiagramVisible,
} from '@warlockcode/warui-core/diagram/spatial';
import {
  DEFAULT_DIAGRAM_LAYER,
  addDiagramLayer,
  arrangeDiagramOrder,
  diagramNodeLayer,
  diagramNodeOpacity,
  isDiagramNodeLocked,
  isDiagramNodeVisible,
  normalizeDiagramLayers,
  removeDiagramLayer,
  renameDiagramLayer,
  reorderDiagramLayer,
  sortDiagramNodesByLayer,
  updateDiagramLayer,
  type DiagramArrange,
  type DiagramLayer,
} from '@warlockcode/warui-core/diagram/layers';
import {
  diagramIconLayout,
  diagramImageFitRect,
} from '@warlockcode/warui-core/diagram/node-content';
import { DiagramExtras } from './war-diagram-extras.js';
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
type ErEditor =
  | { kind: 'edge'; id: string; x: number; y: number }
  | { kind: 'column'; nodeId: string; columnId: string; x: number; y: number }
  | { kind: 'table'; nodeId: string; x: number; y: number };

function badgeWidth(text: string): number {
  return 10 + text.length * 6;
}

type SelectionSource = 'user' | 'api' | 'keyboard';

import {
  resolveDiagramPointerTarget,
  type DiagramPointerTarget,
} from './pointer-target.js';

function badgeOffset(tags: readonly string[], index: number): number {
  return tags.slice(0, index).reduce((sum, t) => sum + badgeWidth(t) + 3, 0);
}

/** Shared tokens a diagram pinned to `light` or `dark` overrides on itself. */
const PALETTE_TOKENS = [
  'surface', 'on-surface', 'primary', 'on-primary', 'primary-container',
  'on-primary-container', 'border', 'border-subtle', 'focus-ring',
  'danger', 'success',
] as const;
const palette = (name: 'light' | 'dark') =>
  PALETTE_TOKENS.map((n) => `--war-color-${n}:${themes[name][n]};`).join('');

let exportCounter = 0;

export interface DiagramSvgOptions {
  /** Space around the content in model units. Defaults to 24. */
  padding?: number;
  /** `surface` (default, the current canvas colour), `transparent` or any CSS colour. */
  background?: string;
  /** Resolve theme colours into each element (default true). */
  inlineStyles?: boolean;
  title?: string;
  description?: string;
}

export interface DiagramPngOptions {
  scale?: number;
  dpi?: number;
  padding?: number;
  background?: string;
  /** Largest output in pixels; defaults to 16 777 216. */
  maxPixels?: number;
}

const CHANGE_EVENTS = new Set([
  'node-add',
  'node-move',
  'node-resize',
  'transform-resize',
  'transform-rotate',
  'port-connect',
  'reconnect',
  'port-add',
  'port-update',
  'port-remove',
  'shape-change',
  'connector-add',
  'connector-remove',
  'table-add',
  'relationship-create',
  'relationship-change',
  'relationship-remove',
  'group-collapse',
  'group-expand',
  'group-parent-change',
]);

const LAYOUT_PRESETS = new Set<DiagramLayoutType>(['hierarchical', 'tree', 'radial', 'force', 'circular', 'grid', 'orgchart', 'mindmap', 'flowchart']);

let warnedTheme = false;

function nodeLabel(node: DiagramNode): string {
  const label = node.data?.label;
  return typeof label === 'string' ? label : node.id;
}

/**
 * Accessible SVG diagram surface backed by the framework-free DiagramModel.
 * @tag war-diagram
 * @fires {CustomEvent<{previous: DiagramViewportState, viewport: DiagramViewportState}>} war-viewport-change - The viewport changed.
 * @fires {CustomEvent<{type: string, count: number}>} war-layout-start - A layout is about to run. Cancelable: preventDefault() leaves every node where it is.
 * @fires {CustomEvent<{type: string, count: number}>} war-layout-cancel - A layout was cancelled from war-layout-start.
 * @fires {CustomEvent<{ids: string[], connectorIds: string[], added: string[], removed: string[], current: string[], source: 'user' | 'api' | 'keyboard'}>} war-selection-change - The selection changed. Fires once per change with the ids added and removed; never when nothing changed.
 * @fires {CustomEvent<{id: string}>} war-connector-click - A connector was clicked or activated with the keyboard.
 * @fires {CustomEvent<{id: string | null}>} war-connector-hover - The pointer entered or left a connector.
 * @fires {CustomEvent<{connector: DiagramConnector}>} war-connector-add - A connector was added with addConnector().
 * @fires {CustomEvent<{id: string}>} war-connector-remove - A connector was removed with removeConnector().
 * @fires {CustomEvent<{targetType: string, nodeId?: string, connectorId?: string, text: string}>} war-tooltip-showing - A tooltip is about to show; cancel it with preventDefault().
 * @fires {CustomEvent<{targetType: string, nodeId?: string, connectorId?: string, text: string}>} war-tooltip-shown - A tooltip is visible.
 * @fires {CustomEvent<{targetType: string, nodeId?: string, connectorId?: string}>} war-tooltip-hidden - A tooltip was removed.
 * @cssprop --war-diagram-tooltip-max-width - Widest a tooltip grows before its text wraps.
 * @fires {CustomEvent<{readOnly: boolean}>} war-read-only-change - Read-only mode was switched on or off.
 * @csspart surface - The interactive diagram surface.
 * @fires {CustomEvent<{id: string, node: DiagramNode}>} war-node-move - A node was dragged to a new position.
 * @fires {CustomEvent<{id: string, previous: {width: number, height: number}, size: {width: number, height: number}, clamped: boolean}>} war-node-resize - A node changed size.
 * @fires {CustomEvent<{theme: string, previous: string}>} war-theme-change - The theme changed at runtime.
 * @fires {CustomEvent<{ids: string[]}>} war-marquee-select - A rubber-band rectangle selected nodes.
 * @fires {CustomEvent<Record<string, unknown>>} war-port-enter - The pointer entered a port.
 * @fires {CustomEvent<Record<string, unknown>>} war-port-leave - The pointer left a port.
 * @fires {CustomEvent<Record<string, unknown>>} war-port-click - A port was clicked.
 * @fires {CustomEvent<Record<string, unknown>>} war-port-connect - A connector was created between two ports.
 * @fires {CustomEvent<Record<string, unknown>>} war-port-connect-rejected - A connection between ports was refused; `reason` says why.
 * @fires {CustomEvent<Record<string, unknown>>} war-reconnect - A connector end was moved to another port or detached to floating attachment.
 * @fires {CustomEvent<Record<string, unknown>>} war-reconnect-start - A connector end started to be dragged.
 * @fires {CustomEvent<Record<string, unknown>>} war-reconnect-cancel - A reconnect drag ended without a valid target.
 * @fires {CustomEvent<Record<string, unknown>>} war-port-add - A port was added.
 * @fires {CustomEvent<Record<string, unknown>>} war-port-update - A port was changed.
 * @fires {CustomEvent<Record<string, unknown>>} war-port-remove - A port was removed.
 * @fires {CustomEvent<{ids: string[]}>} war-lasso-select - A freeform lasso selected nodes.
 * @fires {CustomEvent<{ids: string[], nodes: unknown[]}>} war-transform-resize - Resize handles or keyboard transform mode resized nodes.
 * @fires {CustomEvent<{ids: string[], nodes: unknown[]}>} war-transform-rotate - The rotation handle rotated a node.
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
const emptyTransformOptions: DiagramTransformOptions = {};

export class WarDiagram extends WarElement {
  /** Loaded when one of their properties is set; `diagram/full` loads all. */
  static override features = {
    transform: {
      props: ['transformOptions'],
      load: () => import('./features/transform.js'),
    },
  };
  static override properties = {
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
    editor: { state: true },
    animationEnabled: { state: true },
    searchEnabled: { type: Boolean, attribute: 'search' },
    searchCaseSensitive: { type: Boolean, attribute: 'search-case-sensitive' },
    searchWholeWord: { type: Boolean, attribute: 'search-whole-word' },
    searchIncludeEdges: { type: Boolean, attribute: 'search-include-edges' },
    searchDimNonMatches: { type: Boolean, attribute: 'search-dim' },
    searchDimOpacity: { type: Number, attribute: 'search-dim-opacity' },
    searchWrapAround: { type: Boolean, attribute: 'search-wrap' },
    searchAutoFocusMatch: { type: Boolean, attribute: 'search-auto-focus' },
    findOpen: { state: true },
    findQuery: { state: true },
    findIds: { state: true },
    findIndex: { state: true },
    findAnnouncement: { state: true },
    theme: { attribute: 'theme', reflect: true },
    themeTransition: { type: Boolean, attribute: 'theme-transition' },
    animation: { attribute: false },
    locale: { reflect: false },
    messages: { attribute: false },
    fallbackLocales: { attribute: false },
    showMessageKeys: { type: Boolean, attribute: 'show-message-keys' },
    textDirection: { attribute: 'text-direction' },
    a11yEnabled: { type: Boolean, attribute: 'a11y' },
    a11yEntryNode: { attribute: 'a11y-entry-node' },
    a11yRememberLastFocus: {
      attribute: 'a11y-remember-last-focus',
      converter: {
        fromAttribute: (v: string | null) => v !== 'false' && v !== 'off',
      },
    },
    a11yArrowNavigation: { attribute: 'a11y-arrow-navigation' },
    a11yDirectionalCone: { type: Number, attribute: 'a11y-directional-cone' },
    a11yWrap: { type: Boolean, attribute: 'a11y-wrap' },
    a11yContainerRole: { attribute: 'a11y-container-role' },
    a11yNodeRoleDescription: { attribute: 'a11y-node-role-description' },
    a11yEdgeRoleDescription: { attribute: 'a11y-edge-role-description' },
    a11yConnectionCounts: {
      attribute: 'a11y-connection-counts',
      converter: {
        fromAttribute: (v: string | null) => v !== 'false' && v !== 'off',
      },
    },
    a11yGetNodeLabel: { attribute: false },
    a11yGetEdgeLabel: { attribute: false },
    a11yGetItemDescription: { attribute: false },
    rovingId: { state: true },
    a11yAnnouncement: { state: true },
    nodeFields: { attribute: false },
    edgeFields: { attribute: false },
    reconcile: {},
    layout: { attribute: 'layout', noAccessor: true, converter: { fromAttribute: (v: string | null) => v } },
    showTypes: { converter: { fromAttribute: (v: string | null) => v !== 'false' && v !== 'off' }, attribute: 'show-types' },
    preserveLayoutOnUpdate: { type: Boolean, attribute: 'preserve-layout' },
    groupPadding: { type: Number, attribute: 'group-padding' },
    showGroupBorder: { converter: { fromAttribute: (v: string | null) => v !== 'false' && v !== 'off' }, attribute: 'show-group-border' },
    collapsedSize: { attribute: false },
  };

  static override styles = [
    WarElement.styles,
    unsafeCSS(`:host{${DIAGRAM_TOKENS.map((t) => `--war-diagram-${t.name}:${t.default};`).join('')}}
:host([data-war-theme='light']){${palette('light')}}
:host([data-war-theme='dark']){${palette('dark')}}
.frame.theme-animate,.frame.theme-animate *{transition:background-color var(--war-diagram-motion-duration) var(--war-diagram-motion-easing),color var(--war-diagram-motion-duration) var(--war-diagram-motion-easing),fill var(--war-diagram-motion-duration) var(--war-diagram-motion-easing),stroke var(--war-diagram-motion-duration) var(--war-diagram-motion-easing)}`),
    css`
      :host {
        display: block;
        min-inline-size: 16rem;
        min-block-size: 12rem;
        color: var(--war-diagram-color-on-surface);
      }
      .frame {
        position: relative;
        display: flex;
        flex-direction: column;
        inline-size: 100%;
        block-size: 100%;
        min-block-size: inherit;
        border: 1px solid var(--war-diagram-color-border-subtle);
        border-radius: var(--war-diagram-radius-medium);
        overflow: hidden;
        background: var(--war-diagram-color-surface);
      }
      .toolbar {
        display: flex;
        align-items: center;
        gap: 0.375rem;
        padding: 0.375rem;
        border-block-end: 1px solid var(--war-diagram-color-border-subtle);
      }
      .toolbar button {
        min-inline-size: 2rem;
        min-block-size: 2rem;
        border: 1px solid var(--war-diagram-color-border-subtle);
        border-radius: var(--war-diagram-radius-small);
        background: var(--war-diagram-color-surface);
        color: var(--war-diagram-color-on-surface);
        font: inherit;
        cursor: pointer;
      }
      .toolbar button:hover {
        background: var(--war-diagram-color-primary-container);
      }
      .tool-check {
        display: inline-flex;
        align-items: center;
        gap: 0.25rem;
        font: 13px var(--war-diagram-font-family);
        color: var(--war-diagram-color-on-surface);
      }
      .tool-check.import {
        position: relative;
        cursor: pointer;
        padding: 0.25rem 0.5rem;
        border: 1px solid var(--war-diagram-color-border-subtle);
        border-radius: var(--war-diagram-radius-small);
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
        border: 1px solid var(--war-diagram-color-border-subtle);
        border-radius: var(--war-diagram-radius-small);
        background: var(--war-diagram-color-surface);
        color: var(--war-diagram-color-on-surface);
        text-align: center;
        font: inherit;
      }
      .scrollbars {
        display: flex;
        align-items: center;
        gap: 0.375rem;
        padding: 0.25rem 0.5rem;
        border-block-start: 1px solid var(--war-diagram-color-border-subtle);
      }
      .scrollbars input[type='range'] {
        min-inline-size: 0;
        accent-color: var(--war-diagram-color-primary);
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
      .find-bar {
        position: absolute;
        inset-block-start: 8px;
        inset-inline-end: 8px;
        z-index: 3;
        display: flex;
        gap: 6px;
        align-items: center;
        padding: 6px 8px;
        background: var(--war-diagram-color-surface);
        color: var(--war-diagram-color-on-surface);
        border: 1px solid var(--war-diagram-color-border);
        border-radius: var(--war-diagram-radius-small);
        font: 13px var(--war-diagram-font-family);
      }
      .find-ring {
        fill: none;
        stroke: var(--war-diagram-find);
        stroke-width: 2;
        stroke-dasharray: 6 3;
        pointer-events: none;
      }
      .find-ring.active {
        stroke: var(--war-diagram-find-active);
        stroke-width: 5;
        stroke-dasharray: none;
      }
      .finding-dim .find-other {
        opacity: var(--war-diagram-find-dim);
      }
      @media (forced-colors: active) {
        .find-ring,
        .find-ring.active {
          stroke: Highlight;
        }
      }
      .viewport-group {
        transform-box: view-box;
        transform-origin: 0 0;
      }
      .viewport-group.animate {
        transition: transform var(--war-diagram-motion-duration)
          var(--war-diagram-motion-easing);
      }
      svg {
        display: block;
        flex: 1 1 auto;
        inline-size: 100%;
        min-block-size: 0;
        touch-action: none;
        background-color: var(--war-diagram-color-surface);
        background-image: radial-gradient(
          var(--war-diagram-color-border-subtle) 1px,
          var(--war-diagram-color-surface) 1px
        );
        background-size: 1.25rem 1.25rem;
        cursor: grab;
      }
      svg:active {
        cursor: grabbing;
      }
      .page {
        fill: var(--war-diagram-color-surface);
        stroke: var(--war-diagram-color-border-subtle);
        stroke-width: 1;
      }
      .diagram-connector {
        color: var(--war-diagram-connector);
        outline: none;
      }
      .diagram-connector.selectable {
        cursor: pointer;
      }
      .diagram-connector.hover {
        color: var(--war-diagram-connector-hover);
      }
      .diagram-connector.selected {
        color: var(--war-diagram-selection);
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
      .lock-indicator rect { fill: var(--war-diagram-node-label); }
      .lock-indicator path { fill: none; stroke: var(--war-diagram-node-label); stroke-width: 1.5; }
      .diagram-connector:focus-visible .connector-hit {
        stroke: var(--war-diagram-color-focus-ring);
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
        fill: var(--war-diagram-color-surface);
      }
      .connector-decorator.fill-none {
        fill: none;
      }
      .connector-label {
        fill: var(--war-diagram-color-on-surface);
        font: 12px var(--war-diagram-font-family);
        text-anchor: middle;
        dominant-baseline: middle;
        pointer-events: none;
      }
      .connector-label.halo {
        paint-order: stroke;
        stroke: var(--war-diagram-color-surface);
        stroke-width: 4px;
        stroke-linejoin: round;
      }
      .node,
      .node-stroke {
        fill: var(--war-diagram-node-bg);
        stroke: var(--war-diagram-node-stroke);
        stroke-width: var(--war-diagram-node-stroke-width);
      }
      .node-stroke,
      .node-decoration {
        fill: none;
        pointer-events: none;
      }
      .node-decoration {
        stroke: var(--war-diagram-node-stroke);
        stroke-width: var(--war-diagram-node-stroke-width);
      }
      .pattern-ink {
        stroke: var(--war-diagram-node-stroke);
        fill: none;
      }
      .pattern-ink.filled {
        fill: var(--war-diagram-node-stroke);
        stroke: none;
      }
      .pattern-ground {
        fill: var(--war-diagram-node-bg);
      }
      .high-contrast .node,
      .high-contrast .node-stroke,
      .high-contrast .node-decoration {
        stroke: var(--war-diagram-color-on-surface);
      }
      .high-contrast .node:not(.patterned),
      .high-contrast .pattern-ground {
        fill: var(--war-diagram-color-surface);
      }
      .high-contrast .pattern-ink {
        stroke: var(--war-diagram-color-on-surface);
      }
      .high-contrast .pattern-ink.filled {
        fill: var(--war-diagram-color-on-surface);
      }
      .high-contrast .node-label {
        fill: var(--war-diagram-color-on-surface);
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
        fill: var(--war-diagram-color-surface);
        stroke: var(--war-diagram-color-focus-ring);
        stroke-width: 1.5;
        pointer-events: none;
      }
      .er-table {
        fill: var(--war-diagram-color-surface);
        stroke: var(--war-diagram-color-border);
        stroke-width: 1.5;
      }
      .er-table.selected {
        stroke: var(--war-diagram-color-focus-ring);
        stroke-width: 3;
      }
      .er-header {
        fill: var(--war-diagram-color-primary);
      }
      .er-title {
        fill: var(--war-diagram-color-on-primary);
        font: 600 14px var(--war-diagram-font-family);
        dominant-baseline: middle;
        pointer-events: none;
      }
      .er-cell {
        fill: var(--war-diagram-color-on-surface);
        font: 13px var(--war-diagram-font-family);
        dominant-baseline: middle;
        pointer-events: none;
      }
      .er-type {
        fill: var(--war-diagram-color-on-surface);
        font: 12px var(--war-diagram-font-family);
        dominant-baseline: middle;
        text-anchor: end;
        opacity: 0.7;
        pointer-events: none;
      }
      .er-row-line {
        stroke: var(--war-diagram-color-border-subtle);
      }
      .er-badge {
        fill: var(--war-diagram-color-primary-container);
        stroke: var(--war-diagram-color-primary);
      }
      .er-badge-text {
        fill: var(--war-diagram-color-on-primary-container);
        font: 600 9px var(--war-diagram-font-family);
        text-anchor: middle;
        dominant-baseline: middle;
        pointer-events: none;
      }
      .er-port {
        fill: var(--war-diagram-color-surface);
        stroke: var(--war-diagram-color-primary);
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
        fill: var(--war-diagram-color-success);
      }
      .er-resize {
        fill: transparent;
        cursor: ew-resize;
      }
      .er-ripple {
        fill: none;
        stroke: var(--war-diagram-color-primary);
        stroke-width: 2;
        opacity: 0;
        transform-box: fill-box;
        transform-origin: center;
        animation: er-ripple 1s ease-out both;
      }
      .er-dot {
        fill: var(--war-diagram-color-primary);
        stroke: var(--war-diagram-color-surface);
        stroke-width: 1.5;
      }
      .diagram-connector.drawing .connector {
        stroke-dasharray: 1;
        animation: er-draw 0.9s ease-out both;
      }
      .diagram-connector.flow .connector {
        stroke-dasharray: 8 6;
        animation: er-flow 0.8s linear infinite;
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
        .diagram-connector.drawing .connector,
        .diagram-connector.flow .connector {
          animation: none;
        }
        .er-effect {
          display: none;
        }
      }
      .er-handle {
        fill: var(--war-diagram-color-focus-ring);
        stroke: var(--war-diagram-color-surface);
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
        border: 1px solid var(--war-diagram-color-border);
        border-radius: var(--war-diagram-radius-small);
        background: var(--war-diagram-color-surface);
        color: var(--war-diagram-color-on-surface);
        font: 13px var(--war-diagram-font-family);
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
        color: var(--war-diagram-color-on-surface);
        background: var(--war-diagram-color-surface);
        border: 1px solid var(--war-diagram-color-border);
        border-radius: var(--war-diagram-radius-small);
      }
      .er-editor button {
        cursor: pointer;
      }
      .er-preview {
        pointer-events: none;
        fill: none;
        stroke: var(--war-diagram-color-primary);
        stroke-width: 2;
        stroke-dasharray: 6 4;
      }
      .er-preview.invalid {
        stroke: var(--war-diagram-color-danger);
      }
      .group-node .node {
        fill: var(--war-diagram-color-primary-container);
        fill-opacity: 0.35;
        stroke-dasharray: 6 4;
      }
      .group-node.collapsed .node {
        fill-opacity: 0.7;
        stroke-dasharray: none;
      }
      .group-node.no-border .node {
        stroke: none;
      }
      .group-title {
        text-anchor: start;
        font-weight: 600;
      }
      .group-toggle {
        cursor: pointer;
      }
      .group-toggle-hit {
        fill: transparent;
      }
      .group-chevron {
        fill: none;
        stroke: var(--war-diagram-color-on-surface);
        stroke-width: 2;
        stroke-linecap: round;
        stroke-linejoin: round;
      }
      .group-count {
        fill: var(--war-diagram-color-on-surface);
        font: 12px var(--war-diagram-font-family);
        text-anchor: end;
        dominant-baseline: middle;
        pointer-events: none;
      }
      .node-label {
        fill: var(--war-diagram-color-on-surface);
        font: 14px var(--war-diagram-font-family);
        text-anchor: middle;
        dominant-baseline: middle;
        pointer-events: none;
      }
      .tooltip {
        position: fixed;
        z-index: 10;
        max-inline-size: var(--war-diagram-tooltip-max-width);
        padding: 0.375rem 0.625rem;
        border-radius: 0.375rem;
        background: var(--war-diagram-tooltip-bg);
        color: var(--war-diagram-tooltip-text);
        font: 0.8125rem/1.3 var(--war-diagram-font-family);
        overflow-wrap: anywhere;
        white-space: pre-wrap;
        pointer-events: none;
      }
      .read-only-badge {
        position: absolute;
        inset-block-start: 0.5rem;
        inset-inline-end: 0.5rem;
        padding: 0.125rem 0.5rem;
        border-radius: 999px;
        background: var(--war-diagram-badge-bg);
        color: var(--war-diagram-badge-text);
        font: 0.75rem var(--war-diagram-font-family);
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
  /** Direct manipulation: marquee, lasso, resize and rotate handles, guides, keyboard transform mode. */
  declare transformOptions: DiagramTransformOptions;
  private get transformer() {
    return this.feature<typeof import('./features/transform.js')>(
      'transform',
    )?.controllerFor(this);
  }
  /** Which clicks may select: nothing, one element, or several (Shift toggles). API calls ignore it. */
  declare selectionMode: 'none' | 'single' | 'multiple';
  /** Clicking empty canvas clears the selection. */
  declare clearOnBackgroundClick: boolean;
  declare selectionAnnouncement: string;
  /** When true a port or column event is also reported for its table. */
  declare pointerBubbling: boolean;
  /** View-only: gestures, shortcuts and toolbar commands that change the model are blocked. */
  declare readOnly: boolean;
  /** Layers (`node.data.layer`) that stay editable and actions that stay usable in read-only mode. */
  /** Layer that receives nodes added with addNode() (A11-F07). */
  declare activeLayer: string;
  /** Whether connectors draw below or above the nodes (A11-F18). */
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
  /** Turns on the find bar (Ctrl/Cmd+F while the diagram has focus). */
  declare searchEnabled: boolean;
  declare searchCaseSensitive: boolean;
  declare searchWholeWord: boolean;
  declare searchIncludeEdges: boolean;
  declare searchDimNonMatches: boolean;
  declare searchDimOpacity: number;
  declare searchWrapAround: boolean;
  declare searchAutoFocusMatch: boolean;
  declare private findOpen: boolean;
  declare private findQuery: string;
  declare private findIds: string[];
  declare private findIndex: number;
  /** `light`, `dark`, or `auto` to follow the page's tokens. */
  declare theme: DiagramThemeName;
  /** Cross-fades colours when the theme changes. */
  declare themeTransition: boolean;
  /** Animation settings (A22): enabled, duration, easing, per-category overrides. */
  declare animation: DiagramAnimationConfig;
  /** BCP 47 locale of the chrome strings (A24). */
  declare locale: string;
  /** Message overrides by key; see DEFAULT_DIAGRAM_MESSAGES. */
  declare messages: DiagramMessages;
  declare fallbackLocales: readonly string[];
  declare showMessageKeys: boolean;
  declare textDirection: DiagramTextDirectionOption;
  /** Animation, localisation and direction services. */
  readonly extras = new DiagramExtras(this);
  /** Turns on the single tab stop, roving focus and arrow-key navigation. */
  declare a11yEnabled: boolean;
  /** `first`, `last-focused` or the id of the node that receives Tab focus. */
  declare a11yEntryNode: string;
  declare a11yRememberLastFocus: boolean;
  declare a11yArrowNavigation: 'spatial' | 'order' | 'off';
  /** Full angle, in degrees, of the cone searched by spatial navigation. */
  declare a11yDirectionalCone: number;
  declare a11yWrap: boolean;
  declare a11yContainerRole: 'application' | 'graphics-document' | 'group';
  declare a11yNodeRoleDescription: string;
  declare a11yEdgeRoleDescription: string;
  declare a11yConnectionCounts: boolean;
  declare a11yGetNodeLabel: ((node: DiagramNode) => string | undefined) | undefined;
  declare a11yGetEdgeLabel:
    | ((connector: DiagramConnector) => string | undefined)
    | undefined;
  declare a11yGetItemDescription:
    | ((item: { kind: 'node' | 'edge'; id: string }) => string | undefined)
    | undefined;
  declare private rovingId: string | undefined;
  declare private a11yAnnouncement: string;
  private lastFocusedItem: string | undefined;
  private hostTabindexDefaulted = false;
  private connectionCounts = new Map<string, { in: number; out: number }>();
  private findTimer: ReturnType<typeof setTimeout> | undefined;
  private findReturnFocus: HTMLElement | null = null;
  /** The selected relationship, when the selected connector is one. */
  private get selectedEdgeId(): string | undefined {
    const id = this.selectedConnectorIds[0];
    return id && this.getConnector(id)?.data?.er === true ? id : undefined;
  }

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

  /** Property names that feed node fields when data is bound with `setData()`. */
  declare nodeFields: DiagramNodeFields;
  /** Property names that feed edge fields when data is bound with `setData()`. */
  declare edgeFields: DiagramEdgeFields;
  /** `byKey` keeps existing nodes in place on `setData()`; `replace` starts over. */
  declare reconcile: DiagramReconcileMode;
  /** With `byKey`, nodes that already exist keep their position. */
  declare preserveLayoutOnUpdate: boolean;
  /** Automatic layout settings; with `autoRun` the layout runs after `setData()`. */
  private layoutOptions: DiagramLayoutOptions = {};

  /**
   * Layout settings: an options object, or a preset name (`hierarchical`,
   * `tree`, `radial`, `force`, `circular`, `grid`) that lays the diagram out
   * once drawn. The attribute is the string form; `manual` clears the layout.
   * Unknown names are ignored with a console warning.
   */
  get layout(): DiagramLayoutOptions {
    return this.layoutOptions;
  }

  set layout(value: DiagramLayoutOptions | DiagramLayoutType | (string & {}) | 'manual' | null | undefined) {
    const old = this.layoutOptions;
    if (typeof value === 'string') {
      if (value === 'manual') this.layoutOptions = {};
      else if (LAYOUT_PRESETS.has(value as DiagramLayoutType) || getDiagramLayoutNames().includes(value)) {
        this.layoutOptions = { ...old, type: value };
        void this.updateComplete.then(() => {
          if (this.model.nodes.length) this.runLayout();
        });
      } else {
        console.warn(`war-diagram: unknown layout "${value}", ignored.`);
        return;
      }
    } else this.layoutOptions = value ?? {};
    this.requestUpdate('layout', old);
  }
  /** Show column data types in ER tables. */
  declare showTypes: boolean;
  /** Space between a group frame and its children. */
  declare groupPadding: number;
  /** Draws the border of group frames. */
  declare showGroupBorder: boolean;
  /** Size of a collapsed group. */
  declare collapsedSize: { width: number; height: number };
  private boundWith: [DiagramNodeFields, DiagramEdgeFields] | undefined;
  private boundNodes: readonly Record<string, unknown>[] | undefined;
  private boundEdges: readonly Record<string, unknown>[] | undefined;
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
  private lastPointerModel: DiagramPoint | undefined;
  private pressed: { connectorId?: string; x: number; y: number } | undefined;
  private minimapPointer = false;
  private animationTimer: ReturnType<typeof setTimeout> | undefined;
  private resizeObserver: ResizeObserver | undefined;
  private readonly viewportHistory = createDiagramViewportHistory();
  private spaceHeld = false;
  private surfaceMeasured = false;

  constructor() {
    super();
    // Properties assigned before the element was defined sit on the instance
    // and would hide the class accessors: capture them and assign them again
    // once the instance is initialised (end of the constructor).
    const early = ['nodes', 'connectors', 'edges', 'options'].filter((key) =>
      Object.prototype.hasOwnProperty.call(this, key),
    );
    const earlyValues = early.map((key) => {
      const value = (this as unknown as Record<string, unknown>)[key];
      delete (this as unknown as Record<string, unknown>)[key];
      return value;
    });
    this.pendingUpgrade = early.map((key, i) => [key, earlyValues[i]] as const);
    this.model = createDiagramModel();
    this.viewport = createDiagramViewport(800, 480);
    this.selectedIds = [];
    this.selectionMode = 'multiple';
    this.clearOnBackgroundClick = true;
    this.selectionAnnouncement = '';
    this.pointerBubbling = false;
    this.readOnly = false;
    this.readOnlyExceptions = {};
    this.activeLayer = DEFAULT_DIAGRAM_LAYER;
    this.nudgeStep = 0;
    this.soloLayer = undefined;
    this.lockIndicators = false;
    this.editPolicy = undefined;
    this.dragAxis = 'both';
    this.selectableTypes = undefined;
    this.connectorLayer = 'below';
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
    this.transformOptions = emptyTransformOptions;
    this.motion = true;
    this.animatedEdges = false;
    this.relationshipRouting = 'orthogonal';
    this.allowSelfReference = false;
    this.animationEnabled = false;
    this.searchEnabled = false;
    this.searchCaseSensitive = false;
    this.searchWholeWord = false;
    this.searchIncludeEdges = false;
    this.searchDimNonMatches = true;
    this.searchDimOpacity = 0.25;
    this.searchWrapAround = true;
    this.searchAutoFocusMatch = true;
    this.findOpen = false;
    this.findQuery = '';
    this.findIds = [];
    this.findIndex = -1;
    this.findAnnouncement = '';
    this.theme = 'auto';
    this.themeTransition = false;
    this.animation = {};
    this.locale = 'en';
    this.messages = {};
    this.fallbackLocales = [];
    this.showMessageKeys = false;
    this.textDirection = 'auto';
    this.a11yEnabled = false;
    this.a11yEntryNode = 'first';
    this.a11yRememberLastFocus = true;
    this.a11yArrowNavigation = 'spatial';
    this.a11yDirectionalCone = 90;
    this.a11yWrap = false;
    this.a11yContainerRole = 'application';
    this.a11yNodeRoleDescription = '';
    this.a11yEdgeRoleDescription = 'connector';
    this.a11yConnectionCounts = true;
    this.a11yAnnouncement = '';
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
    this.nodeFields = {};
    this.edgeFields = {};
    this.reconcile = 'byKey';
    this.layout = {};
    this.showTypes = true;
    this.groupPadding = 16;
    this.showGroupBorder = true;
    this.collapsedSize = { width: 160, height: 40 };
    this.preserveLayoutOnUpdate = true;
  }

  private pendingUpgrade: readonly (readonly [string, unknown])[] = [];

  /** Keeps focus inside the diagram when the host itself is focused. */
  static override shadowRootOptions: ShadowRootInit = {
    ...LitElement.shadowRootOptions,
    delegatesFocus: true,
  };

  static override get observedAttributes(): string[] {
    return [...super.observedAttributes, 'nodes', 'edges', 'readonly', 'aria-label', 'aria-labelledby'];
  }

  override attributeChangedCallback(
    name: string,
    old: string | null,
    value: string | null,
  ): void {
    if (name === 'aria-label' || name === 'aria-labelledby') {
      this.requestUpdate();
    } else if (name === 'readonly') {
      // HTML presence semantics: any value, even an empty one, means true.
      this.readOnly = value !== null;
    } else if (name === 'nodes' || name === 'edges') {
      if (value === null) return;
      try {
        const parsed: unknown = JSON.parse(value);
        if (!Array.isArray(parsed)) throw new TypeError('expected an array');
        if (name === 'nodes') this.nodes = parsed as DiagramNodeInput[];
        else this.edges = parsed as DiagramConnector[];
      } catch (error) {
        console.warn(`war-diagram: the "${name}" attribute is not a JSON array.`, error);
      }
    } else super.attributeChangedCallback(name, old, value);
  }

  /** Edges of the diagram: an alias of `connectors`. */
  get edges(): DiagramConnector[] {
    return this.connectors;
  }

  set edges(value: readonly DiagramConnector[]) {
    this.connectors = value;
  }

  private appliedOptions: Record<string, unknown> | undefined;

  /**
   * Configuration in one object. Every key names a public property; unknown
   * keys are ignored with a console warning.
   */
  get options(): Record<string, unknown> | undefined {
    return this.appliedOptions;
  }

  set options(value: Record<string, unknown> | undefined) {
    this.appliedOptions = value;
    const known = new Set(
      Object.entries(WarDiagram.properties)
        .filter(([, def]) => !(def as { state?: boolean }).state)
        .map(([key]) => key),
    );
    for (const [key, v] of Object.entries(value ?? {})) {
      if (known.has(key) || key === 'nodes' || key === 'edges' || key === 'connectors')
        (this as unknown as Record<string, unknown>)[key] = v;
      else console.warn(`war-diagram: unknown option "${key}".`);
    }
  }

  /** Fits the whole diagram in view. */
  fitView(): void {
    this.fitToContent();
  }

  override connectedCallback(): void {
    for (const [key, value] of this.pendingUpgrade)
      (this as unknown as Record<string, unknown>)[key] = value;
    this.pendingUpgrade = [];
    super.connectedCallback();
    // A custom element constructor must not add attributes (createElement
    // throws otherwise), so the default tab stop is set here and never
    // replaces one the application provided.
    if (!this.hasAttribute('tabindex')) {
      if (!this.a11yEnabled) this.tabIndex = 0;
      this.hostTabindexDefaulted = true;
    }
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

  /** Whether read-only mode blocks edits of this node (or of the canvas with no id). */
  isLocked(nodeId?: string): boolean {
    const own = nodeId ? this.model.getNode(nodeId) : undefined;
    if (own && isDiagramNodeLocked(own, this.layerList)) return true;
    if (!this.readOnly) return false;
    const layer = nodeId ? this.model.getNode(nodeId)?.data?.layer : undefined;
    return !(
      typeof layer === 'string' && this.readOnlyExceptions.layers?.includes(layer)
    );
  }

  private strictBlocked(): boolean {
    return this.readOnly && this.strictLock;
  }

  protected override updated(changed: Map<PropertyKey, unknown>): void {
    // The host is not a tab stop of its own once the roving items are.
    // A negative tabindex on the host would hide the whole shadow tree from
    // Tab, so the default one is removed instead.
    if (changed.has('a11yEnabled') && this.hostTabindexDefaulted) {
      if (this.a11yEnabled) this.removeAttribute('tabindex');
      else this.tabIndex = 0;
    }
    if (changed.has('theme')) this.applyTheme();
    if (this.a11yEnabled) this.syncToolbarStops();
    else if (changed.has('a11yEnabled'))
      this.toolbarControls().forEach((c) => c.removeAttribute('tabindex'));
    if (
      changed.has('readOnly') &&
      (changed.get('readOnly') !== undefined || this.readOnly)
    )
      this.emit('read-only-change', { readOnly: this.readOnly });
    // An item removed while hovered reports leave before it is gone.
    const tip = this.tooltip;
    if (
      tip &&
      ((tip.nodeId && !this.model.getNode(tip.nodeId)) ||
        (tip.connectorId && !this.getConnector(tip.connectorId)))
    )
      this.hideTooltip();
    const hovered = this.hoverTarget;
    if (
      hovered &&
      ((hovered.nodeId && !this.model.getNode(hovered.nodeId)) ||
        (hovered.connectorId && !this.getConnector(hovered.connectorId)))
    ) {
      this.hoverTarget = undefined;
      this.emitPointerEvent('item-pointer-leave', new Event('removed'), {
        target: hovered,
      });
    }
    // Options are rendered after the select's own bindings, so its value is
    // applied once they exist.
    const preset = this.shadowRoot?.querySelector<HTMLSelectElement>(
      `select[aria-label="${this.extras.t('toolbar.zoomPreset')}"]`,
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
    const { nodes, hidden } = this.groupLayout();
    return getDiagramContentBounds(nodes.filter((n) => !hidden.has(n.id)));
  }

  /** Group frames fitted around their children, and what collapsed groups hide. */
  private groupLayout(): DiagramGroupLayout {
    return layoutDiagramGroups(this.model.nodes, {
      padding: this.groupPadding,
      collapsedSize: this.collapsedSize,
    });
  }

  /** Ids of the nodes whose `parentId` is `groupId`. */
  getChildren(groupId: string): string[] {
    return getDiagramChildren(this.model.nodes, groupId).map((n) => n.id);
  }

  /** Id of the group `id` belongs to, or undefined for a top-level node. */
  getParent(id: string): string | undefined {
    return getDiagramParent(this.model.nodes, id)?.id;
  }

  /**
   * Moves a node into a group, or to the top level with null. Throws when the
   * parent does not exist, is not a group, or sits inside the node.
   */
  setParent(id: string, parentId: string | null): void {
    if (!this.model.getNode(id)) throw new Error(`Unknown node ${id}.`);
    const reason = validateDiagramParent(this.model.nodes, id, parentId);
    if (reason) throw new Error(reason);
    this.record();
    this.model.updateNode(id, { parentId: parentId ?? '' });
    this.requestUpdate();
    this.emit('group-parent-change', { id, parentId });
  }

  /** Collapses a group; selected descendants hand the selection to the group. */
  collapseGroup(id: string): void {
    const node = this.model.getNode(id);
    if (!node?.isGroup || node.collapsed) return;
    this.model.updateNode(id, { collapsed: true });
    const { hidden } = this.groupLayout();
    if (this.selectedIds.some((s) => hidden.has(s)))
      this.commitSelection(
        [...this.selectedIds.filter((s) => !hidden.has(s)), id],
        this.selectedConnectorIds,
        'api',
      );
    if (this.focusedId && hidden.has(this.focusedId)) this.focusedId = id;
    this.requestUpdate();
    this.emit('group-collapse', { id });
  }

  /** Expands a group; the children return exactly where they were. */
  expandGroup(id: string): void {
    const node = this.model.getNode(id);
    if (!node?.isGroup || !node.collapsed) return;
    this.model.updateNode(id, { collapsed: false });
    this.requestUpdate();
    this.emit('group-expand', { id });
  }

  toggleGroup(id: string): void {
    if (this.model.getNode(id)?.collapsed) this.expandGroup(id);
    else this.collapseGroup(id);
  }

  collapseAllGroups(): void {
    for (const n of this.model.nodes) if (n.isGroup) this.collapseGroup(n.id);
  }

  expandAllGroups(): void {
    for (const n of this.model.nodes) if (n.isGroup) this.expandGroup(n.id);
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

  /** Switches the built-in theme. Only token values change: nothing is laid out again. */
  setTheme(theme: string): void {
    this.theme = theme as DiagramThemeName;
  }

  /** The resolved value of `--war-diagram-<name>` on the diagram root. */
  getToken(name: string): string {
    return getComputedStyle(this)
      .getPropertyValue(`--war-diagram-${name.replace(/^--war-diagram-/, '')}`)
      .trim();
  }

  private applyTheme(): void {
    const { theme, known } = normalizeDiagramTheme(this.theme);
    if (!known && !warnedTheme) {
      warnedTheme = true;
      console.warn(`war-diagram: unknown theme "${String(this.theme)}", using light.`);
    }
    const previous = this.getAttribute('data-war-theme') ?? 'auto';
    if (theme === 'auto') this.removeAttribute('data-war-theme');
    else this.setAttribute('data-war-theme', theme);
    if (previous !== theme && this.hasUpdated)
      this.emit('theme-change', { theme, previous });
  }

  private toolbarStop = 0;

  private toolbarControls(): HTMLElement[] {
    return [
      ...(this.shadowRoot?.querySelectorAll<HTMLElement>(
        '.toolbar button:not([disabled]), .toolbar select, .toolbar input',
      ) ?? []),
    ];
  }

  /** The toolbar is one tab stop of its own; arrows move between controls. */
  private syncToolbarStops(): void {
    const controls = this.toolbarControls();
    controls.forEach((c, i) =>
      c.setAttribute('tabindex', i === Math.min(this.toolbarStop, controls.length - 1) ? '0' : '-1'),
    );
  }

  private onToolbarFocusIn = (event: FocusEvent): void => {
    if (!this.a11yEnabled) return;
    const controls = this.toolbarControls();
    const at = controls.indexOf(event.target as HTMLElement);
    if (at >= 0 && at !== this.toolbarStop) {
      this.toolbarStop = at;
      this.syncToolbarStops();
    }
  };

  private onToolbarKeyDown = (event: KeyboardEvent): void => {
    if (!this.a11yEnabled) return;
    const target = event.target as HTMLElement;
    if (target.tagName === 'INPUT' || target.tagName === 'SELECT') return;
    const controls = this.toolbarControls();
    const at = controls.indexOf(target);
    if (at < 0) return;
    let next = at;
    if (event.key === 'ArrowRight') next = (at + 1) % controls.length;
    else if (event.key === 'ArrowLeft') next = (at - 1 + controls.length) % controls.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = controls.length - 1;
    else return;
    event.preventDefault();
    event.stopPropagation();
    controls[next]!.focus();
  };

  /** The id of the node or connector that has keyboard focus, if any. */
  get focusedItem(): string | undefined {
    return this.lastFocusedItem;
  }

  override focus(options?: FocusOptions): void {
    if (!this.a11yEnabled) {
      super.focus(options);
      return;
    }
    this.focusItem(this.entryItem(), options);
  }

  override blur(): void {
    const active = this.shadowRoot?.activeElement;
    if (active instanceof HTMLElement) active.blur();
    else super.blur();
  }

  /** The item Tab lands on: the remembered one, or the configured entry. */
  private entryItem(): string | undefined {
    const nodes = this.model.nodes;
    const exists = (id: string | undefined) =>
      id !== undefined &&
      (this.model.getNode(id) !== undefined || this.getConnector(id) !== undefined);
    if (exists(this.rovingId)) return this.rovingId;
    const entry = this.a11yEntryNode;
    if (entry === 'last-focused' && exists(this.lastFocusedItem))
      return this.lastFocusedItem;
    if (entry !== 'first' && entry !== 'last-focused' && exists(entry))
      return entry;
    const ordered = [...nodes].sort((a, b) => a.y - b.y || a.x - b.x || a.id.localeCompare(b.id));
    return ordered[0]?.id;
  }

  private entryNow: string | undefined;

  private tabStop(id: string): string {
    if (!this.a11yEnabled) return '0';
    return this.entryNow === id ? '0' : '-1';
  }

  private focusItem(id: string | undefined, options?: FocusOptions): void {
    if (!id) {
      this.shadowRoot?.querySelector<HTMLElement>('svg[part="surface"]')?.focus(options);
      return;
    }
    this.rovingId = id;
    const target = this.model.getNode(id) ?? this.getConnector(id);
    if (target && 'x' in target) this.ensureVisible(id, 24);
    void this.updateComplete.then(() => {
      this.shadowRoot
        ?.querySelector<HTMLElement>(
          `[data-node-id="${CSS.escape(id)}"],[data-connector-id="${CSS.escape(id)}"]`,
        )
        ?.focus(options);
    });
  }

  private onFrameFocusIn = (event: FocusEvent): void => {
    if (!this.a11yEnabled) return;
    const el = (event.target as Element | null)?.closest?.(
      '[data-node-id],[data-connector-id]',
    );
    const id = el?.getAttribute('data-node-id') ?? el?.getAttribute('data-connector-id') ?? undefined;
    if (!id || id === this.lastFocusedItem) return;
    const previous = this.lastFocusedItem;
    this.lastFocusedItem = id;
    this.rovingId = id;
    this.emit('focus-change', { previous: previous ?? null, next: id });
  };

  private onFrameFocusOut = (event: FocusEvent): void => {
    if (!this.a11yEnabled) return;
    const to = event.relatedTarget as Node | null;
    if (to && this.shadowRoot?.contains(to)) return;
    const previous = this.lastFocusedItem;
    if (!this.a11yRememberLastFocus) this.rovingId = undefined;
    if (previous) {
      this.lastFocusedItem = undefined;
      this.emit('focus-change', { previous, next: null });
    }
  };

  /**
   * Moves keyboard focus from `fromId` to the nearest node in `direction`.
   * Returns the id reached, or undefined when no node lies that way.
   */
  navigateDirection(fromId: string, direction: DiagramDirection): string | undefined {
    const nodes = this.model.nodes.map((n) => ({
      id: n.id, x: n.x, y: n.y, width: n.width, height: n.height,
    }));
    const connector = this.model.getNode(fromId) ? undefined : this.getConnector(fromId);
    const items = [...nodes];
    if (connector) {
      const a = this.model.getNode(connector.source.nodeId);
      const b = this.model.getNode(connector.target.nodeId);
      if (a && b)
        items.push({ id: fromId, x: (a.x + a.width / 2 + b.x + b.width / 2) / 2, y: (a.y + a.height / 2 + b.y + b.height / 2) / 2, width: 1, height: 1 });
    }
    let to: string | undefined;
    if (this.a11yArrowNavigation === 'order') {
      to = stepDiagramOrder(
        nodes,
        connector ? (nodes[0]?.id ?? fromId) : fromId,
        direction === 'right' || direction === 'down' ? 1 : -1,
        this.a11yWrap,
      );
    } else {
      to = navigateDiagramDirection(items, fromId, direction, {
        coneAngle: this.a11yDirectionalCone,
        wrap: this.a11yWrap,
      });
    }
    this.emit('navigate', { from: fromId, to: to ?? null, direction, result: to ? 'moved' : 'none' });
    if (!to) {
      this.a11yAnnouncement = `No node ${direction === 'up' || direction === 'down' ? direction === 'up' ? 'above' : 'below' : `to the ${direction}`}`;
      return undefined;
    }
    this.a11yAnnouncement = '';
    this.focusItem(to);
    return to;
  }

  /** Handles the arrow keys of a focused item. Returns true when consumed. */
  private onItemArrow(id: string, event: KeyboardEvent): boolean {
    if (!this.a11yEnabled || this.a11yArrowNavigation === 'off') return false;
    const direction = (
      { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' } as Record<string, DiagramDirection>
    )[event.key];
    if (!direction || event.altKey || event.ctrlKey || event.metaKey) return false;
    event.preventDefault();
    event.stopPropagation();
    this.navigateDirection(id, direction);
    return true;
  }

  private itemName(
    kind: 'node' | 'edge',
    id: string,
    item?: DiagramNode | DiagramConnector,
  ): { name: string; full: string } {
    let full = '';
    if (kind === 'node') {
      const node = (item as DiagramNode | undefined) ?? this.model.getNode(id);
      if (!node) return { name: id, full: id };
      full = this.a11yGetNodeLabel?.(node) ?? (typeof node.data?.label === 'string' ? node.data.label : '');
      if (!full.trim())
        full = `${node.type} ${this.model.nodes.findIndex((n) => n.id === id) + 1}`;
    } else {
      const c = (item as DiagramConnector | undefined) ?? this.getConnector(id);
      const a = c && this.model.getNode(c.source.nodeId);
      const b = c && this.model.getNode(c.target.nodeId);
      full =
        (c && this.a11yGetEdgeLabel?.(c)) ??
        (a && b
          ? `Connector from ${nodeLabel(a) || a.id} to ${nodeLabel(b) || b.id}`
          : `Connector ${this.model.connectors.findIndex((x) => x.id === id) + 1}`);
    }
    const name = full.length > 80 ? `${full.slice(0, 79)}\u2026` : full;
    return { name, full };
  }

  private itemDescription(kind: 'node' | 'edge', id: string, full: string, name: string): string | undefined {
    const custom = this.a11yGetItemDescription?.({ kind, id });
    if (custom !== undefined) return custom;
    const parts: string[] = [];
    if (full !== name) parts.push(full);
    if (kind === 'node' && this.a11yConnectionCounts) {
      const c = this.connectionCounts.get(id) ?? { in: 0, out: 0 };
      parts.push(`${c.in} incoming, ${c.out} outgoing ${c.in + c.out === 1 ? 'connection' : 'connections'}`);
    }
    return parts.length ? parts.join('. ') : undefined;
  }

  /** The accessible name of the container: aria-label, aria-labelledby or the label. */
  private containerName(nodeCount: number): string {
    const own = this.getAttribute('aria-label');
    const ref = this.getAttribute('aria-labelledby');
    if (ref) {
      const root = this.getRootNode() as Document | ShadowRoot;
      const text = ref
        .split(/\s+/)
        .map((i) => root.getElementById?.(i)?.textContent?.trim() ?? '')
        .filter(Boolean)
        .join(' ');
      if (text) return text;
    }
    return `${own || this.label || 'Diagram'}; ${nodeCount} nodes`;
  }

  /** The spatial index of the current nodes and connectors (virtualization). */
  get spatialIndex(): DiagramSpatialIndex {
    return buildDiagramSpatialIndex(this.model.nodes, this.model.connectors);
  }

  /**
   * Ids of the nodes and connectors that intersect the viewport, extended by
   * `buffer` model units on every side.
   */
  getVisibleElements(buffer = 0): { nodeIds: string[]; connectorIds: string[] } {
    const v = getDiagramVisibleRect(this.viewport);
    return queryDiagramVisible(
      this.model.nodes,
      this.model.connectors,
      {
        x: v.x - buffer,
        y: v.y - buffer,
        width: v.width + 2 * buffer,
        height: v.height + 2 * buffer,
      },
      this.spatialIndex,
    );
  }

  private lastVisibleKey = '';
  private pendingVisible: { nodeIds: string[]; connectorIds: string[] } | undefined;
  private visibleFrame: number | undefined;

  /** Fires `visible-change` at most once per animation frame, when the set changed. */
  private scheduleVisibleChange(nodeIds: string[], connectorIds: string[]): void {
    const key = `${nodeIds.join(',')}|${connectorIds.join(',')}`;
    if (key === this.lastVisibleKey) return;
    this.lastVisibleKey = key;
    this.pendingVisible = { nodeIds, connectorIds };
    if (this.visibleFrame !== undefined) return;
    this.visibleFrame = requestAnimationFrame(() => {
      this.visibleFrame = undefined;
      if (this.pendingVisible) this.emit('visible-change', this.pendingVisible);
    });
  }

  /** Every model mutation also fires `war-change` with the original event name. */
  protected override emit<T>(
    name: string,
    detail: T,
    options: { cancelable?: boolean } = {},
  ): boolean {
    const result = super.emit(name, detail, options);
    if (CHANGE_EVENTS.has(name)) super.emit('change', { type: name, detail });
    return result;
  }

  /** Opens the find bar and remembers where focus was. */
  openFind(): void {
    if (!this.searchEnabled) return;
    const active = this.shadowRoot?.activeElement;
    this.findReturnFocus = active instanceof HTMLElement ? active : null;
    this.findOpen = true;
    void this.updateComplete.then(() =>
      this.shadowRoot?.querySelector<HTMLInputElement>('.find-input')?.focus(),
    );
  }

  /** Closes the find bar, keeps the highlights and restores focus. */
  closeFind(): void {
    if (!this.findOpen) return;
    this.findOpen = false;
    const target = this.findReturnFocus;
    this.findReturnFocus = null;
    void this.updateComplete.then(() => {
      const active = this.findIndex >= 0 ? this.findIds[this.findIndex] : undefined;
      const match =
        this.searchAutoFocusMatch && active
          ? this.shadowRoot?.querySelector<HTMLElement>(
              `[data-node-id="${CSS.escape(active)}"],[data-connector-id="${CSS.escape(active)}"]`,
            )
          : null;
      (match ?? target ?? this.shadowRoot?.querySelector<HTMLElement>('svg[part="surface"]'))?.focus();
    });
  }

  /** Ids of the elements whose label matches, in reading order. */
  find(query: string): string[] {
    this.findQuery = query.slice(0, 500);
    this.findIds = findDiagramElements(
      this.model.nodes,
      this.model.connectors,
      this.findQuery,
      {
        caseSensitive: this.searchCaseSensitive,
        wholeWord: this.searchWholeWord,
        includeEdges: this.searchIncludeEdges,
      },
    );
    this.findIndex = this.findIds.length ? 0 : -1;
    this.emit('search-results', {
      query: this.findQuery,
      ids: this.findIds,
      total: this.findIds.length,
    });
    if (this.findIndex >= 0) this.activateMatch();
    return this.findIds;
  }

  findNext(): boolean {
    return this.stepMatch(1);
  }

  findPrevious(): boolean {
    return this.stepMatch(-1);
  }

  /** Removes the search highlights without touching the model. */
  clearHighlights(): void {
    this.findQuery = '';
    this.findIds = [];
    this.findIndex = -1;
    this.findAnnouncement = '';
  }

  declare private findAnnouncement: string;

  private stepMatch(direction: 1 | -1): boolean {
    const next = stepDiagramMatch(
      this.findIndex,
      this.findIds.length,
      direction,
      this.searchWrapAround,
    );
    if (next === undefined) return false;
    this.findIndex = next;
    this.activateMatch();
    return true;
  }

  private activateMatch(): void {
    const id = this.findIds[this.findIndex];
    if (!id) return;
    const node = this.model.getNode(id);
    const connector = node ? undefined : this.getConnector(id);
    const target = node ?? (connector ? this.model.getNode(connector.source.nodeId) : undefined);
    if (target) this.ensureVisible(target.id, 24);
    const label = node ? nodeLabel(node) : id;
    this.findAnnouncement = `Match ${this.findIndex + 1} of ${this.findIds.length}: ${label}`;
    this.emit('active-match-change', {
      index: this.findIndex,
      id,
      total: this.findIds.length,
    });
  }

  private onFindInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    clearTimeout(this.findTimer);
    this.findTimer = setTimeout(() => this.find(value), 150);
  }

  private onFindKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      clearTimeout(this.findTimer);
      this.closeFind();
    } else if (event.key === 'Enter') {
      event.preventDefault();
      event.stopPropagation();
      clearTimeout(this.findTimer);
      const input = event.target as HTMLInputElement;
      if (input.value !== this.findQuery) this.find(input.value);
      else this.stepMatch(event.shiftKey ? -1 : 1);
    }
  }

  private onFrameKeyDown = (event: KeyboardEvent): void => {
    if (!this.searchEnabled) return;
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'f') {
      event.preventDefault();
      this.openFind();
    } else if (event.key === 'F3') {
      event.preventDefault();
      this.stepMatch(event.shiftKey ? -1 : 1);
    }
  };

  private findClass(id: string): string {
    if (!this.findIds.length) return '';
    return this.findIds.includes(id) ? ' find-match' : ' find-other';
  }

  private findLinkClass(c: DiagramConnector): string {
    if (!this.findIds.length) return '';
    const ids = this.findIds;
    if (ids.includes(c.id)) return ' find-match';
    return ids.includes(c.source.nodeId) && ids.includes(c.target.nodeId)
      ? ' find-link'
      : ' find-other';
  }

  private renderFindBar() {
    if (!this.searchEnabled || !this.findOpen) return nothing;
    const total = this.findIds.length;
    const wrap = this.searchWrapAround;
    return html`<div class="find-bar" role="search">
      <label class="find-label">${this.extras.t('find.label')}
        <input class="find-input" type="search" .value=${this.findQuery}
          @input=${(e: Event) => this.onFindInput(e)} @keydown=${(e: KeyboardEvent) => this.onFindKeyDown(e)} />
      </label>
      <span class="find-count" aria-live="polite">${total ? this.extras.t('find.count', { index: this.findIndex + 1, total }) : this.findQuery ? this.extras.t('find.count', { index: 0, total: 0 }) : ''}</span>
      <button type="button" class="find-prev" aria-label=${this.extras.t('find.previous')}
        ?disabled=${!total || (!wrap && this.findIndex <= 0)} @click=${() => this.findPrevious()}>&uarr;</button>
      <button type="button" class="find-next" aria-label=${this.extras.t('find.next')}
        ?disabled=${!total || (!wrap && this.findIndex >= total - 1)} @click=${() => this.findNext()}>&darr;</button>
      <button type="button" class="find-close" aria-label=${this.extras.t('find.close')} @click=${() => this.closeFind()}>&times;</button>
    </div>`;
  }

  private findOverlay(nodeById: Map<string, DiagramNode>) {
    if (!this.findIds.length) return nothing;
    const active = this.findIds[this.findIndex];
    return this.findIds.map((id) => {
      const n = nodeById.get(id);
      if (!n) return nothing;
      return svg`<rect class=${`find-ring${id === active ? ' active' : ''}`} x=${n.x - 3} y=${n.y - 3} width=${n.width + 6} height=${n.height + 6} aria-hidden="true"></rect>`;
    });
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

  /**
   * Draws the diagram from plain records. `nodeFields` and `edgeFields` name the
   * properties to read. Existing nodes are reconciled by key (see `reconcile`).
   * Fires `war-data-bound` once and, when the diagram already had nodes,
   * `war-data-reconciled`.
   */
  setData(
    nodes: readonly Record<string, unknown>[],
    edges: readonly Record<string, unknown>[] = [],
  ): void {
    this.boundNodes = nodes ?? [];
    this.boundEdges = edges ?? [];
    this.applyBoundData();
  }

  /** Reads the last data given to `setData()` again, for example after `nodeFields` changed. */
  rebindData(): void {
    if (this.boundNodes) this.applyBoundData();
  }

  private applyBoundData(): void {
    this.boundWith = [this.nodeFields, this.edgeFields];
    const bound = bindDiagramData({
      nodes: this.boundNodes ?? [],
      edges: this.boundEdges ?? [],
      nodeFields: this.nodeFields,
      edgeFields: this.edgeFields,
    });
    const had = this.model.nodes.length > 0;
    const result = reconcileDiagramData(this.model.getSnapshot(), bound, {
      mode: this.reconcile,
      preserveLayout: this.preserveLayoutOnUpdate,
    });
    this.declaredNodes = result.nodes;
    this.declaredConnectors = result.connectors;
    this.rebuildModel();
    this.selectedIds = this.selectedIds.filter((id) => this.model.getNode(id));
    this.selectedConnectorIds = this.selectedConnectorIds.filter((id) =>
      this.model.connectors.some((c) => c.id === id),
    );
    this.requestUpdate();
    for (const warning of bound.warnings) console.warn(`WarDiagram: ${warning}`);
    this.emit('data-bound', {
      nodeCount: this.model.nodes.length,
      edgeCount: this.model.connectors.length,
      warnings: bound.warnings,
    });
    if (
      this.layout.autoRun &&
      (!had ||
        this.reconcile === 'replace' ||
        result.added.length === result.nodes.length)
    )
      this.runLayout();
    if (had)
      this.emit('data-reconciled', {
        mode: this.reconcile,
        added: result.added,
        removed: result.removed,
        updated: result.updated,
      });
  }

  protected override willUpdate(changed: Map<PropertyKey, unknown>): void {
    super.willUpdate(changed);
    if (
      this.boundNodes &&
      this.hasUpdated &&
      (this.nodeFields !== this.boundWith?.[0] ||
        this.edgeFields !== this.boundWith[1])
    )
      this.applyBoundData();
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
  selectConnector(
    id: string,
    options: { add?: boolean; source?: SelectionSource } = {},
  ): void {
    if (!this.getConnector(id)) return;
    const source = options.source ?? 'api';
    if (options.add) {
      this.commitSelection(
        this.selectedIds,
        this.selectedConnectorIds.includes(id)
          ? this.selectedConnectorIds.filter((item) => item !== id)
          : [...this.selectedConnectorIds, id],
        source,
      );
    } else this.commitSelection([], [id], source);
  }

  /** Deselects every node and connector. */
  clearSelection(source: SelectionSource = 'api'): void {
    this.commitSelection([], [], source);
  }

  /** Every selected node and connector id. */
  getSelection(): string[] {
    return [...this.selectedIds, ...this.selectedConnectorIds];
  }

  /** Replaces the selection. Unknown ids are ignored; works in every selectionMode. */
  select(ids: readonly string[], source: SelectionSource = 'api'): void {
    const nodes = ids.filter((id) => this.model.getNode(id));
    const connectors = ids.filter((id) => this.getConnector(id));
    this.commitSelection(nodes, connectors, source);
  }

  /** Removes ids from the selection. */
  deselect(ids: readonly string[], source: SelectionSource = 'api'): void {
    const drop = new Set(ids);
    this.commitSelection(
      this.selectedIds.filter((id) => !drop.has(id)),
      this.selectedConnectorIds.filter((id) => !drop.has(id)),
      source,
    );
  }

  /**
   * Single place where the selection changes: computes what was added and
   * removed, skips the event when nothing changed and announces the count.
   */
  private commitSelection(
    nodeIds: readonly string[],
    connectorIds: readonly string[],
    source: SelectionSource,
  ): boolean {
    const before = new Set(this.getSelection());
    const nodes = [...new Set(nodeIds)];
    const connectors = [...new Set(connectorIds)];
    const after = new Set([...nodes, ...connectors]);
    const added = [...after].filter((id) => !before.has(id));
    const removed = [...before].filter((id) => !after.has(id));
    if (!added.length && !removed.length) return false;
    this.selectedIds = nodes;
    this.selectedConnectorIds = connectors;
    this.selectionAnnouncement = after.size
      ? `${after.size} selected`
      : 'Selection cleared';
    this.emit('selection-change', {
      ids: nodes,
      connectorIds: connectors,
      added,
      removed,
      current: [...after],
      source,
    });
    const last = this.selectedIds.at(-1);
    if (last)
      this.emit('node-select', {
        id: last,
        ids: this.selectedIds,
        node: this.model.getNode(last),
      });
    return true;
  }

  /** Whether a click or tap may change the selection. */
  private userMaySelect(id?: string): boolean {
    if (this.selectionMode === 'none') return false;
    if (!id) return true;
    const node = this.model.getNode(id);
    if (this.selectableTypes && node && !this.selectableTypes.includes(node.type)) return false;
    return node?.data?.selectable !== false && this.can(id, 'select');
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
        class=${`diagram-connector${this.effect?.id === connector.id ? ' drawing' : ''}${this.animatedEdges && connector.data?.er === true && this.motionAllowed() ? ' flow' : ''}${this.findLinkClass(connector)}${selected ? ' selected' : ''}${hover ? ' hover' : ''}${selectable ? ' selectable' : ''}`}
        data-connector-id=${connector.id}
        data-route=${route.type}
        style=${styleMap(group)}
        role=${selectable ? 'button' : 'img'}
        tabindex=${selectable ? this.tabStop(connector.id) : nothing}
        aria-label=${this.a11yEnabled ? this.itemName('edge', connector.id, connector).name : name}
        aria-roledescription=${this.a11yEdgeRoleDescription || 'connector'}
        aria-describedby=${this.tooltip?.connectorId === connector.id ? 'war-diagram-tooltip' : nothing}
        aria-pressed=${selectable ? (selected ? 'true' : 'false') : nothing}
        @click=${(event: MouseEvent) => this.onConnectorClick(connector.id, event)}
        @keydown=${(event: KeyboardEvent) => this.onConnectorKeyDown(connector.id, event)}
        @pointerenter=${() => this.setHoveredConnector(connector.id)}
        @pointerleave=${() => this.setHoveredConnector(undefined)}
      >
        <path class="connector-hit" aria-hidden="true" d=${route.path} stroke-width=${Math.max(width, this.connectorHitWidth)}></path>
        <path part="connector" class="connector" pathLength="1" d=${route.path} style=${styleMap(line)}></path>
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
    if (this.connectorsSelectable && this.userMaySelect())
      this.selectConnector(id, {
        add: add && this.selectionMode === 'multiple',
        source: 'user',
      });
    if (this.getConnector(id)?.data?.er === true && !add) {
      const at = this.lastPointerModel ?? { x: 0, y: 0 };
      this.openEditor({ kind: 'edge', id, x: at.x, y: at.y });
    }
  }

  /** Clicks without a pointer press, such as those of assistive technology. */
  private onConnectorClick(id: string, event: MouseEvent): void {
    if (Math.abs(event.timeStamp - this.pointerSelectedAt) < 500) return;
    this.activateConnector(id, event.shiftKey);
  }

  private onConnectorKeyDown(id: string, event: KeyboardEvent): void {
    if (this.onItemArrow(id, event)) return;
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    event.stopPropagation();
    this.activateConnector(id, event.shiftKey);
  }

  addNode(node: DiagramNodeInput): void {
    const complete = this.completeNode(node);
    if (this.activeLayer !== DEFAULT_DIAGRAM_LAYER && complete.data?.layer === undefined)
      complete.data = { ...complete.data, layer: this.activeLayer };
    this.model.addNode(complete);
    this.requestUpdate();
    this.emit('node-add', { id: node.id });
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

  private down: { target: DiagramPointerTarget; x: number; y: number } | undefined;
  private hoverTarget: (DiagramPointerTarget & { key: string }) | undefined;
  private longPress: ReturnType<typeof setTimeout> | undefined;

  private targetItem(t: DiagramPointerTarget): unknown {
    if (t.connectorId) return this.getConnector(t.connectorId);
    const node = t.nodeId ? this.model.getNode(t.nodeId) : undefined;
    if (t.portId) return node?.ports?.find((p) => p.id === t.portId);
    return node;
  }

  /**
   * Emits one pointer event for the most specific target. With
   * `pointerBubbling` a port or column event is repeated for its table.
   */
  private emitPointerEvent(
    name: string,
    event: Event,
    options: {
      target?: DiagramPointerTarget;
      source?: 'pointer' | 'keyboard' | 'touch';
      cancelable?: boolean;
      client?: { x: number; y: number };
    } = {},
  ): boolean {
    const target =
      options.target ?? resolveDiagramPointerTarget(event.target as Element);
    const mouse = event as MouseEvent;
    const clientPoint = options.client ?? {
      x: mouse.clientX ?? 0,
      y: mouse.clientY ?? 0,
    };
    const diagramPoint = this.clientToModel(clientPoint) ?? clientPoint;
    const base = {
      diagramPoint,
      clientPoint,
      originalEvent: event,
      source: options.source ?? 'pointer',
    };
    let proceed = this.emit(
      name,
      { ...target, ...base, item: this.targetItem(target) },
      { cancelable: options.cancelable },
    );
    if (
      this.pointerBubbling &&
      (target.targetType === 'port' || target.targetType === 'column')
    ) {
      const owner: DiagramPointerTarget = {
        targetType: 'node',
        nodeId: target.nodeId,
      };
      proceed =
        this.emit(
          name,
          { ...owner, ...base, item: this.targetItem(owner) },
          { cancelable: options.cancelable },
        ) && proceed;
    }
    return proceed;
  }

  private onSurfaceClick = (event: MouseEvent): void => {
    // The surface captures the pointer, so the click may name the surface:
    // fall back to what the press landed on. A drag is not a click.
    const down = this.down;
    if (down && Math.hypot(event.clientX - down.x, event.clientY - down.y) >= 4)
      return;
    const direct = resolveDiagramPointerTarget(event.target as Element);
    const target =
      direct.targetType === 'canvas' && down && event.detail > 0
        ? down.target
        : direct;
    this.emitPointerEvent(
      target.targetType === 'canvas' ? 'canvas-click' : 'item-click',
      event,
      { target },
    );
  };

  private onSurfaceContextMenu = (event: MouseEvent): void => {
    const target = resolveDiagramPointerTarget(event.target as Element);
    const ok = this.emitPointerEvent(
      target.targetType === 'canvas' ? 'canvas-context-menu' : 'item-context-menu',
      event,
      { target, cancelable: true },
    );
    if (!ok) event.preventDefault();
  };

  private onSurfaceOver = (event: PointerEvent): void =>
    this.setHoverTarget(event.target as Element, event, 'pointer');

  private onSurfaceOut = (event: PointerEvent): void => {
    const next = event.relatedTarget as Element | null;
    if (next && this.shadowRoot?.contains(next)) return;
    this.setHoverTarget(null, event, 'pointer');
  };

  /** Emits balanced leave/enter events when the hovered or focused item changes. */
  private setHoverTarget(
    element: Element | null,
    event: Event,
    source: 'pointer' | 'keyboard',
  ): void {
    const next = element ? resolveDiagramPointerTarget(element) : undefined;
    const resolved =
      next && next.targetType !== 'canvas'
        ? {
            ...next,
            key: `${next.targetType}:${next.nodeId ?? ''}:${next.portId ?? next.columnId ?? ''}:${next.connectorId ?? ''}`,
          }
        : undefined;
    if (resolved?.key === this.hoverTarget?.key) return;
    const previous = this.hoverTarget;
    this.hoverTarget = resolved;
    this.syncTooltip(resolved, event);
    if (previous)
      this.emitPointerEvent('item-pointer-leave', event, {
        target: previous,
        source,
      });
    if (resolved)
      this.emitPointerEvent('item-pointer-enter', event, {
        target: resolved,
        source,
      });
  }

  private tooltipTimer: ReturnType<typeof setTimeout> | undefined;
  private tooltipSeq = 0;

  private tooltipText(target: DiagramPointerTarget): string {
    const field = this.tooltipTextField;
    const data = target.connectorId
      ? this.getConnector(target.connectorId)?.data
      : target.nodeId
        ? this.model.getNode(target.nodeId)?.data
        : undefined;
    const id = target.connectorId ?? target.nodeId ?? '';
    const value = field === 'id' ? id : (data?.[field] ?? (field === 'label' ? id : undefined));
    return typeof value === 'string' || typeof value === 'number' ? String(value) : '';
  }

  /** Schedules, or removes, the tooltip for the item under the pointer or focus. */
  private syncTooltip(target: DiagramPointerTarget | undefined, event: Event): void {
    if (this.tooltipTimer) clearTimeout(this.tooltipTimer);
    this.tooltipTimer = undefined;
    const seq = (this.tooltipSeq += 1);
    const wanted =
      this.tooltipEnabled &&
      target &&
      (target.connectorId
        ? this.tooltipTargets !== 'nodes'
        : this.tooltipTargets !== 'links');
    if (!wanted || !target) {
      if (this.tooltip) {
        if (this.tooltipHideDelay <= 0) this.hideTooltip();
        else this.tooltipTimer = setTimeout(() => this.hideTooltip(), this.tooltipHideDelay);
      }
      return;
    }
    const m = event as MouseEvent;
    const at = { x: (m.clientX ?? 0) + 12, y: (m.clientY ?? 0) + 16 };
    const show = () => {
      if (seq !== this.tooltipSeq) return;
      const text = this.tooltipText(target);
      if (!text) {
        this.hideTooltip();
        return;
      }
      const detail = { targetType: target.targetType, nodeId: target.nodeId, connectorId: target.connectorId, text };
      if (!this.emit('tooltip-showing', detail, { cancelable: true })) return;
      this.tooltip = { ...detail, ...at };
      this.emit('tooltip-shown', detail);
    };
    if (this.tooltipShowDelay <= 0) show();
    else this.tooltipTimer = setTimeout(show, this.tooltipShowDelay);
  }

  private hideTooltip(): void {
    const old = this.tooltip;
    if (!old) return;
    this.tooltip = undefined;
    this.emit('tooltip-hidden', { targetType: old.targetType, nodeId: old.nodeId, connectorId: old.connectorId });
  }

  private readonly keyHandled = new WeakSet<Event>();

  private keyboardPointerEvents(event: KeyboardEvent): void {
    if (this.keyHandled.has(event)) return;
    this.keyHandled.add(event);
    const origin = event.target as Element;
    const target = resolveDiagramPointerTarget(origin);
    if (target.targetType === 'canvas') return;
    const rect = origin.getBoundingClientRect?.();
    const client = rect
      ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
      : undefined;
    if (event.key === 'Enter')
      this.emitPointerEvent('item-click', event, {
        target,
        source: 'keyboard',
        client,
      });
    else if (
      event.key === 'ContextMenu' ||
      (event.key === 'F10' && event.shiftKey)
    ) {
      if (
        !this.emitPointerEvent('item-context-menu', event, {
          target,
          source: 'keyboard',
          client,
          cancelable: true,
        })
      )
        event.preventDefault();
    }
  }

  private startLongPress(event: PointerEvent): void {
    this.cancelLongPress();
    if (event.pointerType !== 'touch') return;
    const target = resolveDiagramPointerTarget(event.target as Element);
    this.longPress = setTimeout(() => {
      this.longPress = undefined;
      this.emitPointerEvent(
        target.targetType === 'canvas' ? 'canvas-context-menu' : 'item-context-menu',
        event,
        { target, source: 'touch', cancelable: true },
      );
    }, 500);
  }

  private cancelLongPress(): void {
    if (this.longPress) clearTimeout(this.longPress);
    this.longPress = undefined;
  }

  private onPointerDown = (event: PointerEvent): void => {
    const tf = this.feature<typeof import('./features/transform.js')>('transform');
    if (tf?.pointerDown(this, event)) return;
    this.startLongPress(event);
    this.down = {
      target: resolveDiagramPointerTarget(event.target as Element),
      x: event.clientX,
      y: event.clientY,
    };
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
    const target = event.target as Element;
    this.lastPointerModel =
      this.clientToModel({ x: event.clientX, y: event.clientY }) ?? undefined;
    const lockedNode = this.isLocked(
      target.closest('.diagram-node')?.getAttribute('data-node-id') ?? undefined,
    );
    const portEl = target.closest('.er-port');
    if (portEl && event.button === 0 && !lockedNode) {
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
    const handle = this.readOnly ? null : target.closest('.er-handle');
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
    if (
      event.button === 0 &&
      !target.closest('.er-editor') &&
      !lockedNode &&
      this.handleDoubleTap(event, target)
    )
      return;
    if (
      event.button === 0 &&
      !target.closest('.er-handle, .diagram-connector') &&
      !target.closest('.diagram-node') &&
      this.editor?.kind === 'edge'
    )
      this.editor = undefined;
    const resizeEl = target.closest('.er-resize');
    if (resizeEl && event.button === 0) {
      const id = resizeEl
        .closest('.diagram-node')
        ?.getAttribute('data-node-id');
      const node = id && !this.isLocked(id) ? this.model.getNode(id) : undefined;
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
    if (this.feature<typeof import('./features/transform.js')>('transform')?.pointerMove(this, event)) return;
    if (this.longPress && this.pressed === undefined) this.cancelLongPress();
    else if (this.longPress && Math.hypot(event.clientX - (this.pressed?.x ?? event.clientX), event.clientY - (this.pressed?.y ?? event.clientY)) > 4)
      this.cancelLongPress();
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
    if (this.draggedNode && (this.isLocked(this.draggedNode.id) || !this.can(this.draggedNode.id, 'move'))) return;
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
      const nextX = this.dragAxis === 'y' ? node.x : this.snap(point.x - this.draggedNode.offset.x);
      const nextY = this.dragAxis === 'x' ? node.y : this.snap(point.y - this.draggedNode.offset.y);
      // The rest of a multi-selection follows the dragged node (A07-F08).
      if (this.selectedIds.includes(node.id))
        for (const other of this.selectedIds)
          if (other !== node.id && this.can(other, 'move')) {
            const o = this.model.getNode(other)!;
            this.model.updateNode(other, { x: o.x + nextX - node.x, y: o.y + nextY - node.y });
          }
      this.model.updateNode(node.id, { x: nextX, y: nextY });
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
    if (this.feature<typeof import('./features/transform.js')>('transform')?.pointerUp(this, event)) return;
    this.cancelLongPress();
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
      else if (this.clearOnBackgroundClick && this.userMaySelect())
        this.clearSelection('user');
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
    if (this.feature<typeof import('./features/transform.js')>('transform')?.keyDown(this, event)) {
      event.preventDefault();
      return;
    }
    this.keyboardPointerEvents(event);
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') {
      event.preventDefault();
      if (this.readOnly) return;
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
      if (key === 'i' && this.selectionMode === 'multiple') {
        event.preventDefault();
        this.invertSelection();
        return;
      }
      if (event.code === 'BracketRight' || event.code === 'BracketLeft') {
        event.preventDefault();
        if (!this.readOnly)
          this.arrange(
            event.code === 'BracketRight'
              ? event.shiftKey ? 'front' : 'forward'
              : event.shiftKey ? 'back' : 'backward',
          );
        return;
      }
      if (key === 'c' && this.copySelection()) {
        event.preventDefault();
        return;
      }
      if (key === 'v') {
        event.preventDefault();
        if (!this.readOnly) this.paste();
        return;
      }
    }
    if (event.key === 'Escape' && !this.findOpen && !this.editor && (this.selectedIds.length || this.selectedConnectorIds.length)) {
      this.clearSelection();
      return;
    }
    if (event.key === 'Delete' || event.key === 'Backspace') {
      if (this.readOnly) return;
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
  // ---- transform host adapter ----------------------------------------

  private renderTransform() {
    return this.renderFeature('transform');
  }

  /** Adds a port to a node (see `transformOptions.ports`). */
  addPort(nodeId: string, port: DiagramPort): boolean {
    return (
      this.feature<typeof import('./features/transform.js')>('transform')?.addPort(
        this,
        nodeId,
        port,
      ) ?? false
    );
  }

  updatePort(nodeId: string, portId: string, patch: Partial<Omit<DiagramPort, 'id'>>): boolean {
    return (
      this.feature<typeof import('./features/transform.js')>('transform')?.updatePort(
        this,
        nodeId,
        portId,
        patch,
      ) ?? false
    );
  }

  removePort(nodeId: string, portId: string): boolean {
    return (
      this.feature<typeof import('./features/transform.js')>('transform')?.removePort(
        this,
        nodeId,
        portId,
      ) ?? false
    );
  }

  selectFromGesture(ids: readonly string[], additive: boolean): void {
    const next = additive ? [...this.selectedIds, ...ids] : ids;
    this.commitSelection(next, additive ? this.selectedConnectorIds : [], 'user');
  }

  emitTransform(name: string, detail: Record<string, unknown>): void {
    this.emit(name, detail as never);
  }

  announce(text: string): void {
    this.selectionAnnouncement = text;
  }

  // ---- history -------------------------------------------------------

  /** Pushes a snapshot (default: the current model) so the next change can be undone. */
  private record(
    snapshot: DiagramModelSnapshot = this.snapshotWithLayers(),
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

  private snapshotWithLayers(): DiagramModelSnapshot {
    return Object.assign(this.model.getSnapshot(), {
      layers: this.layerList.map((l) => ({ ...l })),
    });
  }

  private restore(snapshot: DiagramModelSnapshot): void {
    const layers = (snapshot as { layers?: DiagramLayer[] }).layers;
    if (layers) this.layerList = normalizeDiagramLayers(layers);
    for (const node of this.model.nodes) this.model.removeNode(node.id);
    for (const node of snapshot.nodes) this.model.addNode(node);
    for (const connector of snapshot.connectors)
      this.model.addConnector(connector);
    this.editor = undefined;
    this.commitSelection(
      this.selectedIds.filter((id) => this.model.getNode(id)),
      [],
      'api',
    );
    this.requestUpdate();
  }

  undo(): boolean {
    const previous = this.history.pop();
    if (!previous) return false;
    this.future.push(this.snapshotWithLayers());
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
    this.history.push(this.snapshotWithLayers());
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
    this.replaceConnector(applyErRelationship(connector, patch));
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
    this.selectedConnectorIds = this.selectedConnectorIds.filter(
      (c) => c !== id,
    );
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
    this.commitSelection([id], [], 'api');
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
    if (this.strictBlocked()) return;
    if (this.selectedEdgeId) {
      this.removeRelationship(this.selectedEdgeId);
      return;
    }
    if (!this.selectedIds.length) return;
    this.record();
    for (const id of this.selectedIds) if (this.can(id, 'delete')) this.model.removeNode(id);
    this.editor = undefined;
    this.commitSelection([], this.selectedConnectorIds, 'api');
    this.requestUpdate();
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
    if (this.isLocked('nodeId' in editor ? editor.nodeId : undefined)) return;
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
            this.commitSelection([node.id], [], 'user');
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
    const connector = createErRelationship(id, from, to, {
      routing:
        this.relationshipRouting === 'curved'
          ? 'bezier'
          : this.relationshipRouting,
      ...options,
    });
    this.record();
    this.model.addConnector(connector);
    this.requestUpdate();
    this.playConnectEffect(connector);
    this.emit('relationship-create', { id, connector });
    return id;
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
    const route = this.getConnectorRoute(fx.id);
    return svg`<g class="er-effect" pointer-events="none">
      ${ripple(fx.a, 'source')}${ripple(fx.b, 'target')}
      ${route ? svg`<circle class="er-dot" r="4"><animateMotion dur="0.9s" begin="0s" fill="freeze" path=${route.path}></animateMotion></circle>` : ''}
    </g>`;
  }

  private snap(value: number): number {
    return this.snapToGrid > 0
      ? Math.round(value / this.snapToGrid) * this.snapToGrid
      : value;
  }

  /**
   * Per-element permission: `data.permissions[action] === false` denies it, a
   * locked node denies everything but `select` (A07-F17).
   */
  can(id: string, action: 'select' | 'move' | 'resize' | 'delete' | 'edit' | 'connect'): boolean {
    const node = this.model.getNode(id);
    if (!node) return false;
    if (this.editPolicy?.({ action, id }) === false) return false;
    const permissions = node.data?.permissions;
    if (typeof permissions === 'object' && permissions !== null && !Array.isArray(permissions) && permissions[action] === false)
      return false;
    if (action === 'select') return true;
    // Granular flags: data.lockFlags = { move: true } locks only that action (A11-F14).
    const flags = node.data?.lockFlags;
    if (typeof flags === 'object' && flags !== null && !Array.isArray(flags) && flags[action] === true) return false;
    if (isDiagramNodeLocked(node, this.layerList)) return false;
    // A locked container locks its children (A07-F18).
    const parent = typeof node.data?.parent === 'string' ? this.model.getNode(node.data.parent) : undefined;
    return !(parent && !this.can(parent.id, action));
  }

  /** Locks single actions of nodes, e.g. `{ move: true }`; false clears them (A11-F14). */
  setNodeLockFlags(ids: readonly string[], flags: Partial<Record<'move' | 'resize' | 'delete' | 'edit' | 'connect', boolean>>): void {
    this.record();
    for (const id of ids) {
      const n = this.model.getNode(id);
      if (n) this.model.updateNode(id, { data: { ...n.data, lockFlags: { ...(n.data?.lockFlags as object | undefined), ...flags } } });
    }
    this.requestUpdate();
  }

  /** Rewrites the node order so it matches the drawn order: layers first (A11-F27). Returns whether it changed. */
  normalizeZOrder(): boolean {
    const nodes = this.model.nodes;
    const sorted = sortDiagramNodesByLayer(nodes, this.layerList);
    if (sorted.every((n, i) => n.id === nodes[i]!.id)) return false;
    this.record();
    const layers = this.layerList;
    const connectors = this.model.getSnapshot().connectors;
    this.restore({ nodes: sorted.map((n) => ({ ...n })), connectors });
    this.layerList = layers;
    return true;
  }

  /** Selects what is not selected and deselects the rest (A07-F04). */
  invertSelection(): void {
    const chosen = new Set(this.selectedIds);
    this.commitSelection(
      this.model.nodes.filter((n) => !chosen.has(n.id) && this.userMaySelect(n.id)).map((n) => n.id),
      [],
      'api',
    );
  }

  /** Moves the selected nodes by a distance; locked or protected nodes stay (A07-F10). */
  nudge(dx: number, dy: number, ids: readonly string[] = this.selectedIds): number {
    const movable = ids.filter((id) => this.can(id, 'move'));
    if (!movable.length || (!dx && !dy)) return 0;
    if (!this.emit('before-node-move', { ids: movable, dx, dy }, { cancelable: true })) return 0;
    this.record();
    for (const id of movable) {
      const n = this.model.getNode(id)!;
      this.model.updateNode(id, { x: this.snap(n.x + dx), y: this.snap(n.y + dy) });
      this.emit('node-move', { id, node: this.model.getNode(id) });
    }
    this.requestUpdate();
    return movable.length;
  }

  /** Selects every table. */
  selectAll(): void {
    this.commitSelection(
      this.model.nodes.map((n) => n.id),
      [],
      'api',
    );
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
    this.commitSelection([...map.values()], [], 'api');
    this.requestUpdate();
    return this.selectedIds;
  }

  /** The layout settings in effect. */
  getLayout(): DiagramLayoutOptions {
    return { ...this.layout };
  }

  /**
   * Arranges all nodes with the algorithm in `layout`, overridden by `overrides`.
   * `viewportAfter` decides the view: fitAll (default), keepCurrent, keepFocused
   * (the focused or selected node stays at the same screen position) or centerFocused.
   * Fires `war-layout-end`.
   */
  runLayout(overrides: DiagramLayoutOptions = {}): void {
    const options = { ...this.layout, ...overrides };
    const focusId = this.focusedId ?? this.selectedIds[0];
    const before = focusId ? this.model.getNode(focusId) : undefined;
    const screenBefore = before
      ? diagramModelToScreen(this.viewport, { x: before.x, y: before.y })
      : undefined;
    const type = options.type ?? 'hierarchical';
    const count = options.only?.length ?? this.model.nodes.length;
    if (!this.emit('layout-start', { type, count }, { cancelable: true })) {
      this.emit('layout-cancel', { type, count });
      return;
    }
    this.record();
    const layoutBefore = new Map(this.model.nodes.map((n) => [n.id, { x: n.x, y: n.y }]));
    const positions = layoutDiagram(
      this.model.nodes,
      this.model.connectors,
      options,
    );
    const duration =
      options.animate === true ? 300 : typeof options.animate === 'number' ? options.animate : 0;
    const reduced =
      this.ownerDocument.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const animated = duration > 0 && this.motionPolicy !== 'never' && !(reduced && this.motionPolicy === 'system');
    if (animated) this.tweenNodes(positions, duration);
    else
      for (const [id, at] of positions)
        this.model.updateNode(id, { x: this.snap(at.x), y: this.snap(at.y) });
    if (options.edgeRouting) {
      const routing = options.edgeRouting;
      this.restore({
        nodes: this.model.nodes,
        connectors: this.model.connectors.map((c) => ({ ...c, type: routing, points: undefined })),
      });
    }
    this.declaredNodes = this.model.nodes;
    this.declaredConnectors = this.model.connectors;
    this.extras.layoutFrom(layoutBefore);
    this.requestUpdate();
    const mode = options.viewportAfter ?? 'fitAll';
    const after = focusId ? this.model.getNode(focusId) : undefined;
    if (mode === 'keepFocused' && after && screenBefore) {
      const now = diagramModelToScreen(this.viewport, { x: after.x, y: after.y });
      this.setViewport({
        ...this.viewport,
        x: this.viewport.x + now.x - screenBefore.x,
        y: this.viewport.y + now.y - screenBefore.y,
      });
    } else if (mode === 'centerFocused' && after) {
      this.ensureVisible(after.id);
      const z = this.viewport.zoom;
      this.setViewport({
        ...this.viewport,
        x: after.x + after.width / 2 - this.viewport.width / (2 * z),
        y: after.y + after.height / 2 - this.viewport.height / (2 * z),
      });
    } else if (mode === 'fitAll' || mode === 'keepFocused' || mode === 'centerFocused') {
      const bounds = this.getContentBounds();
      if (bounds)
        this.setViewport(
          fitDiagramViewportToRect(this.viewport, bounds, {
            padding: options.fitPadding ?? 32,
            minZoom: this.minZoom,
            maxZoom: Math.min(this.maxZoom, options.maxZoomOnFit ?? this.maxZoom),
          }),
          { recordHistory: true, animate: true },
        );
    }
    this.emit('layout-end', { type, count: positions.size });
  }

  private layoutTween = 0;

  /** Moves the nodes to `target` over `duration` ms; each frame replaces the previous tween. */
  private tweenNodes(target: Map<string, { x: number; y: number }>, duration: number): void {
    const from = new Map([...target.keys()].map((id) => [id, { x: this.model.getNode(id)!.x, y: this.model.getNode(id)!.y }]));
    const token = ++this.layoutTween;
    const started = performance.now();
    const step = (now: number) => {
      if (token !== this.layoutTween) return;
      const t = Math.min(1, (now - started) / duration);
      const e = 1 - (1 - t) ** 3;
      for (const [id, to] of target) {
        const f = from.get(id)!;
        this.model.updateNode(id, {
          x: t === 1 ? this.snap(to.x) : Math.round(f.x + (to.x - f.x) * e),
          y: t === 1 ? this.snap(to.y) : Math.round(f.y + (to.y - f.y) * e),
        });
      }
      this.requestUpdate();
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /** Lays out only the selected nodes, anchored where they were (A06-F18). */
  layoutSelection(overrides: DiagramLayoutOptions = {}): void {
    if (!this.selectedIds.length) return;
    this.runLayout({ viewportAfter: 'keepCurrent', ...overrides, only: [...this.selectedIds] });
  }

  /** Current node positions keyed by id, for saving a layout (A06-F25). */
  getLayoutPositions(): Record<string, { x: number; y: number }> {
    return Object.fromEntries(this.model.nodes.map((n) => [n.id, { x: n.x, y: n.y }]));
  }

  /** Restores positions made by getLayoutPositions(); unknown ids are skipped. Returns how many moved. */
  applyLayoutPositions(positions: Record<string, { x: number; y: number }>): number {
    let moved = 0;
    this.record();
    for (const [id, at] of Object.entries(positions)) {
      const node = this.model.getNode(id);
      if (!node || !Number.isFinite(at?.x) || !Number.isFinite(at?.y)) continue;
      this.model.updateNode(id, { x: at.x, y: at.y });
      moved += 1;
    }
    this.declaredNodes = this.model.nodes;
    this.requestUpdate();
    return moved;
  }

  /** Arranges the tables in left-to-right layers following the relationships. */
  autoLayout(): void {
    if (this.strictBlocked()) return;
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

  /**
   * JSON text of the diagram. Fires `war-serialize` with the text.
   * @param options.includeViewport Include pan and zoom (default true).
   * @param options.pretty Indent with two spaces (default false).
   */
  saveToJSON(options: { includeViewport?: boolean; pretty?: boolean } = {}): string {
    const text = serializeDiagram(
      this.model,
      options.includeViewport === false ? undefined : this.viewport,
    );
    let json = options.pretty
      ? JSON.stringify(JSON.parse(text), null, 2)
      : text;
    if (this.layerList.length > 1 || this.layerList.some((l) => !l.visible || l.locked || l.opacity < 1)) {
      const doc = JSON.parse(json) as Record<string, unknown>;
      doc.layers = this.layerList.map((l) => ({ ...l }));
      json = JSON.stringify(doc, null, options.pretty ? 2 : undefined);
    }
    this.emit('serialize', { json });
    return json;
  }

  /**
   * Validates and loads a document (text or parsed object). On errors nothing
   * changes, `war-load-error` fires and the list of errors, each with its JSON
   * path, is returned. `merge` adds the nodes and connectors whose ids are
   * not used yet; `replace` (default) swaps the whole diagram.
   */
  loadFromJSON(
    doc: string | object,
    options: { mode?: 'replace' | 'merge'; strict?: boolean } = {},
  ): { ok: boolean; errors: DiagramValidationIssue[] } {
    let parsed: unknown = doc;
    if (typeof doc === 'string') {
      try {
        parsed = JSON.parse(doc);
      } catch {
        const errors = [{ path: '$', message: 'Diagram JSON is malformed.' }];
        this.emit('load-error', { errors });
        return { ok: false, errors };
      }
    }
    const errors = validateDiagramDocument(parsed, { strict: options.strict });
    if (errors.length) {
      this.emit('load-error', { errors });
      return { ok: false, errors };
    }
    const text = typeof doc === 'string' ? doc : JSON.stringify(doc);
    const loaded = deserializeDiagram(text);
    this.record();
    const savedLayers = (typeof doc === 'string' ? (JSON.parse(doc) as { layers?: unknown }) : (doc as { layers?: unknown })).layers;
    if (Array.isArray(savedLayers) && options.mode !== 'merge')
      this.layerList = normalizeDiagramLayers(savedLayers as Partial<DiagramLayer>[]);
    if (options.mode === 'merge') {
      const have = new Set(this.model.nodes.map((n) => n.id));
      const haveC = new Set(this.model.connectors.map((c) => c.id));
      for (const node of loaded.model.nodes)
        if (!have.has(node.id)) this.model.addNode(node);
      for (const c of loaded.model.connectors)
        if (!haveC.has(c.id) && this.model.getNode(c.source.nodeId) && this.model.getNode(c.target.nodeId))
          this.model.addConnector(c);
      this.requestUpdate();
    } else {
      this.restore(loaded.model);
      if (loaded.viewport) this.setViewport(loaded.viewport);
    }
    if (!loaded.viewport || options.mode === 'merge') this.fitToContent();
    this.emit('load', {
      mode: options.mode ?? 'replace',
      nodeCount: this.model.nodes.length,
      connectorCount: this.model.connectors.length,
    });
    return { ok: true, errors: [] };
  }

  private layerList: DiagramLayer[] = normalizeDiagramLayers([]);

  /** The layers, bottom first; the default layer is always there (A11-F01). */
  get layers(): readonly DiagramLayer[] {
    return this.layerList;
  }

  set layers(value: readonly Partial<DiagramLayer>[] | undefined) {
    this.layerList = normalizeDiagramLayers(value);
    this.requestUpdate();
  }

  private changeLayers(
    event: string,
    detail: Record<string, unknown>,
    next: () => DiagramLayer[],
  ): boolean {
    if (!this.emit(`before-${event}`, detail, { cancelable: true })) return false;
    this.record();
    this.layerList = next();
    this.requestUpdate();
    this.emit(event, detail);
    return true;
  }

  /** Adds a named layer on top (A11-F02). */
  addLayer(id: string, name?: string): boolean {
    if (this.layerList.some((l) => l.id === id) || !id.trim()) return false;
    return this.changeLayers('layer-add', { id }, () => addDiagramLayer(this.layerList, id, name));
  }

  renameLayer(id: string, name: string): boolean {
    if (!this.layerList.some((l) => l.id === id)) return false;
    return this.changeLayers('layer-change', { id, name }, () => renameDiagramLayer(this.layerList, id, name));
  }

  /** Deletes a layer; its nodes move to the default layer. */
  removeLayer(id: string): boolean {
    if (id === DEFAULT_DIAGRAM_LAYER || !this.layerList.some((l) => l.id === id)) return false;
    return this.changeLayers('layer-remove', { id }, () => {
      for (const n of this.model.nodes)
        if (n.data?.layer === id) this.model.updateNode(n.id, { data: { ...n.data, layer: DEFAULT_DIAGRAM_LAYER } });
      if (this.activeLayer === id) this.activeLayer = DEFAULT_DIAGRAM_LAYER;
      return removeDiagramLayer(this.layerList, id);
    });
  }

  setLayerVisible(id: string, visible: boolean): boolean {
    return this.changeLayers('layer-change', { id, visible }, () => updateDiagramLayer(this.layerList, id, { visible }));
  }

  setLayerLocked(id: string, locked: boolean): boolean {
    return this.changeLayers('layer-change', { id, locked }, () => updateDiagramLayer(this.layerList, id, { locked }));
  }

  setLayerOpacity(id: string, opacity: number): boolean {
    return this.changeLayers('layer-change', { id, opacity }, () => updateDiagramLayer(this.layerList, id, { opacity }));
  }

  /** Moves a layer in the stack; index 0 is the bottom (A11-F08). */
  moveLayer(id: string, index: number): boolean {
    return this.changeLayers('layer-change', { id, index }, () => reorderDiagramLayer(this.layerList, id, index));
  }

  /** Assigns nodes to a layer (A11-F06). */
  moveToLayer(ids: readonly string[], layerId: string): number {
    if (!this.layerList.some((l) => l.id === layerId)) return 0;
    const nodes = ids.map((id) => this.model.getNode(id)).filter((n) => n !== undefined);
    if (!nodes.length) return 0;
    this.record();
    for (const n of nodes) this.model.updateNode(n.id, { data: { ...n.data, layer: layerId } });
    this.requestUpdate();
    this.emit('layer-assign', { ids: nodes.map((n) => n.id), layerId });
    return nodes.length;
  }

  /** Locks or unlocks single nodes (A11-F13). */
  setNodeLocked(ids: readonly string[], locked: boolean): void {
    this.record();
    for (const id of ids) {
      const n = this.model.getNode(id);
      if (n) this.model.updateNode(id, { data: { ...n.data, locked } });
    }
    this.requestUpdate();
  }

  /** Layer id a node belongs to. */
  getNodeLayer(id: string): string | undefined {
    const n = this.model.getNode(id);
    return n ? diagramNodeLayer(n, this.layerList) : undefined;
  }

  /**
   * Changes the stacking of the selection, or of `ids` (A11-F09 to F11, F20).
   * Nodes of a container (`data.parent`) only move among their siblings.
   */
  arrange(action: DiagramArrange, ids: readonly string[] = this.selectedIds): boolean {
    const movable = ids.filter((id) => this.model.getNode(id) && !this.isLocked(id));
    if (!movable.length) return false;
    const order = this.model.nodes.map((n) => n.id);
    const parentOf = (id: string) => {
      const p = this.model.getNode(id)?.data?.parent;
      return typeof p === 'string' ? p : '';
    };
    const next = arrangeDiagramOrder(order, movable, action, parentOf);
    if (next.every((id, i) => id === order[i])) return false;
    if (!this.emit('before-arrange', { action, ids: movable }, { cancelable: true })) return false;
    this.record();
    const layers = this.layerList;
    const snapshot = this.model.getSnapshot();
    const byId = new Map(snapshot.nodes.map((n) => [n.id, n]));
    this.restore({ nodes: next.map((id) => byId.get(id)!), connectors: snapshot.connectors });
    this.layerList = layers;
    this.emit('arrange', { action, ids: movable });
    return true;
  }

  bringForward(ids?: readonly string[]): boolean {
    return this.arrange('forward', ids);
  }

  sendBackward(ids?: readonly string[]): boolean {
    return this.arrange('backward', ids);
  }

  bringToFront(ids?: readonly string[]): boolean {
    return this.arrange('front', ids);
  }

  sendToBack(ids?: readonly string[]): boolean {
    return this.arrange('back', ids);
  }

  exportSql(): string {
    return exportErSql(this.model.nodes, this.model.connectors);
  }

  /**
   * Standalone SVG of the content, with theme colours resolved so it renders
   * anywhere. Selection, find and group-toggle adornments are left out, ids
   * are unique per export, and the document carries `title` and `desc`.
   * A number is taken as the padding.
   */
  exportSvg(options: number | DiagramSvgOptions = {}): string {
    const opts = typeof options === 'number' ? { padding: options } : options;
    const padding = Number.isFinite(opts.padding) ? Math.max(0, opts.padding!) : 24;
    const surface = this.shadowRoot?.querySelector('svg');
    const group = surface?.querySelector('.viewport-group');
    const bounds = this.getContentBounds();
    const view = this.ownerDocument.defaultView;
    const x = (bounds?.x ?? 0) - padding;
    const y = (bounds?.y ?? 0) - padding;
    const w = (bounds?.width ?? 0) + padding * 2;
    const h = (bounds?.height ?? 0) + padding * 2;
    const title = escapeDiagramXml(opts.title ?? this.label ?? 'Diagram');
    const desc = escapeDiagramXml(
      opts.description ??
        `${this.model.nodes.length} nodes and ${this.model.connectors.length} connectors.`,
    );
    let body = '';
    if (surface && group && bounds) {
      // Adornments that must not leave the app: the live elements lose their
      // state classes while the styles are read, and come back afterwards.
      const state = [...group.querySelectorAll('.selected')];
      state.forEach((el) => el.classList.remove('selected'));
      const clone = group.cloneNode(true) as SVGGElement;
      clone.removeAttribute('style');
      if (opts.inlineStyles !== false) {
        const props = [
          'fill', 'stroke', 'stroke-width', 'stroke-dasharray', 'opacity',
          'fill-opacity', 'font-family', 'font-size', 'font-weight',
          'text-anchor', 'dominant-baseline', 'paint-order',
        ];
        const live = [...group.querySelectorAll('*')];
        const copies = [...clone.querySelectorAll('*')];
        live.forEach((el, i) => {
          const target = copies[i];
          if (!target || !view) return;
          const cs = view.getComputedStyle(el);
          target.setAttribute(
            'style',
            props.map((prop) => `${prop}:${cs.getPropertyValue(prop)}`).join(';'),
          );
        });
      }
      state.forEach((el) => el.classList.add('selected'));
      const helpers =
        '.er-port, .er-handle, .er-resize, .er-effect, .er-preview, .connector-hit, .er-row-hit, .er-title-hit, .page, .find-ring, .anchor, .group-toggle, .tooltip';
      clone.querySelectorAll(helpers).forEach((e) => e.remove());
      clone
        .querySelectorAll('[tabindex], [role], [aria-selected], [aria-label], [aria-description]')
        .forEach((e) => {
          for (const name of ['tabindex', 'aria-selected', 'aria-description'])
            e.removeAttribute(name);
        });
      body = new XMLSerializer().serializeToString(clone);
    }
    const choice = opts.background ?? 'surface';
    const bg =
      choice === 'transparent'
        ? ''
        : choice === 'surface'
          ? view?.getComputedStyle(surface ?? this).getPropertyValue('background-color') || ''
          : (sanitizeDiagramPaint(choice) ?? '');
    const fill = bg && bg !== 'transparent' && !/[,/]\s*0\s*\)$/.test(bg)
      ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${escapeDiagramXml(bg)}"/>`
      : '';
    exportCounter += 1;
    return namespaceDiagramSvgIds(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${w}" height="${h}" role="img"><title>${title}</title><desc>${desc}</desc>${fill}${body}</svg>`,
      `war-export-${exportCounter}-`,
    );
  }

  /**
   * PNG of the content. `scale` is pixels per model unit, `dpi` sets the
   * resolution recorded in the file (and the scale when none is given).
   * Throws a DiagramExportError when the output would exceed `maxPixels`
   * or when the browser refuses to read the canvas. A number is the scale.
   */
  async exportPng(options: number | DiagramPngOptions = {}): Promise<Blob> {
    const opts = typeof options === 'number' ? { scale: options } : options;
    const bounds = this.getContentBounds();
    if (!bounds) throw new DiagramExportError('Nothing to export.');
    const padding = Number.isFinite(opts.padding) ? Math.max(0, opts.padding!) : 24;
    const size = resolveDiagramRasterSize(
      bounds.width + padding * 2,
      bounds.height + padding * 2,
      opts,
    );
    const svgText = this.exportSvg({
      padding,
      background: opts.background ?? 'surface',
    });
    const image = new Image();
    const url = URL.createObjectURL(
      new Blob([svgText], { type: 'image/svg+xml' }),
    );
    try {
      await new Promise<void>((resolve, reject) => {
        image.onload = () => resolve();
        image.onerror = () =>
          reject(new DiagramExportError('Could not render the diagram.'));
        image.src = url;
      });
      const canvas = this.ownerDocument.createElement('canvas');
      canvas.width = size.width;
      canvas.height = size.height;
      const context = canvas.getContext('2d');
      if (!context)
        throw new DiagramExportError('The browser cannot create a canvas this large. Use a lower scale.');
      context.drawImage(image, 0, 0, size.width, size.height);
      const blob = await new Promise<Blob>((resolve, reject) => {
        try {
          canvas.toBlob(
            (b) => (b ? resolve(b) : reject(new DiagramExportError('PNG failed. The canvas may be too large; use a lower scale.'))),
            'image/png',
          );
        } catch {
          reject(new DiagramExportError('The canvas is tainted by a cross-origin image and cannot be exported.'));
        }
      });
      const bytes = setDiagramPngDpi(new Uint8Array(await blob.arrayBuffer()), size.dpi);
      return new Blob([bytes as BlobPart], { type: 'image/png' });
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

  /** Extra labels of a node, such as a "has notes" badge; positions follow the node bounds. */
  private renderNodeLabels(node: DiagramNode, relative: boolean) {
    const labels = node.labels?.length
      ? diagramNodeLabels(node).filter((l) => l.visible !== false)
      : [];
    if (!labels.length) return nothing;
    return svg`<g class="node-labels" aria-hidden="true" transform=${relative ? `translate(${-node.x} ${-node.y})` : nothing}>
      ${labels.map((label) => {
        const at = placeDiagramLabel(node, label);
        const size = label.style?.fontSize ?? 11;
        const width = estimateDiagramLabelWidth(label);
        const left =
          at.textAnchor === 'start' ? at.x - 5 : at.textAnchor === 'end' ? at.x + 5 - width : at.x - width / 2;
        const top = at.baseline === 'hanging' ? at.y - 3 : at.baseline === 'middle' ? at.y - size / 2 - 3 : at.y - size - 3;
        return svg`<g class="node-label-extra" data-label-id=${label.id}>
          ${label.style?.background ? svg`<rect x=${left} y=${top} width=${width} height=${size + 6} rx="4" fill=${label.style.background}></rect>` : nothing}
          <text x=${at.textAnchor === 'start' ? at.x : at.textAnchor === 'end' ? at.x : at.x} y=${label.style?.background ? top + (size + 6) / 2 : at.y} text-anchor=${at.textAnchor} dominant-baseline=${label.style?.background ? 'middle' : at.baseline} font-size=${size} font-weight=${label.style?.fontWeight ?? nothing} fill=${label.style?.color ?? 'currentColor'}>${label.text}</text>
        </g>`;
      })}
    </g>`;
  }

  private renderErTable(node: DiagramNode) {
    const columns = erColumnsOfNode(node);
    const selected = this.selectedIds.includes(node.id);
    const badges = (c: (typeof columns)[number]) =>
      [
        c.pk ? 'PK' : '',
        c.fk ? 'FK' : '',
        c.unique ? 'UQ' : '',
        c.nullable ? 'NULL' : '',
      ].filter(Boolean);
    // Panning re-renders the same tables: the subtree is only diffed when
    // something it draws changed.
    const counts = this.connectionCounts.get(node.id);
    const key = [
      node.x, node.y, node.width, node.height, selected, this.connecting !== undefined,
      this.findClass(node.id), this.tabStop(node.id), this.a11yEnabled,
      this.a11yConnectionCounts, this.a11yNodeRoleDescription, counts?.in, counts?.out,
      this.a11yEnabled ? this.itemName('node', node.id, node).name : '',
      JSON.stringify(node.data), JSON.stringify(node.ports), JSON.stringify(node.labels), this.tooltip?.nodeId === node.id && !this.tooltip.connectorId,
    ].join('|');
    return guard([key], () => svg`<g class=${`diagram-node er-node${this.connecting ? ' connecting' : ''}${this.findClass(node.id)}`} data-node-id=${node.id}
        role="option" tabindex=${this.tabStop(node.id)} aria-selected=${selected ? 'true' : 'false'}
        aria-label=${this.a11yEnabled ? this.itemName('node', node.id, node).name : `Table ${diagramLabelAccessibility(node).name ?? nodeLabel(node)}, ${columns.length} columns`}
        aria-description=${this.a11yEnabled ? `${columns.length} columns${this.a11yConnectionCounts ? `. ${(this.connectionCounts.get(node.id)?.in ?? 0)} incoming, ${(this.connectionCounts.get(node.id)?.out ?? 0)} outgoing connections` : ''}` : (diagramLabelAccessibility(node).description ?? nothing)}
        aria-roledescription=${this.a11yNodeRoleDescription || 'table'}
        aria-describedby=${this.tooltip?.nodeId === node.id && !this.tooltip.connectorId ? 'war-diagram-tooltip' : nothing}
        @focus=${() => this.setNodeState('focusedId', node.id)}
        @blur=${() => this.setNodeState('focusedId', undefined)}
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
          ${this.showTypes ? svg`<text class="er-type" x=${node.x + node.width - 12} y=${y + ER_ROW_HEIGHT / 2}>${c.type}</text>` : nothing}
        </g>`;
      })}
      <rect class="er-resize" x=${node.x + node.width - 4} y=${node.y + ER_HEADER_HEIGHT} width="8" height=${Math.max(0, node.height - ER_HEADER_HEIGHT)}></rect>
      ${this.renderNodeLabels(node, false)}
      ${(node.ports ?? []).map((p) => svg`<circle class="er-port" data-port-id=${p.id} cx=${node.x + p.x} cy=${node.y + p.y} r="5" role="presentation"></circle>`)}
    </g>`);
  }

  private groupCounts = new Map<string, number>();

  private onNodeClick(id: string, event: MouseEvent): void {
    if (Math.abs(event.timeStamp - this.pointerSelectedAt) < 500) return;
    this.selectNode(id, event);
  }

  private selectNode(id: string, event: MouseEvent | KeyboardEvent): void {
    if (!this.userMaySelect(id)) return;
    const source = event.type === 'keydown' ? 'keyboard' : 'user';
    if (event.shiftKey && this.selectionMode === 'multiple') {
      this.commitSelection(
        this.selectedIds.includes(id)
          ? this.selectedIds.filter((selectedId) => selectedId !== id)
          : [...this.selectedIds, id],
        this.selectedConnectorIds,
        source,
      );
    } else this.commitSelection([id], [], source);
  }

  private onNodeKeyDown(id: string, event: KeyboardEvent): void {
    const node = this.model.getNode(id);
    if (node?.isGroup) {
      const toggles =
        event.key === ' ' ||
        (event.shiftKey && (event.key === 'ArrowLeft' || event.key === 'ArrowRight'));
      if (toggles) {
        event.preventDefault();
        event.stopPropagation();
        if (event.key === 'ArrowLeft') this.collapseGroup(id);
        else if (event.key === 'ArrowRight') this.expandGroup(id);
        else this.toggleGroup(id);
        return;
      }
    }
    const arrows: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    const step = arrows[event.key];
    if (this.nudgeStep > 0 && event.altKey && step && !this.readOnly) {
      event.preventDefault();
      event.stopPropagation();
      const d = this.nudgeStep * (event.shiftKey ? 10 : 1);
      this.nudge(step[0] * d, step[1] * d, this.selectedIds.includes(id) ? this.selectedIds : [id]);
      return;
    }
    if ((event.key === 'Home' || event.key === 'End') && this.a11yEnabled) {
      const list = this.model.nodes;
      const target = event.key === 'Home' ? list[0] : list.at(-1);
      if (target) {
        event.preventDefault();
        event.stopPropagation();
        this.focusItem(target.id);
        if (event.shiftKey && this.selectionMode === 'multiple') this.commitSelection([...new Set([...this.selectedIds, target.id])], this.selectedConnectorIds, 'keyboard');
      }
      return;
    }
    if (event.ctrlKey && (event.key === ' ' || event.key === 'Enter') && this.selectionMode === 'multiple' && this.userMaySelect(id)) {
      event.preventDefault();
      event.stopPropagation();
      this.commitSelection(
        this.selectedIds.includes(id) ? this.selectedIds.filter((x) => x !== id) : [...this.selectedIds, id],
        this.selectedConnectorIds,
        'keyboard',
      );
      return;
    }
    if (this.onItemArrow(id, event)) return;
    this.keyboardPointerEvents(event);
    if (this.isLocked(id) && event.key !== 'Enter' && event.key !== ' ') return;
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

  /** Icon (from the local registry) and image content of a node, read from `data.icon` and `data.image`. */
  private renderNodeMedia(node: DiagramNode) {
    const icon = node.data?.icon;
    const image = node.data?.image as { src?: string; fit?: 'contain'; alt?: string } | undefined;
    const parts = [];
    if (typeof icon === 'string') {
      const l = diagramIconLayout(node, { name: icon, size: Number(node.data?.iconSize) || undefined });
      if (l.svg) parts.push(svg`<svg class="node-icon" part="node-icon" aria-hidden="true" x=${l.rect.x} y=${l.rect.y} width=${l.rect.width} height=${l.rect.height}>${unsafeSVG(l.svg)}</svg>`);
    }
    if (image?.src && /^(https?:|\/|data:image\/)/i.test(image.src)) {
      const r = diagramImageFitRect(node, { width: node.width, height: node.height }, image.fit ?? 'contain');
      parts.push(svg`<image class="node-image" part="node-image" href=${image.src} x=${r.x} y=${r.y} width=${r.width} height=${r.height} role="img" aria-label=${image.alt ?? ''}></image>`);
    }
    return parts.length ? parts : nothing;
  }

  private renderNode(
    node: DiagramNode,
    index: number,
    defs: Map<string, { id: string; template: TemplateResult }>,
  ) {
    if (node.type === ER_NODE_TYPE) return this.renderErTable(node);
    const geometry = getDiagramNodeGeometry(node, WarDiagram.shapes);
    if (geometry.pending) this.loadShapeSet(geometry.pending);
    const region = geometry.textRegion;
    const selected = this.selectedIds.includes(node.id);
    const paint = this.paintNode(node, geometry.path, index, defs);
    const split = paint.alignment !== 'center';
    const classes = `${selected ? ' selected' : ''}${paint.patterned ? ' patterned' : ''}`;
    const isGroup = node.isGroup === true;
    const collapsed = isGroup && node.collapsed === true;
    const hiddenCount = this.groupCounts.get(node.id) ?? 0;
    return svg`
      <g
        class=${`diagram-node${isGroup ? ` group-node${collapsed ? ' collapsed' : ''}${this.showGroupBorder ? '' : ' no-border'}` : ''}${this.findClass(node.id)}`}
        data-node-id=${node.id}
        data-shape=${geometry.shape}
        transform=${`translate(${node.x} ${node.y})${node.rotation ? ` rotate(${node.rotation} ${node.width / 2} ${node.height / 2})` : ''}`}
        style=${styleMap(paint.group)}
        role="option"
        tabindex=${this.tabStop(node.id)}
        aria-label=${this.a11yEnabled ? this.itemName('node', node.id, node).name : (node.labels?.length ? diagramLabelAccessibility(node).name : undefined) ?? (nodeLabel(node) || node.id)}
        aria-description=${this.a11yEnabled ? (() => { const n = this.itemName('node', node.id, node); return this.itemDescription('node', node.id, n.full, n.name) ?? nothing; })() : diagramLabelAccessibility(node).description ?? nothing}
        aria-roledescription=${this.a11yNodeRoleDescription || (isGroup ? 'group' : `${geometry.shape} node`)}
        aria-expanded=${isGroup ? (collapsed ? 'false' : 'true') : nothing}
        aria-describedby=${this.tooltip?.nodeId === node.id && !this.tooltip.connectorId ? 'war-diagram-tooltip' : nothing}
        aria-selected=${selected ? 'true' : 'false'}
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
        ${
          isGroup
            ? svg`<text class="node-label group-title" x="12" y=${collapsed ? node.height / 2 : DIAGRAM_GROUP_HEADER / 2}>${nodeLabel(node)}</text>
              <g class="group-toggle" data-group-toggle aria-hidden="true" transform=${`translate(${node.width - 22} ${(collapsed ? node.height : DIAGRAM_GROUP_HEADER) / 2})`}
                @click=${(event: MouseEvent) => { event.stopPropagation(); this.toggleGroup(node.id); }}
                @pointerdown=${(event: Event) => event.stopPropagation()}>
                <rect class="group-toggle-hit" x="-10" y="-10" width="20" height="20"></rect>
                <path class="group-chevron" d=${collapsed ? 'M-3 -5L3 0L-3 5' : 'M-5 -3L0 3L5 -3'}></path>
              </g>
              ${collapsed ? svg`<text class="group-count" x=${node.width - 36} y=${node.height / 2}>${hiddenCount}</text>` : nothing}`
            : svg`<text class="node-label" x=${region.x + region.width / 2} y=${region.y + region.height / 2} style=${styleMap(paint.label ? { fill: paint.label } : {})}>${nodeLabel(node)}</text>`
        }
        ${this.renderNodeMedia(node)}
        ${this.renderNodeLabels(node, true)}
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
    const groups = this.groupLayout();
    const nodes = groups.nodes.filter((n) => !groups.hidden.has(n.id));
    const nodeById = new Map(nodes.map((node) => [node.id, node]));
    this.groupCounts = groups.descendantCount;
    this.entryNow = this.a11yEnabled ? this.entryItem() : undefined;
    if (this.a11yEnabled && this.a11yConnectionCounts) {
      this.connectionCounts = new Map();
      for (const c of this.model.connectors) {
        const o = this.connectionCounts.get(c.source.nodeId) ?? { in: 0, out: 0 };
        o.out += 1;
        this.connectionCounts.set(c.source.nodeId, o);
        const i = this.connectionCounts.get(c.target.nodeId) ?? { in: 0, out: 0 };
        i.in += 1;
        this.connectionCounts.set(c.target.nodeId, i);
      }
    }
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
    const allConnectors = this.model.connectors.filter(
      (c) => !groups.hidden.has(c.source.nodeId) && !groups.hidden.has(c.target.nodeId),
    );
    let renderedNodes = sortDiagramNodesByLayer(nodes, this.layerList).filter(
      (n) =>
        isDiagramNodeVisible(n, this.layerList) &&
        (!this.soloLayer || diagramNodeLayer(n, this.layerList) === this.soloLayer),
    );
    const shown = new Set(renderedNodes.map((n) => n.id));
    let connectors = allConnectors.filter(
      (c) => shown.has(c.source.nodeId) && shown.has(c.target.nodeId),
    );
    if (this.virtualizationEnabled) {
      const visibleSet = this.getVisibleElements(this.virtualizationBuffer);
      const nodeSet = new Set(visibleSet.nodeIds);
      // The focused node stays mounted so keyboard focus is never lost.
      if (this.focusedId) nodeSet.add(this.focusedId);
      renderedNodes = renderedNodes.filter((n) => nodeSet.has(n.id));
      const connectorSet = new Set(visibleSet.connectorIds);
      connectors = connectors.filter((c) => connectorSet.has(c.id));
      this.scheduleVisibleChange(visibleSet.nodeIds, visibleSet.connectorIds);
    }
    const renderedIds = new Set(renderedNodes.map((node) => node.id));
    const parallel = groupDiagramParallelConnectors(allConnectors);
    const defs = new Map<string, { id: string; template: TemplateResult }>();
    const drawnNodes = renderedNodes.map((node, index) => {
      const drawn = this.renderNode(node, index, defs);
      const opacity = diagramNodeOpacity(node, this.layerList);
      const lock =
        this.lockIndicators && isDiagramNodeLocked(node, this.layerList)
          ? svg`<g class="lock-indicator" aria-hidden="true"><rect x=${node.x + node.width - 16} y=${node.y + 8} width="10" height="8" rx="1.5"></rect><path d=${`M${node.x + node.width - 14} ${node.y + 8}v-2.5a3 3 0 0 1 6 0v2.5`}></path></g>`
          : nothing;
      return opacity < 1 || lock !== nothing
        ? svg`<g opacity=${opacity < 1 ? opacity : nothing}>${drawn}${lock}</g>`
        : drawn;
    });
    const offscreenNodes = nodes.filter((node) => !renderedIds.has(node.id) && shown.has(node.id));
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
        class=${`frame${this.themeTransition ? ' theme-animate' : ''}${this.highContrastActive ? ' high-contrast' : ''}${this.findIds.length && this.searchDimNonMatches ? ' finding-dim' : ''}`}
        style=${`--war-diagram-find-dim:${this.searchDimOpacity}`}
        aria-label=${this.label}
        @keydown=${this.onFrameKeyDown}
        @focusin=${this.onFrameFocusIn}
        @focusout=${this.onFrameFocusOut}
      >
        ${this.renderFindBar()}
        <div
          class="toolbar"
          role="toolbar"
          aria-label=${this.extras.t('toolbar.label')}
          @keydown=${this.onToolbarKeyDown}
          @focusin=${this.onToolbarFocusIn}
        >
          <button
            type="button"
            aria-label=${this.extras.t('toolbar.zoomOut')}
            @click=${() => this.zoomOut()}
          >
            −
          </button>
          <input
            class="zoom-value"
            type="number"
            aria-label=${this.extras.t('toolbar.zoomPercent')}
            min=${this.minZoom * 100}
            max=${this.maxZoom * 100}
            .value=${String(Math.round(this.viewport.zoom * 100))}
            @change=${(event: Event) => this.onZoomValue(event)}
          />
          <span class="zoom-readout" aria-live="polite"
            >${Math.round(this.viewport.zoom * 100)}%</span
          >
          <select
            aria-label=${this.extras.t('toolbar.zoomPreset')}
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
            aria-label=${this.extras.t('toolbar.zoomIn')}
            @click=${() => this.zoomIn()}
          >
            +
          </button>
          <button
            type="button"
            aria-label=${this.extras.t('toolbar.fit')}
            @click=${() => this.fitToContent()}
          >
            Fit
          </button>
          <button
            type="button"
            aria-label=${this.extras.t('toolbar.fitSelection')}
            @click=${() => this.fitToSelection()}
          >
            Selection
          </button>
          <button
            type="button"
            aria-label=${this.extras.t('toolbar.addTable')}
            ?disabled=${this.readOnly}
            aria-disabled=${this.readOnly ? 'true' : nothing}
            @click=${() => this.addTable()}
          >
            + Table
          </button>
          <button
            type="button"
            aria-label=${this.extras.t('toolbar.autoLayout')}
            ?disabled=${this.readOnly}
            aria-disabled=${this.readOnly ? 'true' : nothing}
            @click=${() => this.autoLayout()}
          >
            Layout
          </button>
          <label class="tool-check"
            ><input
              type="checkbox"
              aria-label=${this.extras.t('toolbar.snap')}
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
            aria-label=${this.extras.t('toolbar.export')}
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
              aria-label=${this.extras.t('toolbar.import')}
              ?disabled=${this.readOnly}
              @change=${(e: Event) => this.onImportFile(e)}
          /></label>
          <button
            type="button"
            aria-label=${this.extras.t('toolbar.undo')}
            ?disabled=${!this.canUndo || this.readOnly}
            @click=${() => this.undo()}
          >
            Undo
          </button>
          <button
            type="button"
            aria-label=${this.extras.t('toolbar.redo')}
            ?disabled=${!this.canRedo || this.readOnly}
            @click=${() => this.redo()}
          >
            Redo
          </button>
          <button
            type="button"
            aria-label=${this.extras.t('toolbar.back')}
            ?disabled=${!this.canNavigateBack}
            @click=${() => this.navigateBack()}
          >
            Back
          </button>
          <button
            type="button"
            aria-label=${this.extras.t('toolbar.forward')}
            ?disabled=${!this.canNavigateForward}
            @click=${() => this.navigateForward()}
          >
            Forward
          </button>
        </div>
        <svg
          part="surface"
          role=${this.a11yContainerRole}
          tabindex=${this.a11yEnabled && nodes.length > 0 ? '-1' : '0'}
          aria-label=${this.containerName(nodes.length)}
          aria-readonly=${this.readOnly ? 'true' : nothing}
          viewBox=${`0 0 ${this.viewport.width} ${this.viewport.height}`}
          @click=${this.onSurfaceClick}
          @dblclick=${(e: MouseEvent) => this.emitPointerEvent('item-double-click', e)}
          @contextmenu=${this.onSurfaceContextMenu}
          @pointerover=${this.onSurfaceOver}
          @pointerout=${this.onSurfaceOut}
          @focusin=${(e: FocusEvent) => this.setHoverTarget(e.target as Element, e, 'keyboard')}
          @focusout=${(e: FocusEvent) => this.setHoverTarget(null, e, 'keyboard')}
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
            ${this.connectorLayer === 'above' ? nothing : connectors.map((connector) => this.renderConnector(connector, nodeById, parallel))}
            <defs>${[...defs.values()].map((entry) => entry.template)}</defs>
            <g role="listbox" aria-label="Nodes" aria-multiselectable=${this.selectionMode === 'multiple' ? 'true' : 'false'}>${drawnNodes}</g> ${this.connectorLayer === 'above' ? connectors.map((connector) => this.renderConnector(connector, nodeById, parallel)) : nothing} ${this.findOverlay(nodeById)} ${this.renderEdgeHandles(nodeById)}
            ${this.renderEffect()}
            ${this.renderTransform()}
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
                    tabindex=${this.a11yEnabled ? '-1' : nothing}
                    min=${scrollMinX}
                    max=${scrollMaxX}
                    .value=${String(this.viewport.x)}
                    @input=${(event: Event) => this.onScrollbarInput('x', event)}
                  />
                  <input
                    class="scrollbar-y"
                    type="range"
                    aria-label="Vertical scroll"
                    tabindex=${this.a11yEnabled ? '-1' : nothing}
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
                <div class="minimap" role="group" aria-label=${this.extras.t('minimap.label')}>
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
                  ${offscreenNodes.map((node) => html`<button type="button" tabindex=${this.a11yEnabled ? '-1' : nothing} aria-label=${nodeLabel(node)} @click=${() => this.ensureVisible(node.id)}>${nodeLabel(node)}</button>`)}
                </div>
              `
            : ''
        }
        <span class="sr-only" aria-live="polite">${this.findAnnouncement}</span>
        <span class="sr-only" aria-live="polite">${this.a11yAnnouncement}</span>
        ${this.tooltip ? html`<div class="tooltip" id="war-diagram-tooltip" role="tooltip" style=${`left:${this.tooltip.x}px;top:${this.tooltip.y}px`}>${this.tooltip.text}</div>` : nothing}
        ${this.readOnly ? html`<span class="read-only-badge" part="read-only">View only</span>` : nothing}
        <span class="sr-only" role="status" aria-live="polite"
          >${this.selectionAnnouncement}</span
        >
        <span class="sr-only" aria-live="polite"
          >Visible area ${Math.round(visible.x)}, ${Math.round(visible.y)}</span
        >
      </section>
    `;
  }
}

// Defining the element twice is not an error: a second copy of the module
// (another bundle, a hot reload) leaves the first definition in place.
if (!globalThis.customElements?.get('war-diagram'))
  defineWarElement('diagram', WarDiagram);
