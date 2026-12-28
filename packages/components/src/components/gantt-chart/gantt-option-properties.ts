import type { WarGanttLayoutState } from './gantt-layout-types.js';
import { DAY_WIDTH } from '@warlockcode/warui-core/gantt/scale';
import type {
  WarGanttA11yOptions,
  WarGanttAnimationOptions,
  WarGanttLayoutModeDetail,
  WarGanttLayoutOptions,
  WarGanttLegendOptions,
  WarGanttMotionDetail,
  WarGanttLayoutChangeDetail,
  WarGanttPane,
  WarGanttPaneMode,
  WarGanttSplitterDetail,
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
import type {
  WarGanttTableViewOptions,
  WarGanttViewModeDetail,
} from './gantt-view-types.js';
import { GanttLinkViewProperties } from './gantt-link-view-properties.js';

/** Zoom, baselines, scheduling, editing, direction and callbacks. */
export class GanttOptionProperties extends GanttLinkViewProperties {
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

  /** Vertical scroll of both panes, in pixels. */
  declare bodyScrollTop: number;
  /** Sideways scroll of the table, from its start. */
  declare gridScrollLeft: number;
  /** Sideways scroll of the timeline, from its start. */
  declare timelineScrollLeft: number;
  /** Also `war-splitter-resize-start`. */
  declare onSplitterResizeStart:
    ((detail: WarGanttSplitterDetail) => void) | undefined;
  /** Also `war-splitter-resize`. */
  declare onSplitterResize:
    ((detail: WarGanttSplitterDetail) => void) | undefined;
  /** Also `war-splitter-resize-end`. */
  declare onSplitterResizeEnd:
    ((detail: WarGanttSplitterDetail) => void) | undefined;
  /** Once a frame while the rows scroll. */
  declare onVerticalScroll:
    ((detail: { scrollTop: number }) => void) | undefined;
  declare onGridHorizontalScroll:
    ((detail: { scrollLeft: number }) => void) | undefined;
  declare onTimelineHorizontalScroll:
    ((detail: { scrollLeft: number }) => void) | undefined;
  /** The rows kept in the page changed. */
  declare onVirtualRangeChange:
    ((range: WarGanttVisibleRange) => void) | undefined;
  /** Also `war-pane-mode-change`. */
  declare onPaneModeChange:
    ((detail: { mode: WarGanttPaneMode }) => void) | undefined;
  /** A new size of the chart, at most once a frame. */
  declare onContainerResize:
    ((size: { width: number; height: number }) => void) | undefined;
  /** Also `war-layout-change`. */
  declare onLayoutChange:
    ((detail: WarGanttLayoutChangeDetail) => void) | undefined;
  /** Also `war-pane-collapse`, which can be cancelled. */
  declare onPaneCollapse:
    ((detail: { pane: WarGanttPane }) => void) | undefined;
  /** Also `war-pane-expand`, which can be cancelled. */
  declare onPaneExpand: ((detail: { pane: WarGanttPane }) => void) | undefined;
  /** The measured heights of the headers, when they change. */
  declare onHeaderLayout:
    | ((size: {
        height: number;
        gridHeight: number;
        timelineHeight: number;
        tiers: number;
      }) => void)
    | undefined;
  /** The places of the rows, when their heights change. */
  declare onRowLayout:
    | ((layout: {
        rows: { id: string; top: number; height: number }[];
      }) => void)
    | undefined;
  /** Also `war-layout-state-change`, after the layout stops changing. */
  declare onLayoutStateChange:
    ((detail: { state: WarGanttLayoutState }) => void) | undefined;
  /** Also `war-breakpoint-change`; `''` is above every breakpoint. */
  declare onBreakpointChange:
    ((detail: { previous: string; current: string }) => void) | undefined;
  /** The screen or the zoom changed its pixel ratio. */
  declare onDevicePixelRatioChange:
    ((detail: { ratio: number }) => void) | undefined;
  /** The measured size of the scrollbars, when it changes. */
  declare onScrollbarMeasure:
    ((size: { width: number; height: number }) => void) | undefined;
  /** The dates drawn in the page changed. */
  declare onTimelineRangeRender:
    ((range: { start: Date; end: Date }) => void) | undefined;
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
