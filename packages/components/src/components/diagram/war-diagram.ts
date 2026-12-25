import { validateDiagramPath } from '@warlockcode/warui-core/diagram/path';
import { diagramShapes,type DiagramShapeRegistry } from '@warlockcode/warui-core/diagram/shapes';
import { diagramPatterns,type DiagramPatternRegistry } from '@warlockcode/warui-core/diagram/style';
import { DIAGRAM_TOKENS } from '@warlockcode/warui-core/diagram/theme';
import { LitElement,unsafeCSS } from 'lit';
import { defineFeatures } from '../../base/features.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { palette } from './diagram-constants.js';
import { DiagramPropsAccessibilityRuntimeState } from './diagram-props-accessibility-runtime-state.js';
import { DiagramPropsGridMotionConnectors } from './diagram-props-grid-motion-connectors.js';
import { DiagramPropsModelViewport } from './diagram-props-model-viewport.js';
import { DiagramPropsSearchThemeLocale } from './diagram-props-search-theme-locale.js';
import { DIAGRAM_CORE_STYLES } from './diagram-styles-core.js';
import { DIAGRAM_LAYOUT_STYLES } from './diagram-styles-layout.js';
import { DIAGRAM_STATES_STYLES } from './diagram-styles-states.js';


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
 * @fires {CustomEvent<{id: string, node: DiagramNode, ids: string[]}>} war-node-drag - A node is being dragged with the pointer, at most once per frame; `id` is the node under the pointer and `ids` all that move. Keyboard moves only send `war-node-move`.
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
 * @fires {CustomEvent<{id: string, expanded: boolean}>} war-table-toggle - A long table was expanded or collapsed.
 * @fires {CustomEvent<{colors: Record<string, string>, conflicts: [string, string][]}>} war-table-colors - Table colours changed; `conflicts` lists connected tables that share one.
 * @csspart table-toggle - The "show more / show less" control of a long table.
 * @csspart note - The "has note" marker of a table or column.
 * @csspart legend - The flow legend.
 * @fires {CustomEvent<{id: string, points: DiagramPoint[], source?: DiagramEndpoint, target?: DiagramEndpoint}>} war-connector-route-change - With `connector-editing`, the user added, moved or removed waypoints of a connector, or slid one of its ends (then `source` and `target` carry `side` and `offset`); `points` is empty after "Reset path".
 * @csspart waypoint - A draggable waypoint handle, with `connector-editing`.
 * @csspart reset-path-label - The text of the "Reset path" button.
 * @csspart end-handle - The handle that slides a connector end along its node, with `connector-editing`.
 * @csspart reset-path - The button that removes the waypoints of the selected connector.
 */

export class WarDiagram extends DiagramPropsAccessibilityRuntimeState {
  /** Loaded when one of their properties is set; `diagram/full` loads all. */
  static override features = defineFeatures({
    transform: {
      props: { transformOptions: {} },
      load: () => import('./features/transform.js'),
    },
    findBar: {
      props: { searchEnabled: false, findOpen: false },
      load: () => import('./features/find-bar.js'),
    },
    connectorRouting: {
      props: { connectorEditing: false },
      load: () => import('./features/connector-routing.js'),
    },
    erTables: {
      props: { tableOptions: undefined },
      load: () => import('./features/er-tables.js'),
    },
    minimap: {
      props: { showMinimap: false },
      load: () => import('./features/minimap.js'),
    },
    htmlOverlay: {
      props: { htmlOverlay: false },
      load: () => import('./features/html-overlay.js'),
    },
    exportContent: {
      props: { exportNode: undefined },
      load: () => import('./features/export-content.js'),
    },
    exportFiles: {
      props: [],
      load: () => import('./features/export-files.js'),
    },
    erEditor: {
      props: { editor: undefined, effect: undefined },
      load: () => import('./features/er-editor.js'),
    },
  });

  static override properties = {
    ...DiagramPropsModelViewport.properties,
    ...DiagramPropsGridMotionConnectors.properties,
    ...DiagramPropsSearchThemeLocale.properties,
    ...DiagramPropsAccessibilityRuntimeState.properties,
  };

  static override styles = [
    WarElement.styles,
    unsafeCSS(`:host{${DIAGRAM_TOKENS.map((t) => `--war-diagram-${t.name}:${t.default};`).join('')}}
:host([data-war-theme='light']){${palette('light')}}
:host([data-war-theme='dark']){${palette('dark')}}
.frame.theme-animate,.frame.theme-animate *{transition:background-color var(--war-diagram-motion-duration) var(--war-diagram-motion-easing),color var(--war-diagram-motion-duration) var(--war-diagram-motion-easing),fill var(--war-diagram-motion-duration) var(--war-diagram-motion-easing),stroke var(--war-diagram-motion-duration) var(--war-diagram-motion-easing)}`),
    DIAGRAM_CORE_STYLES,
    DIAGRAM_LAYOUT_STYLES,
    DIAGRAM_STATES_STYLES,
  ];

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

  /** Keeps focus inside the diagram when the host itself is focused. */
  static override shadowRootOptions: ShadowRootInit = {
    ...LitElement.shadowRootOptions,
    delegatesFocus: true,
  };

  static override get observedAttributes(): string[] {
    return [...super.observedAttributes, 'nodes', 'edges', 'readonly', 'aria-label', 'aria-labelledby'];
  }
}

export type { DiagramExportNode,DiagramPngOptions,DiagramSvgOptions,DiagramTableOptions } from './diagram-types.js';

if (!globalThis.customElements?.get('war-diagram'))
  defineWarElement('diagram', WarDiagram);
