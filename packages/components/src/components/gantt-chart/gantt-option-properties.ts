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
  WarGanttScheduleDetail,
  WarGanttTimelineRange,
  WarGanttVirtualizationOptions,
  WarGanttVisibleRange,
  WarGanttZoomDetail,
  WarGanttZoomLevel,
} from './gantt-option-types.js';
import type { WarGanttLinkType } from './gantt-types.js';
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
    this.timelineRange = undefined;
    this.splitterPosition = 0;
    this.splitterUnit = '%';
    this.baselineStartField = 'baselineStart';
    this.baselineEndField = 'baselineEnd';
    this.baselinePosition = 'below';
    this.baselineStyle = 'line';
    this.linkTypes = ['FS', 'SS', 'FF', 'SF'];
    this.scheduling = undefined;
    this.editing = undefined;
    this.virtualization = undefined;
    this.a11y = undefined;
    this.theme = undefined;
    this.animation = undefined;
    this.legend = undefined;
    this.layout = undefined;
    this.onLayoutModeChange = undefined;
    this.tableView = undefined;
    this.onViewModeChange = undefined;
    this.onMotionPreferenceChange = undefined;
    this.onReady = undefined;
    this.onZoomChange = undefined;
    this.onScheduleComplete = undefined;
    this.onVisibleRangeChange = undefined;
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
