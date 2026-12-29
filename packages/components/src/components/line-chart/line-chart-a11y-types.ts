/** What a screen reader is told of the line chart and its axes. */

export interface WarLineChartAccessibility {
  enabled?: boolean;
  label?: string;
  labelledBy?: string;
  role?: string;
  keyboard?: { enabled?: boolean };
  /** Give each series without a dash its own pattern, so colour is not the only cue. */
  autoDashPatterns?: boolean;
  /** The summary of each axis, from `{name}`, `{type}`, `{min}`, `{max}` and `{notes}`. */
  axisSummaryTemplate?: string;
}

export interface WarLineChartAxisText {
  /** Said after the title, in the axis name. */
  unit?: string;
  /** Said in place of the generated summary of the axis. */
  description?: string;
  /** Makes the axis a tab stop: arrows, Home and End read its ticks, Escape leaves. */
  focusable?: boolean;
}
