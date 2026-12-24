/** Options about motion, contrast and cues that do not rely on colour. */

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
  /** Width of the chart, in pixels, below which it is narrow. */
  responsiveBreakpoint?: number;
  /**
   * `stacked` puts the task list above the timeline and `timeline-only`
   * drops the list, both below the breakpoint; `auto` is `stacked`.
   */
  narrowMode?: 'auto' | 'stacked' | 'timeline-only';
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
