/** Options about motion, contrast and cues that do not rely on colour. */

import type {
  WarGanttBreakpoint,
  WarGanttLayoutReason,
} from './gantt-layout-types.js';
import type { WarGanttTask } from './gantt-types.js';
export interface WarGanttA11yOptions {
  /** `auto` follows the system; `never` ignores it, only because you ask. */
  reducedMotion?: 'auto' | 'always' | 'never';
  /** `false` keeps your own colours in forced colors mode. */
  respectForcedColors?: boolean;
  /** Writes the status of a task after its name. */
  showStatusText?: boolean;
  /** Rows, headers and toolbar grow with the text and its spacing. */
  textSpacingSafe?: boolean;
}

export interface WarGanttLayoutOptions {
  /**
   * Rows and time rows closer or further apart; tokens and `rowHeight` win.
   * A `rowHeight` of 36 cannot be told from the default: there the row token
   * or the density wins over it (the `row-height` attribute does not).
   */
  density?: 'compact' | 'standard' | 'comfortable';
  /** Row heights on whole device pixels, at any zoom. */
  pixelSnapping?: boolean;
  /** Another layout while the chart is narrower than each width. */
  responsiveBreakpoints?: readonly WarGanttBreakpoint[];
  /** Keeps the layout in `localStorage` under `persistKey`; off by default. */
  persistLayout?: boolean;
  persistKey?: string;
  /** Height of one row, in pixels; not above 0 keeps `rowHeight`. */
  rowHeightResolver?: (task: WarGanttTask) => number | undefined;
  /** Text of every column goes on more lines and the rows grow. */
  wrapText?: boolean;
  /** Height of both headers, in pixels; without it, what their rows need. */
  headerHeight?: number;
  /** Time rows of the timeline header, 1 to 4. */
  timelineHeaderTiers?: number;
  /** 2 adds a row with the `group` of the columns. */
  gridHeaderRows?: 1 | 2;
  /** Width of the chart, in pixels, below which it is narrow. */
  responsiveBreakpoint?: number;
  /**
   * `stacked` puts the task list above the timeline and `timeline-only`
   * drops the list, both below the breakpoint; `auto` is `stacked`.
   */
  narrowMode?: 'auto' | 'stacked' | 'timeline-only';
  /** `false` fixes the table width. */
  resizableSplitter?: boolean;
  /** Narrowest and widest table, in pixels; the minimum wins a clash. */
  gridMinWidth?: number;
  gridMaxWidth?: number;
  /** Narrowest timeline, in pixels; 80 without it. */
  timelineMinWidth?: number;
  /** `deferred` shows a line and resizes on release. */
  splitterPreview?: 'live' | 'deferred';
  /** Pixels of an arrow key (10) and of Shift, PageUp or PageDown (50). */
  splitterKeyboardStep?: number;
  splitterKeyboardLargeStep?: number;
  /** Accessible name of the splitter. */
  splitterAriaLabel?: string;
  /** Pane with the only vertical scrollbar; `timeline` without it. */
  verticalScrollbarPosition?: 'timeline' | 'grid';
  /** `false` keeps every row in the page. */
  virtualizeRows?: boolean;
  /** Rows kept above and below the view; 6 without it. */
  rowBuffer?: number;
  /** Shows both panes, the table or the timeline, whatever `view` says. */
  paneMode?: WarGanttPaneMode;
  /**
   * `fixed` uses `height`, `fill` the height of the parent and `auto` grows
   * with the rows up to `maxHeight`.
   */
  heightMode?: 'fixed' | 'fill' | 'auto';
  /** Pixels, or any CSS length. */
  height?: number | string;
  maxHeight?: number | string;
  minHeight?: number | string;
  /** `false` waits for `refreshLayout()` after a change of size. */
  observeResize?: boolean;
  /**
   * Side of the table, as the text runs; `start` without it. A change ends a
   * splitter drag, keeping the width it reached, with its end event.
   */
  gridPosition?: 'start' | 'end';
  /** Adds the buttons, Enter and `splitterDoubleClick`. */
  collapsible?: boolean;
  /** The pane that starts closed. */
  collapsedPane?: WarGanttPane;
  splitterDoubleClick?: 'none' | WarGanttPane;
  /** Leading columns of the table that stay; or `frozen` on each column. */
  frozenColumnCount?: number;
  /** `auto` keeps the panes level, `stable` always keeps both scrollbars. */
  scrollbarGutter?: 'auto' | 'stable' | 'none';
  /** `auto` lets the page scroll on at the ends; `contain` without it. */
  scrollChaining?: 'contain' | 'auto';
  wheelBehavior?: { shiftWheelHorizontal?: boolean };
  /** A swipe that is mostly up or down does not pan sideways. */
  touchPanAxisLock?: boolean;
  /** `false` draws every day of the timeline. */
  virtualizeTimeline?: boolean;
  /** Pixels drawn past each side of the view; 300, at least 200. */
  timelineBuffer?: number;
}

/** Which panes are shown. */
export type WarGanttPaneMode = 'split' | 'grid' | 'timeline';

/** One of the two panes. */
export type WarGanttPane = 'grid' | 'timeline';

/** Detail of `war-layout-change`. */
export interface WarGanttLayoutChangeDetail {
  reason: WarGanttLayoutReason;
}

/** Detail of the three `war-splitter-resize` events. */
export interface WarGanttSplitterDetail {
  /** Width of the table in pixels. */
  width: number;
  /** The same, of the width both panes share. */
  percent: number;
}

export type WarGanttLayoutMode = 'split' | 'stacked' | 'timeline-only';

export interface WarGanttLayoutModeDetail {
  mode: WarGanttLayoutMode;
}

export interface WarGanttThemeOptions {
  /** Built-in theme made of system colours. */
  highContrast?: boolean;
  /** How progress shows in forced colors: filled, or only outlined. */
  forcedColorsStrategy?: 'system' | 'outline-only';
  /** Pattern of each `task.status`; `false` draws none. */
  statusPatterns?: boolean | Readonly<Record<string, WarGanttPattern>>;
  /** SVG path (24 px grid) of each status; `false` draws none. */
  statusIcons?: boolean | Readonly<Record<string, string>>;
  /** Second sign of a critical bar, besides its colour. */
  criticalPathStyle?: 'double' | 'stripes';
}

export interface WarGanttAnimationOptions {
  /** Milliseconds bars and rows take to move; 0, the default, is no motion. */
  duration?: number;
}

export interface WarGanttMotionDetail {
  reducedMotion: boolean;
}

export type WarGanttPattern =
  'solid' | 'diagonal' | 'horizontal' | 'vertical' | 'dots' | 'cross';

export interface WarGanttLegendOptions {
  /** A list under the chart of every meaning and its cue. */
  visible?: boolean;
}
