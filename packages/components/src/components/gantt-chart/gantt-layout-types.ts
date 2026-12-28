/** Scrolling, saved layout and breakpoint values of the chart. */
import type { WarGanttPane, WarGanttPaneMode } from './gantt-a11y-types.js';

/** Where the target lands in the view. */
export type WarGanttAlign = 'start' | 'center' | 'end' | 'nearest';

export interface WarGanttScrollOptions {
  align?: WarGanttAlign;
  /** Without it, `scrollBehaviour`; reduced motion always jumps. */
  behavior?: 'auto' | 'smooth';
  /** Also moves the focus to the row. */
  focus?: boolean;
}

export interface WarGanttScrollResult {
  /**
   * True when the target could not be put where `align` says (out of range,
   * or too near an end), so the nearest scroll position was taken.
   */
  clamped: boolean;
  top: number;
  left: number;
}

export interface WarGanttScrollState {
  top: number;
  /** Of the timeline, from the start of the text. */
  left: number;
  gridLeft: number;
}

/** What `getLayoutState()` gives and `setLayoutState()` takes. */
export interface WarGanttLayoutState extends Partial<WarGanttScrollState> {
  version: 1;
  tableWidth?: number;
  splitterPosition?: number;
  splitterUnit?: 'px' | '%';
  collapsedPane?: WarGanttPane | '';
  paneMode?: WarGanttPaneMode;
}

export interface WarGanttBreakpoint {
  /** The breakpoint applies while the chart is narrower than this. */
  width: number;
  action: 'collapseGrid' | 'collapseTimeline' | 'grid' | 'timeline' | 'none';
  /** Said to `onBreakpointChange`; the width without it. */
  name?: string;
}

export interface WarGanttLayoutMetrics {
  tableWidth: number;
  timelineWidth: number;
  headerHeight: number;
  bodyHeight: number;
  rowCount: number;
  /** First and last rows on screen; `lastRow` is -1 without tasks. */
  firstRow: number;
  lastRow: number;
}

/** Why the layout changed. */
export type WarGanttLayoutReason =
  | 'gridPosition'
  | 'paneMode'
  | 'collapse'
  | 'resize'
  | 'splitter'
  | 'columns'
  | 'data'
  | 'zoom'
  | 'refresh'
  | 'resume';
