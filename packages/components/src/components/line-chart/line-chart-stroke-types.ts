/** Stroke options of a series line. */
export type LineDash = 'solid' | 'dashed' | 'dotted' | 'dashDot' | number[];

/** Overrides of one side of a threshold. */
export interface LineSide {
  color?: string;
  width?: number;
  dash?: LineDash;
}

export interface LineStroke {
  width?: number;
  opacity?: number;
  dash?: LineDash;
  dashOffset?: number;
  cap?: 'butt' | 'round' | 'square';
  join?: 'miter' | 'round' | 'bevel';
  miterLimit?: number;
  /** Continuous dash animation (honours reduced motion); `speed` is in pixels per second. */
  flow?: boolean | { speed?: number; direction?: 'forward' | 'backward' };
  /** Multiply the dash lengths by half the stroke width. */
  dashScaleWithWidth?: boolean;
  /** With `missing: 'connect'`, the longest run of missing values that is bridged. */
  maxGap?: number;
  /** With `missing: 'connect'`, how the segments over a gap look. */
  gapBridgeStyle?: LineSide & { opacity?: number };
  /** Timing of an object `flow`, filled in by the chart. */
  flowStyle?: string;
  /** Colour stops along x, offsets 0 to 1. */
  gradient?: { offset: number; color: string }[];
  /** Colour stops anchored to y values. */
  valueGradient?: { value: number; color: string }[];
  /** Two colours split at one value. */
  threshold?: {
    value: number;
    above: string | LineSide;
    below: string | LineSide;
    /** Draw a dashed line at the value. */
    showLine?: boolean;
  };
  /** Ordered bands; the first whose range holds the value wins. */
  bands?: { from?: number; to?: number; color: string; label?: string }[];
  /** Line style inside x ranges (category index ranges). */
  ranges?: {
    from: number;
    to: number;
    stroke: Pick<LineStroke, 'dash' | 'width' | 'opacity'> & { color?: string };
  }[];
  /** Per-segment override; receives start and end values. */
  segment?: (
    a: { index: number; value: number },
    b: { index: number; value: number },
  ) => { color?: string; width?: number; dash?: LineDash } | undefined;
  /** Align strokes to the device pixel grid. */
  crisp?: boolean;
  /** Show the colour scale of `valueGradient` in the legend (off by default). */
  valueLegend?: boolean;
  /**
   * How styles combine. Off (default): the first of two overlapping bands wins,
   * values in no band blend the neighbour colours, and ranges and `segment()`
   * start from the series colour. On: the later band wins, values in no band
   * take the series colour, and threshold, then ranges, then `segment()` are
   * applied one over the other, each changing only what it sets.
   */
  composeStyles?: boolean;
  /** Cut the line, caps included, at the edges of the plot area. */
  clip?: boolean;
  /** Styles of the emphasised and dimmed states. */
  states?: {
    emphasized?: { width?: number; opacity?: number };
    dimmed?: { width?: number; opacity?: number };
  };
}
