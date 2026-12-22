/** Interaction, zoom, drilldown and animation option types of `war-bar-chart`. */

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
