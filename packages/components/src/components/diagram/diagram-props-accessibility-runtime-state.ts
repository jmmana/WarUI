import type { DiagramEdgeFields,DiagramNodeFields,DiagramReconcileMode } from '@warlockcode/warui-core/diagram/binding';
import { normalizeDiagramLayers,type DiagramLayer } from '@warlockcode/warui-core/diagram/layers';
import type { DiagramLayoutOptions } from '@warlockcode/warui-core/diagram/layout';
import { type DiagramConnector,type DiagramModelSnapshot,type DiagramNode,type DiagramPoint } from '@warlockcode/warui-core/diagram/model';
import { createDiagramViewportHistory } from '@warlockcode/warui-core/diagram/navigation';
import { type DiagramLazyShapeSet,type DiagramNodeInput } from '@warlockcode/warui-core/diagram/shapes';
import type { PropertyDeclarations } from 'lit';
import { getDiagramHost } from './diagram-host.js';
import { DiagramPropsSearchThemeLocale } from './diagram-props-search-theme-locale.js';
import type { ErEditor } from './diagram-types.js';
import { type DiagramPointerTarget } from './pointer-target.js';

export class DiagramPropsAccessibilityRuntimeState extends DiagramPropsSearchThemeLocale {
  static override properties: PropertyDeclarations = {
    editor: { state: true },
    findAnnouncement: { state: true },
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
    showTypes: { converter: { fromAttribute: (v: string | null) => v !== 'false' && v !== 'off' }, attribute: 'show-types' },
    preserveLayoutOnUpdate: { type: Boolean, attribute: 'preserve-layout' },
    groupPadding: { type: Number, attribute: 'group-padding' },
    showGroupBorder: { converter: { fromAttribute: (v: string | null) => v !== 'false' && v !== 'off' }, attribute: 'show-group-border' },
    collapsedSize: { attribute: false },
  };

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

  private isFitted = false;

  private pendingUpgrade: readonly (readonly [string, unknown])[] = [];

  private appliedOptions: Record<string, unknown> | undefined;

  private toolbarStop = 0;

  private entryNow: string | undefined;

  private lastVisibleKey = '';

  private pendingVisible: { nodeIds: string[]; connectorIds: string[] } | undefined;

  private visibleFrame: number | undefined;

  declare private findAnnouncement: string;

  private down: { target: DiagramPointerTarget; x: number; y: number } | undefined;

  private hoverTarget: (DiagramPointerTarget & { key: string }) | undefined;

  private longPress: ReturnType<typeof setTimeout> | undefined;

  private tooltipTimer: ReturnType<typeof setTimeout> | undefined;

  private tooltipSeq = 0;

  private readonly keyHandled = new WeakSet<Event>();

  private layoutTween = 0;

  private layerList: DiagramLayer[] = normalizeDiagramLayers([]);

  private groupCounts = new Map<string, number>();

  constructor() {
    super();
    const early = ['nodes', 'connectors', 'edges', 'options'].filter((key) =>
      Object.prototype.hasOwnProperty.call(this, key),
    );
    const earlyValues = early.map((key) => {
      const value = (this as unknown as Record<string, unknown>)[key];
      delete (this as unknown as Record<string, unknown>)[key];
      return value;
    });
    getDiagramHost(this).pendingUpgrade = early.map((key, i) => [key, earlyValues[i]] as const);
    this.a11yArrowNavigation = 'spatial';
    this.a11yDirectionalCone = 90;
    this.a11yWrap = false;
    this.a11yContainerRole = 'application';
    this.a11yNodeRoleDescription = '';
    this.a11yEdgeRoleDescription = 'connector';
    this.a11yConnectionCounts = true;
    this.a11yAnnouncement = '';
    this.nodeFields = {};
    this.edgeFields = {};
    this.reconcile = 'byKey';
    this.preserveLayoutOnUpdate = true;
    this.showTypes = true;
    this.groupPadding = 16;
    this.showGroupBorder = true;
    this.collapsedSize = { width: 160, height: 40 };
    this.findAnnouncement = '';
  }
}
