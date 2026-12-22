/** Label, legend and tooltip option types of `war-bar-chart`. */
import type { WarBarChartLabelStyle } from './bar-chart-types-axes.js';

export interface WarBarChartDataLabels {
  /** `count` rolls the number from the old value, `position` slides the label. */
  animate?: 'count' | 'position' | 'none';
  animation?: { countUp?: boolean; duration?: number };
  /** `auto` takes the first of `autoCandidates` that fits. */
  position?: 'outside' | 'inside-end' | 'center' | 'inside-base' | 'auto';
  autoCandidates?: ('outside' | 'inside-end' | 'center' | 'inside-base')[];
  /** What a label that does not fit inside its bar does. */
  overflow?: 'none' | 'hide' | 'outside' | 'truncate';
  fitMargin?: number;
  /** Hide or move labels that cover each other. */
  collision?: 'none' | 'hide' | 'shift';
  priority?: 'value' | 'order';
  collisionPadding?: number;
  /** Print values, shares of the stack or series, or both. */
  valueType?: 'value' | 'percent' | 'both';
  percentDecimals?: number;
  /** False hides the labels of zero values. */
  showZero?: boolean;
  /** Text printed where a value is missing. */
  nullText?: string;
  /** Move labels that would leave the plot back inside it. */
  keepInPlot?: boolean;
  /** Cut labels at the plot edge. */
  clip?: boolean;
  /** Clickable labels that follow the hovered bar. */
  interactive?: boolean;
  /** Draw at most this many labels, the largest first. */
  maxLabels?: number;
  /** False removes the labels of this series or datum. */
  enabled?: boolean;
  /** Smallest contrast of `color: 'auto'` before a halo is added. */
  minContrastRatio?: number;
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
    /** Share of the stack, or of the series when not stacked. */
    percent: number;
  }) => string | string[];
  /** Per-label look; a function receives the datum and returns overrides for that label. */
  style?:
    | WarBarChartLabelStyle
    | ((
        datum: unknown,
        context: { value: number; series: string; category: string },
      ) => WarBarChartLabelStyle | undefined);
  /** Picks the label color that contrasts best with its bar. Same as `style.color: 'auto'`. */
  autoContrast?: boolean;
  /** Contrast ratio the labels aim for (4.5 or 7). Same as `minContrastRatio`. */
  contrastTarget?: number;
  /** Hide the labels of bars shorter than this, in pixels. */
  minBarLength?: number;
  rotation?: number;
}

export interface WarBarChartStackLabels {
  formatter?: (value: number, category: string) => string;
  format?: Intl.NumberFormatOptions;
  /** Distance from the end of the stack. Default 4. */
  offset?: number;
  style?: { fontSize?: string; fontWeight?: string; color?: string };
}

/** Keyboard navigation settings. */
export interface WarBarChartKeyboard {
  /** `visual` (default) makes the arrows follow the screen; `logical` always moves by data order. */
  arrowMapping?: 'visual' | 'logical';
}

export interface WarBarChartLegend {
  /** `start` and `end` mirror in rtl; `left` and `right` are physical and never mirror. */
  position?: 'top' | 'bottom' | 'left' | 'right' | 'start' | 'end';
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
  /** One column of entries instead of a row. */
  orientation?: 'horizontal' | 'vertical';
  /** Lay the entries out in this many columns. */
  columns?: number;
  /** Pixels between entries, between rows and around the legend. */
  itemGap?: number;
  rowGap?: number;
  padding?: number;
  maxWidth?: number;
  maxHeight?: number;
  /** What happens to entries that do not fit. */
  overflow?: 'wrap' | 'scroll' | 'paginate';
  pageSize?: number;
  /** Draw over the plot, in a corner. */
  floating?: boolean | 'top-start' | 'top-end' | 'bottom-start' | 'bottom-end';
  /** Overrides applied when the chart width matches. */
  responsive?: {
    maxWidth?: number;
    minWidth?: number;
    options: Omit<WarBarChartLegend, 'responsive'>;
  }[];
  /** Aggregate printed beside each entry; `hovered` follows the category. */
  value?: 'sum' | 'mean' | 'max' | 'hovered';
  valueFormatter?: (value: number, series: string) => string;
  /** Returns the marker: text, a DOM node or a Lit template. */
  renderMarker?: (context: {
    label: string;
    color: string;
    hidden: boolean;
  }) => unknown;
  /** Returns the content of an entry; it stays inside the toggle button. */
  renderEntry?: (context: {
    label: string;
    index: number;
    color: string;
    visible: boolean;
    value: string | undefined;
  }) => unknown;
  /** Mark the entry of the hovered bar. */
  linkPlotHover?: boolean;
  /** Announce visibility changes to screen readers. */
  announce?: boolean;
  /** Only emit events; the host sets `hiddenSeries`. */
  controlled?: boolean;
}

export interface WarBarChartLegendItem {
  label: string;
  color: string;
  visible: boolean;
  highlighted: boolean;
  group: string | undefined;
}

export interface WarBarChartTooltip {
  /** Mode that picks the bars the tooltip lists; overrides `interaction.mode.tooltip`. */
  mode?: string;
  trigger?: 'hover' | 'click';
  sort?: 'none' | 'asc' | 'desc';
  /** Series color markers. Default true. */
  showMarkers?: boolean;
  /** List series hidden from the legend too. */
  includeHidden?: boolean;
  showTotal?: boolean;
  totalLabel?: string;
  showPercent?: boolean;
  /** Adds the raw value beside the share when values are normalised. */
  showRaw?: boolean;
  signDisplay?: 'auto' | 'always' | 'exceptZero';
  /** Line through the hovered category. */
  crosshair?: boolean;
  /** Wait before showing and hiding on pointer, in milliseconds. */
  showDelay?: number;
  hideDelay?: number;
  transition?: 'none' | 'fade';
  /** `pointer` follows the mouse; `anchor` stays next to the bar. */
  position?: 'anchor' | 'pointer';
  /** Side of the bar; flips when there is no room. */
  placement?: 'auto' | 'top' | 'bottom' | 'left' | 'right' | 'start' | 'end';
  anchorTo?: 'bar-end' | 'bar-center' | 'category';
  offset?: number;
  /** HTML with `{category}`, `{series}`, `{value}` and `{rows}`. */
  template?: string;
  /** Returns the whole content: text, a DOM node or a Lit template. */
  render?: (context: WarBarChartTooltipContext) => unknown;
  /** Shade the band of the hovered category. */
  band?: boolean;
  /** Print the category and value where the crosshair meets the axes. */
  axisLabels?: boolean;
  /** A click keeps the tooltip open, with a close button. */
  pinnable?: boolean;
  /** Read the content to screen readers on every change. */
  announce?: boolean;
  /** Rows listed before the rest are counted. */
  maxRows?: number;
  moreLabel?: (count: number) => string;
  /** What a missing value shows in shared mode. */
  nullDisplay?: 'placeholder' | 'omit';
  nullText?: string;
  /** Touch behaviour of the tooltip; see `touch` for the rest. */
  touch?: import('./bar-chart-touch.js').WarBarChartTouch;
  /** `chart` (default) keeps it inside the chart, `body` or an element portals it out. */
  appendTo?: 'chart' | 'body' | HTMLElement;
  zIndex?: number;
  className?: string;
}

/** Charts of one group show the same category at the same time. */
export interface WarBarChartSync {
  group: string;
  /** Match by position or by category name. Default `categoryKey`. */
  match?: 'index' | 'categoryKey';
  /** False only reports `sync-hover`; the receiving chart shows no tooltip. Default true. */
  showTooltips?: boolean;
}

export interface WarBarChartTooltipContext {
  category: string;
  series: string;
  value: number;
  datum: unknown;
  rows: { label: string; value: number | null; text: string; color: string }[];
}
