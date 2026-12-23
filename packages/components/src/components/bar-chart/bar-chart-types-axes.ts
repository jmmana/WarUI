/** Data, axis and label option types of `war-bar-chart`. */
import type { WarBarChartAxisBreak } from './bar-chart-breaks.js';

export type WarBarChartAccessor =
  string | number | ((datum: unknown) => unknown);

export interface WarBarChartFilterRule {
  field: string | number;
  op: 'eq' | 'neq' | 'gt' | 'gte' | 'lt' | 'lte' | 'in' | 'contains';
  value: unknown;
}

export interface WarBarChartSort {
  /** `value` is the category total; a series label sorts by that series. */
  by: string;
  direction?: 'asc' | 'desc';
}

export interface WarBarChartTopN {
  count: number;
  otherLabel?: string;
  otherAggregate?: 'sum' | 'mean' | 'count';
}

export interface WarBarChartRow {
  category: string;
  datum: unknown;
  values: (number | null)[];
}

/** Label settings grouped as the zoom docs describe them. */
export interface WarBarChartAxisLabels {
  /** What labels do when they do not fit: `wrap`, `truncate`, `rotate` or `hide`. */
  overflow?: 'wrap' | 'truncate' | 'rotate' | 'hide';
  /** Same as `overlap`: strategies tried in order. */
  strategies?: ('wrap' | 'stagger' | 'rotate' | 'hide')[];
  minGap?: number;
  /** Largest angle `rotate` may use, in degrees. Default 45. */
  maxRotation?: number;
  maxWidth?: number;
  /** Most lines a wrapped label uses. Default 3. */
  maxLines?: number;
  /** False shows the whole label instead of cutting it. Default true. */
  truncate?: boolean;
  /** The first and last label stay visible when others are hidden. */
  stickyEdges?: boolean;
  /** Cut labels show their full text on hover. Default true. */
  tooltip?: boolean;
}

export interface WarBarChartCategoryAxis {
  labels?: WarBarChartAxisLabels;
  paddingInner?: number;
  paddingOuter?: number;
  reverse?: boolean;
  title?: string;
  /** Degrees of the labels. */
  rotation?: number;
  /** Longest label in pixels; longer ones end in an ellipsis. */
  maxWidth?: number;
  /** Show one label every `interval + 1` categories. */
  interval?: number;
  /** `top` for columns or `right` for horizontal bars moves the labels. */
  position?: 'top' | 'bottom' | 'left' | 'right';
  /** Break long labels into lines. */
  wrap?: boolean;
  maxLines?: number;
  /** Spread the labels over this many rows. */
  staggerRows?: number;
  /** Connect staggered labels to the axis. */
  staggerLines?: boolean;
  /** Strategies tried in order when labels do not fit. */
  overlap?: ('wrap' | 'stagger' | 'rotate' | 'hide')[];
  /** Smallest gap between two labels, in pixels. */
  minGap?: number;
  /** Draw tick marks at the band centres or at their edges. */
  ticks?: 'center' | 'between';
  tickSize?: number;
  /** Lines across the plot at the band positions. */
  gridLines?: boolean;
  /** Draw the axis line on the label side. */
  line?: boolean;
  /** Focusable labels that emit category events. */
  interactive?: boolean;
  /** Bold the label of the hovered or selected category. */
  highlightOnHover?: boolean;
  /** Fade the other labels. */
  dimOthers?: boolean;
  /** Parent levels, listed from the closest to the labels outwards. */
  levels?: WarBarChartAxisLevel[];
  /** Overrides applied below a width; the narrowest match wins. */
  responsive?: {
    maxWidth: number;
    options: Omit<WarBarChartCategoryAxis, 'responsive'>;
  }[];
  /** Scroll instead of making the bands narrower than this. */
  minBandWidth?: number;
  /** Custom label: return text, an SVG node or a Lit `svg` template. */
  render?: (context: {
    category: string;
    text: string;
    index: number;
    band: number;
    active: boolean;
  }) => unknown;
}

export interface WarBarChartAxisLevel {
  /** Field naming the parent of each datum. */
  field: string | number;
  formatter?: (name: string) => string;
  /** Lines between groups. Default true. */
  separator?: boolean;
  /** Hide the labels of groups narrower than this. */
  minSpan?: number;
  visible?: boolean;
  /** Click the label to fold the group into one summed bar. */
  collapsible?: boolean;
}

export interface WarBarChartCategoryEvent {
  category: string;
  index: number;
}

export interface WarBarChartValueAxis {
  /** Draws no tick labels; the scale still applies. */
  hidden?: boolean;
  /** `linear`, `log` or a name given to `WarBarChart.registerScale`. */
  type?: 'linear' | 'log' | 'time' | 'duration' | (string & {});
  min?: number;
  max?: number;
  /** Extend the domain to round numbers. Default true. */
  nice?: boolean;
  includeZero?: boolean;
  /** Extra domain as a share of the data span. */
  padding?: number;
  tickInterval?: number;
  tickValues?: number[];
  prefix?: string;
  suffix?: string;
  title?: string;
  position?: 'start' | 'end';
  reverse?: boolean;
  /** Minor ticks between two major ones. */
  minorTicks?: number;
  negativeColor?: string;
  /** Width of the linear zone around zero of the `symlog` scale. Default 1. */
  symlogConstant?: number;
  /** `auto` follows the data, `grow-only` never shrinks, `locked` keeps the current domain. */
  /** Replaces the generated value axis description read by screen readers. */
  ariaDescription?: string;
  /** Formats the domain ends in the generated description. */
  ariaTickFormatter?: (value: number) => string;
  /** Ranges removed or compressed on the axis, with a break glyph. */
  breaks?: WarBarChartAxisBreak[];
  /** Axes of one group share the position of zero. */
  syncGroup?: string;
  /** IANA zone, `UTC` (default) or `local`, of a `time` axis. */
  timeZone?: string;
  /** `time` tick unit; `auto` picks one for the span. */
  timeInterval?: 'auto' | 'hour' | 'day' | 'week' | 'month' | 'year';
  /** `date` (default), `datetime` or `time` labels of a `time` axis. */
  timeFormat?: 'date' | 'datetime' | 'time';
  /** Fixed `[min, max]`; same as setting both. */
  domain?: [number, number];
  /** Collision strategy of the tick labels. Unset keeps every label. */
  labelOverlap?: 'thin' | 'rotate' | 'wrap' | 'truncate' | 'none';
  /** Angle of `rotate`, in degrees. Default -45. */
  labelRotation?: number;
  /** Keeps the first and last label when thinning. */
  keepEndLabels?: boolean;
  domainMode?: 'auto' | 'grow-only' | 'locked';
  /** Length of the domain animation in ms. 0 or reduced motion: instant. */
  transitionDuration?: number;
}

export interface WarBarChartPadding {
  top?: number;
  right?: number;
  bottom?: number;
  left?: number;
}

export interface WarBarChartBaselineLine {
  visible?: boolean;
  color?: string;
  width?: number;
  dash?: string;
}

export interface WarBarChartLabelStyle {
  fontSize?: string;
  fontWeight?: string;
  /** `auto` picks the theme color that contrasts best with the bar. */
  color?: string;
  background?: string;
}
