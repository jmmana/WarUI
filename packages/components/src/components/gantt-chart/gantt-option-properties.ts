import { DAY_WIDTH } from '@warlockcode/warui-core/gantt/scale';
import type {
  WarGanttA11yOptions,
  WarGanttAnimationOptions,
  WarGanttLayoutModeDetail,
  WarGanttLayoutOptions,
  WarGanttLegendOptions,
  WarGanttMotionDetail,
  WarGanttThemeOptions,
} from './gantt-a11y-types.js';
import { getClosestLevel, ZOOM_LEVELS } from './gantt-levels.js';
import type {
  WarGanttBaselinePosition,
  WarGanttBaselineStyle,
  WarGanttDirection,
  WarGanttEditingOptions,
  WarGanttSchedulingOptions,
  WarGanttScheduleChange,
  WarGanttScheduleDetail,
  WarGanttTimelineRange,
  WarGanttVirtualizationOptions,
  WarGanttVisibleRange,
  WarGanttZoomDetail,
  WarGanttZoomLevel,
} from './gantt-option-types.js';
import type {
  WarGanttDependency,
  WarGanttLink,
  WarGanttLinkType,
  WarGanttTask,
} from './gantt-types.js';
import type {
  WarGanttTableViewOptions,
  WarGanttViewModeDetail,
} from './gantt-view-types.js';
import { GanttProperties } from './gantt-properties.js';

/** Zoom, baselines, links, scheduling, editing, direction and callbacks. */
export class GanttOptionProperties extends GanttProperties {
  static override properties = {
    zoomLevel: { attribute: 'zoom-level', noAccessor: true },
    minZoomLevel: { attribute: 'min-zoom-level' },
    maxZoomLevel: { attribute: 'max-zoom-level' },
    timelineRange: { attribute: false },
    splitterPosition: { type: Number, attribute: 'splitter-position' },
    splitterUnit: { attribute: 'splitter-unit' },
    baselineStartField: { attribute: 'baseline-start-field' },
    baselineEndField: { attribute: 'baseline-end-field' },
    baselinePosition: { attribute: 'baseline-position' },
    baselineStyle: { attribute: 'baseline-style' },
    linkTypes: { attribute: false },
    links: { attribute: false, noAccessor: true },
    showLinks: { attribute: false },
    linkIdField: { attribute: 'link-id-field' },
    showLagLabels: { type: Boolean, attribute: 'show-lag-labels' },
    formatLag: { attribute: false },
    linkDrawing: { attribute: false },
    showConnectorHandles: { attribute: 'show-connector-handles' },
    linkSelection: { attribute: false },
    selectedLinkId: { attribute: 'selected-link-id' },
    linkContextMenu: { type: Boolean, attribute: 'link-context-menu' },
    confirmLinkDelete: { attribute: false },
    onLinkCreate: { attribute: false },
    onLinkSelect: { attribute: false },
    onLinkDeselect: { attribute: false },
    onBeforeLinkRemove: { attribute: false },
    onLinkRemove: { attribute: false },
    onBeforeLinkAdd: { attribute: false },
    onLinkAdd: { attribute: false },
    cycleDetection: { attribute: false },
    allowCycles: { type: Boolean, attribute: 'allow-cycles' },
    onCycleDetected: { attribute: false },
    onTasksRescheduled: { attribute: false },
    canLinkFrom: { attribute: false },
    canLinkTo: { attribute: false },
    isLinkEditable: { attribute: false },
    isLinkDeletable: { attribute: false },
    readOnlyLinks: { type: Boolean, attribute: 'read-only-links' },
    undoRedo: { attribute: false },
    onHistoryChange: { attribute: false },
    scheduling: { attribute: false },
    editing: { attribute: false },
    virtualization: { attribute: false },
    direction: { attribute: 'direction', noAccessor: true },
    a11y: { attribute: false },
    theme: { attribute: false },
    animation: { attribute: false },
    legend: { attribute: false },
    layout: { attribute: false },
    onLayoutModeChange: { attribute: false },
    tableView: { attribute: false },
    onViewModeChange: { attribute: false },
    onMotionPreferenceChange: { attribute: false },
    onReady: { attribute: false },
    onZoomChange: { attribute: false },
    onScheduleComplete: { attribute: false },
    onVisibleRangeChange: { attribute: false },
  };

  declare minZoomLevel: WarGanttZoomLevel | '';
  declare maxZoomLevel: WarGanttZoomLevel | '';
  /** Fixed first and last day; empty follows the tasks. */
  declare timelineRange: WarGanttTimelineRange | undefined;
  /** First width of the task table, in `splitterUnit`; 0 chooses it. */
  declare splitterPosition: number;
  declare splitterUnit: 'px' | '%';
  /** Task field with the planned start. */
  declare baselineStartField: string;
  /** Task field with the planned last day. */
  declare baselineEndField: string;
  /** `below` makes the bar thinner; `behind` and `above` keep it. */
  declare baselinePosition: WarGanttBaselinePosition;
  declare baselineStyle: WarGanttBaselineStyle;
  /** Kinds of link the user can create. */
  declare linkTypes: readonly WarGanttLinkType[];
  /** `false` hides the connectors; the dependencies stay. */
  declare showLinks: boolean;
  /**
   * Field of a dependency that holds its id. Without one the id is `from-to`,
   * with a `-` inside a task id written `%2D`.
   */
  declare linkIdField: string;
  /** Writes `+3d` or `-2d` on the connectors with a lag or a lead. */
  declare showLagLabels: boolean;
  /** The text of a lag label instead of `+3d`. */
  declare formatLag:
    ((lag: number, link: WarGanttDependency) => string) | undefined;
  /** `false` takes away the connectors that draw a link by dragging. */
  declare linkDrawing: boolean;
  /** `always` keeps the connectors of every bar in sight. */
  declare showConnectorHandles: 'hover' | 'always';
  /** `false` leaves the links out of reach of the pointer. */
  declare linkSelection: boolean;
  /** Id of the selected link; `selectLink()` also scrolls to it. */
  declare selectedLinkId: string;
  /** A menu with "Delete link" on a secondary click of a link. */
  declare linkContextMenu: boolean;
  /** Asks before the user removes a link: `true`, or your own question. */
  declare confirmLinkDelete:
    boolean | ((link: WarGanttLink) => boolean | Promise<boolean>);
  /** A link was added. */
  declare onLinkCreate: ((link: WarGanttLink) => void) | undefined;
  declare onLinkSelect: ((link: WarGanttLink) => void) | undefined;
  declare onLinkDeselect: ((link: WarGanttLink) => void) | undefined;
  /** Return `false` to keep the link. */
  declare onBeforeLinkRemove:
    ((link: WarGanttLink) => boolean | void) | undefined;
  declare onLinkRemove: ((link: WarGanttLink) => void) | undefined;
  /** Return `false` to refuse a link, or another link to add instead. */
  declare onBeforeLinkAdd:
    ((link: WarGanttLink) => WarGanttLink | boolean | void) | undefined;
  declare onLinkAdd: ((link: WarGanttLink) => void) | undefined;
  /**
   * `false` stops looking for loops when a link is added: a loop is then stored
   * but neither drawn nor scheduled, unless `allowCycles` is on.
   */
  declare cycleDetection: boolean;
  /** Adds a link that closes a loop, drawn as a warning. */
  declare allowCycles: boolean;
  /** The task ids of a loop a new link closes, the first one again at the end. */
  declare onCycleDetected: ((path: string[]) => void) | undefined;
  /** The tasks automatic scheduling moved, all in one call. */
  declare onTasksRescheduled:
    ((changes: WarGanttScheduleChange[]) => void) | undefined;
  declare canLinkFrom: ((task: WarGanttTask) => boolean) | undefined;
  declare canLinkTo: ((task: WarGanttTask) => boolean) | undefined;
  declare isLinkEditable: ((link: WarGanttLink) => boolean) | undefined;
  declare isLinkDeletable: ((link: WarGanttLink) => boolean) | undefined;
  /** No link can be added, changed or removed. */
  declare readOnlyLinks: boolean;
  /** `false` keeps no history. */
  declare undoRedo: boolean;
  declare onHistoryChange:
    ((state: { canUndo: boolean; canRedo: boolean }) => void) | undefined;
  /** @internal */
  cyclePath: string[] | undefined;
  declare scheduling: WarGanttSchedulingOptions | undefined;
  declare editing: WarGanttEditingOptions | undefined;
  declare virtualization: WarGanttVirtualizationOptions | undefined;
  /**
   * `reducedMotion` and `respectForcedColors`. `reducedMotion: 'never'` moves
   * things for people who asked their system not to: use it only if they ask.
   */
  declare a11y: WarGanttA11yOptions | undefined;
  /** `highContrast` and `forcedColorsStrategy`. */
  declare theme: WarGanttThemeOptions | undefined;
  /** Motion is off until `duration` is given. */
  declare animation: WarGanttAnimationOptions | undefined;
  /** `{ visible: true }` lists what each colour and pattern means. */
  declare legend: WarGanttLegendOptions | undefined;
  /** Reflow on narrow charts: `responsiveBreakpoint` and `narrowMode`. */
  declare layout: WarGanttLayoutOptions | undefined;
  /** Also `war-layout-mode-change`. */
  declare onLayoutModeChange:
    ((detail: WarGanttLayoutModeDetail) => void) | undefined;
  /** Columns of the table view. */
  declare tableView: WarGanttTableViewOptions | undefined;
  /** Also `war-view-mode-change`. Keep the mode here if you want it kept. */
  declare onViewModeChange:
    ((detail: WarGanttViewModeDetail) => void) | undefined;
  /** Also `war-motion-preference-change`. */
  declare onMotionPreferenceChange:
    ((detail: WarGanttMotionDetail) => void) | undefined;
  /** Called once after the first complete picture; also `war-ready`. */
  declare onReady: (() => void) | undefined;
  /** Also `war-zoom-change`. */
  declare onZoomChange: ((detail: WarGanttZoomDetail) => void) | undefined;
  /** Also `war-schedule-complete`. */
  declare onScheduleComplete:
    ((detail: WarGanttScheduleDetail) => void) | undefined;
  /** Also `war-visible-range-change`. */
  declare onVisibleRangeChange:
    ((range: WarGanttVisibleRange) => void) | undefined;

  constructor() {
    super();
    this.minZoomLevel = '';
    this.maxZoomLevel = '';
    this.splitterPosition = 0;
    this.splitterUnit = '%';
    this.baselineStartField = 'baselineStart';
    this.baselineEndField = 'baselineEnd';
    this.baselinePosition = 'below';
    this.baselineStyle = 'line';
    this.linkTypes = ['FS', 'SS', 'FF', 'SF'];
    this.showLinks = true;
    this.linkIdField = 'id';
    this.showLagLabels = false;
    this.linkDrawing = true;
    this.showConnectorHandles = 'hover';
    this.linkSelection = true;
    this.selectedLinkId = '';
    this.linkContextMenu = false;
    this.confirmLinkDelete = false;
    this.cycleDetection = true;
    this.allowCycles = false;
    this.readOnlyLinks = false;
    this.undoRedo = true;
  }

  /** The dependencies as links with `source` and `target`. */
  get links(): readonly WarGanttLink[] {
    return this.dependencies.map((link) => ({
      ...link,
      source: link.from,
      target: link.to,
    }));
  }

  set links(links: readonly WarGanttLink[] | undefined) {
    // A wrapper that was given no `links` must not remove the dependencies.
    if (!links) return;
    this.dependencies = links.map(({ source, target, ...link }) => ({
      ...link,
      from: source,
      to: target,
    }));
  }

  #direction: WarGanttDirection = 'auto';

  /** `ltr` or `rtl` forces the side; `auto` follows the page. Reads the one in use. */
  override get direction(): 'ltr' | 'rtl' {
    const own = this.#direction;
    return own === 'ltr' || own === 'rtl' ? own : super.direction;
  }

  override set direction(value: WarGanttDirection) {
    const old = this.#direction;
    this.#direction = value;
    this.requestUpdate('direction', old);
  }

  /** Step of the zoom ladder, from `year/quarter` to `day/hour`. */
  get zoomLevel(): WarGanttZoomLevel {
    return getClosestLevel(this.scale, this.zoom).id;
  }

  set zoomLevel(id: WarGanttZoomLevel) {
    const level = ZOOM_LEVELS.find((item) => item.id === id);
    if (!level) return;
    const old = this.zoomLevel;
    this.scale = level.scale;
    this.zoom = level.dayWidth / DAY_WIDTH[level.scale];
    this.requestUpdate('zoomLevel', old);
  }
}
