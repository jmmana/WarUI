/** Public option types of `war-bar-chart`. */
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

export interface WarBarChartCategoryAxis {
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
}

export interface WarBarChartValueAxis {
  type?: 'linear' | 'log';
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

export interface WarBarChartDataLabels {
  position?: 'outside' | 'inside-end' | 'center' | 'inside-base';
  /** Position of the labels of negative bars; defaults to `position`. */
  negativePosition?: 'outside' | 'inside-end' | 'center' | 'inside-base';
  offset?: number;
  format?: Intl.NumberFormatOptions;
  /** Returns the label; an array prints one line per item. */
  template?: (context: {
    value: number;
    category: string;
    series: string;
    datum: unknown;
  }) => string | string[];
  style?: {
    fontSize?: string;
    fontWeight?: string;
    color?: string;
    background?: string;
  };
  /** Hide the labels of bars shorter than this, in pixels. */
  minBarLength?: number;
  rotation?: number;
}
