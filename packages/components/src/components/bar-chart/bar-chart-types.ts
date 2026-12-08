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

export interface WarBarChartLegend {
  position?: 'top' | 'bottom' | 'left' | 'right';
  align?: 'start' | 'center' | 'end';
  title?: string;
  formatter?: (label: string, index: number) => string;
  /** Longest label in pixels before an ellipsis. */
  maxLabelWidth?: number;
  /** Click entries to hide series. Default true. */
  toggle?: boolean;
  /** `isolate` keeps only the clicked series. */
  clickMode?: 'toggle' | 'isolate';
  /** Keep at least one series visible. Default true. */
  preventHideAll?: boolean;
  /** Dim the other series while an entry is hovered. Default true. */
  highlightOnHover?: boolean;
  marker?: 'square' | 'circle' | 'line';
}

export interface WarBarChartTooltip {
  trigger?: 'hover' | 'click';
  sort?: 'none' | 'asc' | 'desc';
  /** Series color markers. Default true. */
  showMarkers?: boolean;
  /** List series hidden from the legend too. */
  includeHidden?: boolean;
  showTotal?: boolean;
  totalLabel?: string;
  showPercent?: boolean;
  signDisplay?: 'auto' | 'always' | 'exceptZero';
  /** Line through the hovered category. */
  crosshair?: boolean;
}

export interface WarBarChartHover {
  /** Fade the bars that are not hovered. Default true. */
  dimOthers?: boolean;
  dimOpacity?: number;
  /** What lights up together. */
  scope?: 'bar' | 'category' | 'series';
}

export interface WarBarChartBarEvent {
  /** `category|series`, the key used by selection. */
  key: string;
  category: string;
  series: string;
  value: number;
  datum: unknown;
}

export interface WarBarChartBreakpoint {
  maxWidth: number;
  orientation?: 'vertical' | 'horizontal';
}

export interface WarBarChartColorRule {
  op: 'lt' | 'lte' | 'gt' | 'gte' | 'eq' | 'between';
  value: number | [number, number];
  color: string;
  label?: string;
}
