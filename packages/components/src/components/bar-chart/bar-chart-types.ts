import type { WarBarChartAxisBreak } from './bar-chart-breaks.js';
import type { WarBarChartPdf } from './bar-chart-pdf.js';
export type { WarBarChartAxisBreak };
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

export interface WarBarChartInteraction {
  /** Which bars a pointer or keyboard position reaches: `point`, `nearest`, `category` or a registered name. */
  mode?: string | { hover?: string; tooltip?: string; selection?: string };
  /** Only bars under the position count in `nearest`. */
  intersect?: boolean;
  /** CSS cursor over bars and over the empty plot. */
  cursor?: {
    bar?: string;
    plot?: string;
    resolver?: (datum: unknown) => string | undefined;
  };
  /** Shift+click selects every category between two bars. */
  rangeSelect?: boolean;
  /** Only emit `war-selection-change`; the host sets `selectedKeys`. */
  controlledSelection?: boolean;
  /** Drop selected keys that leave the data. */
  pruneSelection?: boolean;
  isSelectable?: (datum: unknown, key: string) => boolean;
  maxSelection?: number;
  onLimit?: 'block' | 'replaceOldest';
  /** Return false to cancel, or the keys to select instead. */
  beforeSelectionChange?: (next: string[]) => boolean | string[] | void;
  /** `column` makes the whole band react, however small the bar. */
  hit?: 'bar' | 'column';
  /** Emit `war-cross-filter` with the selected categories. */
  crossFilter?: { field?: string };
  /** Categories matched by another view. */
  externalFilter?: { categories: string[]; mode?: 'dim' | 'hide' };
}

export interface WarBarChartHover {
  /** Fade the bars that are not hovered. Default true. */
  dimOthers?: boolean;
  dimOpacity?: number;
  /** What lights up together. */
  scope?: 'bar' | 'category' | 'series';
  /** False turns every hover effect off. */
  enabled?: boolean;
  /** Fill and outline of the hovered bar. */
  fill?: string;
  stroke?: string;
}

export interface WarBarChartBarEvent {
  /** `category|series`, the key used by selection. */
  key: string;
  category: string;
  series: string;
  value: number;
  datum: unknown;
  formattedValue?: string;
  /** Segment of a stack: where it starts and ends, and its share. */
  stack?: { start: number; end: number; total: number; percent: number };
  /** Position of the series inside a group. */
  groupIndex?: number;
  /** Input that caused the event. */
  pointerType?: 'mouse' | 'touch' | 'pen' | 'keyboard';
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

export interface WarBarChartViewport {
  /** First visible category. */
  start: number;
  /** One past the last visible category. */
  end: number;
}

export interface WarBarChartZoom {
  enabled?: boolean;
  /** Share of the span added or removed per wheel notch. Default 0.2. */
  speed?: number;
  anchor?: 'cursor' | 'center';
  wheel?: boolean;
  /** Key that must be held for the wheel to zoom. Default `ctrl`. */
  wheelModifier?: 'ctrl' | 'alt' | 'shift' | 'none';
  drag?: 'pan' | 'brush';
  minSpan?: number;
  maxSpan?: number;
  visibleCategories?: number;
  scrollbar?: boolean;
  navigator?: boolean;
  /** Zoom in, zoom out, reset, back and forward buttons. */
  buttons?: boolean;
  /** The value axis fits the visible bars. Default true. */
  autoFitValue?: boolean;
  /** Keep the newest categories in view when data is appended. */
  follow?: boolean;
  /** Only emit events; the `viewport` property is set by the host. */
  controlled?: boolean;
  /** Round the viewport to whole categories. Default true; false keeps fractions. */
  snap?: boolean;
  /** `nearest` rounds, `outward` keeps everything inside the range, `inward` only whole categories. */
  snapMode?: 'nearest' | 'outward' | 'inward';
  /** False moves bars straight to the snapped viewport without easing. Default true. */
  snapAnimation?: boolean;
  /** How long viewport changes ease, in ms. 0 or reduced motion: instant. */
  animation?: {
    duration?: number;
    easing?: string;
    respectReducedMotion?: boolean;
  };
}

export interface WarBarChartDrilldown {
  enabled?: boolean;
  /** Field holding the child rows. Default `children`. */
  childrenKey?: string;
  /** Field identifying a row. Default `id`. */
  idKey?: string;
  /** Set it for flat rows that point at their parent. */
  parentKey?: string;
  trigger?: 'click' | 'dblclick';
  loadChildren?: (
    datum: unknown,
    context: { signal: AbortSignal; series?: string },
  ) => Promise<unknown[]>;
  /** `segment` drills the clicked stack segment, scoped to its series. Default `category`. */
  target?: 'category' | 'segment';
  /** Most bars a level shows; the rest are grouped into an Others bar. */
  topN?: number;
  /** Name of the grouped bar. Default `Others`. */
  othersLabel?: string;
  /** Drilling into Others pages through the remaining items. Default true. */
  othersDrillable?: boolean;
  hasChildren?: (datum: unknown) => boolean;
  cache?: boolean;
  breadcrumb?: boolean;
  rootLabel?: string;
  maxCrumbs?: number;
  /** Line of context about the parent of the level on screen. */
  showParent?: (datum: unknown, name: string) => string;
  /** Motion of the level swap. Instant with `type: 'none'` or `enabled: false`. */
  transition?: {
    enabled?: boolean;
    type?: 'expand' | 'fade' | 'slide' | 'none';
    duration?: number;
    easing?: string;
    /** Milliseconds between consecutive children. */
    stagger?: number;
    /** Default true; false keeps the motion under a reduced-motion preference. */
    respectReducedMotion?: boolean;
  };
  /** Keeps view state per level. */
  preserveState?: boolean;
  /** State kept per level: `selection`, `legend`, `sort`, `zoom`. Default all. */
  preserveKeys?: ('selection' | 'legend' | 'sort' | 'zoom')[];
  /** State that carries down to child levels. */
  inheritToChildren?: ('legend' | 'sort')[];
  /** Overrides applied while at depth 1, 2 and so on. */
  levels?: {
    orientation?: 'vertical' | 'horizontal';
    valueKey?: string;
    categoryKey?: string;
  }[];
}

export interface WarBarChartAnimation {
  enabled?: boolean;
  /** Milliseconds of the enter motion. Default 400. */
  duration?: number;
  updateDuration?: number;
  delay?: number;
  /** `linear`, `easeIn`, `easeOut`, `easeInOut`, `backOut`, `elasticOut` or a CSS easing. */
  easing?: string;
  enter?: 'grow' | 'fade' | 'slide' | 'none';
  /** Milliseconds between consecutive bars. */
  stagger?: number;
  order?: 'index' | 'reverse' | 'value' | 'center';
  /** Animate value and position changes. Default true. `signChange` picks how a bar crosses zero. */
  update?: boolean | { signChange?: 'through-zero' | 'direct' };
  /** Bar count above which motion is reduced. Default 300. */
  threshold?: number;
  /** What a bar that leaves the chart does. */
  exit?: {
    type?: 'shrink' | 'fade' | 'shrinkFade' | 'none';
    duration?: number;
  };
  /** Segments of a stack enter together or one after the other. */
  stack?: { mode?: 'together' | 'sequential'; segmentDelay?: number };
  /** Domain changes of the value axis. */
  axis?: { enabled?: boolean; duration?: number };
  /** Changing `series[].type` morphs each element; false crossfades instead. */
  morph?: boolean;
  /** `retarget` (default) starts from the current frame, `queue` waits, `snap` finishes first. */
  interrupt?: 'retarget' | 'queue' | 'snap';
  /** Bars that leave a sliding window slide out instead of vanishing. */
  stream?: { shift?: 'slide' | 'none' };
  /** Drives every script animation by hand; see `createManualClock`. */
  clock?: import('./bar-chart-motion.js').ManualClock;
}

export interface WarBarChartBarStyle {
  color?: string;
  pattern?:
    'diagonal' | 'dots' | 'horizontal' | 'vertical' | 'backslash' | 'grid';
  opacity?: number;
  outline?: boolean;
  filter?: string;
}

export interface WarBarChartEncoding {
  threshold?: {
    value: number;
    inclusive?: boolean;
    above?: string;
    below?: string;
    aboveLabel?: string;
    belowLabel?: string;
  };
  /** Ranges include `from` and exclude `to`. */
  bands?: { from?: number; to?: number; color: string; label?: string }[];
  negative?: { color?: string; zeroColor?: string };
  scale?: {
    type?: 'sequential' | 'diverging' | 'quantize' | 'quantile';
    colors?: string[];
    domain?: [number, number];
    mid?: number;
    symmetric?: boolean;
    steps?: number;
    clamp?: boolean;
    overflowColor?: string;
    underflowColor?: string;
  };
  target?: { key: string; above?: string; below?: string };
  rules?: (WarBarChartColorRule & {
    label?: string;
    pattern?: WarBarChartBarStyle['pattern'];
  })[];
  top?: { count: number; color?: string };
  bottom?: { count: number; color?: string };
  /** Rank whole stacks instead of segments. */
  rankStacks?: boolean;
  deemphasize?: 'opacity' | 'desaturate';
  style?: (
    datum: unknown,
    context: { value: number; stackTotal: number },
  ) => WarBarChartBarStyle | undefined;
  /** One pattern per class, so color is not the only cue. */
  patterns?: boolean;
  /** Swatches of the classes, or the gradient of the scale. */
  legend?: boolean;
  /** Reference lines at the thresholds and band edges. */
  lines?: boolean;
}

export type WarBarChartMessages = Record<
  string,
  string | Partial<Record<Intl.LDMLPluralRule, string>>
>;

/** Options of `exportCSV()`. */
export interface WarBarChartCsvOptions {
  /** Writes numbers with the chart locale. Default false: raw numbers are safest. */
  localeNumbers?: boolean;
  /** `auto` uses `;` when the locale decimal separator is a comma. Default `auto`. */
  delimiter?: string;
  /** Headers come from the message catalog (`header.<name>`). */
  translateHeaders?: boolean;
}

export interface WarBarChartExport {
  /** CSV settings. `valueMode`: `raw` (default), `formatted` (chart format) or `locale` (Intl numbers). */
  csv?: { valueMode?: 'raw' | 'formatted' | 'locale' };
  /** PDF page setup, metadata, mode and tagging. */
  pdf?: WarBarChartPdf;
  /** Inline fonts as data URLs in SVG exports. */
  embedFonts?: boolean;
  /** Font binaries by family, to avoid fetching them. */
  fonts?: Record<string, ArrayBuffer | Uint8Array>;
  /** Inline images as data URLs in SVG exports. */
  embedImages?: boolean;
  crossOrigin?: 'anonymous' | 'use-credentials';
  /** Same-origin URL of a worker script used for large exports. */
  workerUrl?: string;
  /** Nonce for style elements the export injects. */
  nonce?: string;
  accessibility?: { description?: string };
  svg?: { role?: string };
  /** Serialise large CSV exports off the main thread. */
  useWorker?: boolean;
  /** Rows per chunk of a large export. Default 5000. */
  chunkSize?: number;
  /** False leaves reference lines and annotations out of images. */
  includeAnnotations?: boolean;
  /** Buttons above the chart: built-in ids or custom actions. */
  toolbar?: (
    | 'png'
    | 'svg'
    | 'csv'
    | 'json'
    | 'copy'
    | 'copy-data'
    | 'print'
    | 'share'
    | { label: string; run: () => void }
  )[];
  /** `{title}` and `{date}` are replaced. */
  fileName?: string;
  /** Pixel ratio of PNG images. Default 2. */
  scale?: number;
  background?: string;
  title?: string;
  caption?: string;
  /** `visible` exports the zoomed window. Default `all`. */
  scope?: 'all' | 'visible';
  delimiter?: string;
  /** Writes numbers with this function, for locale numbers. Raw numbers by default. */
  numberFormatter?: (value: number) => string;
  bom?: boolean;
  escapeFormulas?: boolean;
  /** Text of each value in CSV files. */
  valueFormatter?: (value: number) => string;
}

export interface WarBarChartState {
  viewport?: WarBarChartViewport;
  drill?: string[];
  hidden?: string[];
  selected?: string[];
  orientation?: 'vertical' | 'horizontal';
  /** The data table is shown. */
  table?: boolean;
}

export type WarBarChartStateSource =
  'user' | 'api' | 'url' | 'storage' | 'history' | 'replay' | 'link';

export interface WarBarChartStateChange {
  state: WarBarChartState;
  changed: string[];
  events: { type: string; payload: unknown }[];
  meta: {
    source: WarBarChartStateSource;
    seq: number;
    timestamp: number;
    correlationId?: string;
  };
}

export interface WarBarChartStorageAdapter {
  get(key: string): string | null | Promise<string | null>;
  set(key: string, value: string): void | Promise<void>;
  remove(key: string): void | Promise<void>;
}

export interface WarBarChartUrlSync {
  mode?: 'push' | 'replace';
  prefix?: string;
  slices?: string[];
  debounceMs?: number;
  encoding?: 'readable' | 'compact' | 'auto';
  maxLength?: number;
  /** Replaces `location` and `history`, for routers and tests. */
  adapter?: {
    read(): string;
    write(search: string, mode: 'push' | 'replace'): void;
    subscribe?(listener: () => void): () => void;
  };
  onSync?: (search: string) => void;
}

export interface WarBarChartStateOptions {
  /** Applied once, then the chart owns its state. */
  defaultState?: WarBarChartState;
  /** State rendered by the server, applied before saved state. */
  initialState?: WarBarChartState;
  /** Controlled: the chart only proposes changes through `onStateChange`. */
  state?: WarBarChartState;
  onStateChange?: (
    state: WarBarChartState,
    changed: string[],
    change: WarBarChartStateChange,
  ) => void;
  /** Mutate `next`, or set `prevented` and `reason`. */
  onBeforeStateChange?: (context: {
    previous: WarBarChartState;
    next: WarBarChartState;
    changed: string[];
    source: WarBarChartStateSource;
    prevented: boolean;
    reason: string;
  }) => void;
  devWarnings?: boolean;
  historyLimit?: number;
  onHistoryChange?: (history: {
    canUndo: boolean;
    canRedo: boolean;
    size: number;
  }) => void;
  /** Storage key; setting it turns persistence on. Off by default. */
  persistKey?: string;
  persistStorage?: WarBarChartStorageAdapter;
  persistDebounceMs?: number;
  persistInclude?: (keyof WarBarChartState)[];
  persistExclude?: (keyof WarBarChartState)[];
  /** Milliseconds a saved slice stays valid. */
  persistTtl?: Partial<Record<keyof WarBarChartState, number>>;
  now?: () => number;
  chartId?: string;
  version?: number;
  stateMigrations?: Record<
    number,
    (state: Record<string, unknown>) => Record<string, unknown>
  >;
  onMigrate?: (from: number, to: number) => void;
  strictRestore?: boolean;
  onStateSanitized?: (report: {
    state: WarBarChartState;
    dropped: string[];
  }) => void;
  onRestore?: (state: WarBarChartState | undefined) => void;
  onPersistError?: (error: unknown) => void;
  urlSync?: WarBarChartUrlSync;
  /** Shared store linking several charts. */
  store?: {
    getState(): WarBarChartState;
    setState(patch: WarBarChartState): void;
    subscribe(listener: (state: WarBarChartState) => void): () => void;
  };
  linkSlices?: (keyof WarBarChartState)[];
}

export interface WarBarChartWaterfall {
  increaseColor?: string;
  decreaseColor?: string;
  totalColor?: string;
  connectors?: boolean;
  /** SVG dash pattern of the connectors, such as `4 3`. */
  connectorDash?: string;
  /** Field marking a point as a subtotal. Defaults to `isSubtotal`. */
  subtotalKey?: string;
  /** Field marking a point as a total. Defaults to `isTotal`. */
  totalKey?: string;
}

export interface WarBarChartLimits {
  maxDataPoints?: number;
  maxSeries?: number;
  maxLabelLength?: number;
  /** Longest tooltip template, in characters. */
  maxTemplateLength?: number;
}
