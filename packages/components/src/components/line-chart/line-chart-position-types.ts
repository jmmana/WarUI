/** Where the axes of the line chart stand. */

export interface WarLineChartValuePosition {
  /** The side of the plot (default `left`, the second axis `right`); `start` and `end` follow `direction`. */
  position?: 'left' | 'right' | 'start' | 'end';
  /** Pixels the axis stands away from the plot. */
  offset?: number;
}

export interface WarLineChartCategoryPosition {
  /** Slots left free at each end, in place of `placement`: 0.5 is `between`, 0 is `edge`. */
  bandPadding?: number;
  /** `top` draws the axis above the plot. */
  position?: 'bottom' | 'top';
  /** Pixels the axis stands away from the plot. */
  offset?: number;
}

export interface WarLineChartPadding {
  start?: number;
  end?: number;
  /** Shares of the data span (default) or pixels. */
  unit?: 'ratio' | 'pixel';
}
