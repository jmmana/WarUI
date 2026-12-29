import type {
  LineFillSeriesOptions,
  LineFillSeriesState,
} from './line-chart-fill-types.js';
import type { LineScene } from './line-chart-scene.js';
import type { LineChartHost } from './line-chart-host.js';
type LineArea = import('./features/line-chart-area.js').LineArea;
type LineBand = import('./features/line-chart-area.js').LineBand;
import {
  type LineMarkerContext,
  type LineMarkerRender,
  type LineMarkerStyle,
} from './line-chart-marker-core.js';
import type { LineStroke } from './line-chart-stroke-types.js';
export type {
  LineDash,
  LineSide,
  LineStroke,
} from './line-chart-stroke-types.js';

/** Pure data, scale, path and palette helpers of `war-line-chart`. No DOM, no other chart. */

export type LineMissing = 'gap' | 'connect' | 'zero';
export type LineCurve =
  | 'linear'
  | 'monotoneX'
  | 'monotoneY'
  | 'cardinal'
  | 'natural'
  | 'stepBefore'
  | 'stepAfter'
  | 'stepMiddle';

export interface LineMarkers {
  visible?: boolean;
  size?: number;
  /** A built-in shape or the name of a registered `symbols` entry. */
  shape?:
    | 'circle'
    | 'square'
    | 'diamond'
    | 'triangle'
    | 'triangleDown'
    | 'cross'
    | (string & {});
  strokeWidth?: number;
  opacity?: number;
  /** Give each series the next shape of this list. */
  cycle?: LineMarkers['shape'][];
  /** Numeric field mapped to marker size within `sizeRange` pixels. */
  sizeField?: string;
  sizeRange?: [number, number];
  /** Hide markers when points are closer than this many pixels. */
  minSpacing?: number;
  /** Larger distinct markers for the first, last, minimum and maximum points. */
  highlight?: {
    first?: boolean;
    last?: boolean;
    min?: boolean;
    max?: boolean;
    scale?: number;
  };
  /** `hover` shows markers while the chart is hovered; `never` hides them. */
  mode?: 'always' | 'hover' | 'never';
  fill?: string;
  stroke?: string;
  /** Custom symbols: SVG path data in a 0..1 unit box, used through `shape`. */
  symbols?: Record<string, string>;
  /** Returns a path (unit box) or an image url for one point. */
  render?: (ctx: LineMarkerContext) => LineMarkerRender | undefined;
  /** Style overrides computed per point, for example by value. */
  style?: (ctx: LineMarkerContext) => LineMarkerStyle | undefined;
  /** Style of the hovered or focused point; `halo` adds a ring of that extra radius. */
  hover?: LineMarkerStyle & { halo?: number };
  /** Pointer distance in pixels that still hits a marker. */
  hitRadius?: number;
  /** `true` (default) snaps the tooltip to the nearest x; `false` needs the pointer within `hitRadius`. */
  snap?: boolean;
  /** Click selection mode. */
  selection?: 'none' | 'single' | 'multiple';
  /** How markers enter. */
  animation?: 'none' | 'fade' | 'scale';
  /** Larger, outlined markers with a distinct shape per series. */
  highContrast?: boolean;
  /** `canvas` draws markers on a canvas; `auto` does so above `canvasThreshold` points. */
  renderer?: 'svg' | 'canvas' | 'auto';
  canvasThreshold?: number;
}

export interface LineStackOptions {
  id?: string;
  mode?: 'normal' | 'percent';
  negatives?: 'separate' | 'together';
}

export type LinePaletteName = 'default' | 'cool' | 'mono';

export type LineColorAssignment = 'byIndex' | 'byId';

export interface LineSeriesOptions extends LineFillSeriesOptions {
  id?: string;
  name?: string;
  /** Bar-chart compatible alias of `yField`. */
  key?: string;
  /** Bar-chart compatible alias of `name`. */
  label?: string;
  yField?: string;
  xField?: string;
  /** Own records; the chart-level data when absent. */
  data?: unknown[];
  color?: string;
  curve?: LineCurve;
  missing?: LineMissing;
  visible?: boolean;
  markers?: LineMarkers;
  stroke?: LineStroke;
  /** Cardinal spline tension, 0 to 1 (default 0). */
  tension?: number;
  /** Keep smoothed curves inside the data extent. */
  clamp?: boolean;
  /** `stepBefore`: also hold the first value over the interval before it. */
  extendFirstStep?: boolean;
  /** `stepAfter`: also hold the last value over the interval after it. */
  extendLastStep?: boolean;
  /** Paint order; the legend order is unchanged. */
  zIndex?: number;
  group?: string;
  /** `y2` binds the series to the secondary axis. */
  axis?: 'y' | 'y2';
  stack?: boolean | string | LineStackOptions;
  area?: LineArea | boolean;
  band?: LineBand | LineBand[];
  /** Fill or band only; no line. */
  noLine?: boolean;
  /** Keep at most 2 x this many points per line (min/max preserving). */
  decimate?: number;
  /** Draw fewer points, none further than `simplifyTolerance` from the line. */
  simplify?: boolean;
  /** Pixels; 0.5 by default. */
  simplifyTolerance?: number;
  unit?: string;
  precision?: number;
  format?: (value: number) => string;
}

export interface LinePoint {
  category: string;
  index: number;
  datum: unknown;
  /** Value after the `missing` policy; null when missing. */
  value: number | null;
  /** The value found in the record, before the `zero` policy. */
  raw: number | null;
}

export interface ResolvedSeries extends LineFillSeriesState {
  id: string;
  name: string;
  visible: boolean;
  curve: LineCurve;
  missing: LineMissing;
  markers: Required<Pick<LineMarkers, 'visible' | 'size' | 'shape' | 'mode'>> &
    Omit<LineMarkers, 'visible' | 'size' | 'shape' | 'mode'>;
  stroke: LineStroke;
  tension: number;
  clamp: boolean;
  extendFirstStep?: boolean;
  extendLastStep?: boolean;
  zIndex: number;
  group: string | undefined;
  axis: 'y' | 'y2';
  stack: LineStackOptions | undefined;
  area: LineArea | undefined;
  bands: LineBand[];
  noLine: boolean;
  decimate: number | undefined;
  simplify: number | undefined;
  unit: string | undefined;
  precision: number | undefined;
  format: ((value: number) => string) | undefined;
  explicitColor?: string;
  slot: number;
  color: string;
  points: (LinePoint | undefined)[];
}

export interface LineIssue {
  code:
    | 'duplicate-id'
    | 'missing-field'
    | 'missing-link'
    | 'missing-category'
    | 'duplicate-category'
    | 'duplicate-x'
    | 'non-finite'
    | 'unparseable'
    | 'bad-time'
    | 'unsorted-x'
    | 'schema-required'
    | 'schema-null'
    | 'schema-type'
    | 'schema-range';
  message: string;
  series?: string;
}

// ---- series -----------------------------------------------------------------

export interface ResolveInput {
  /** Puts the last category first. */
  isReversed?: boolean;
  data: unknown[];
  series: LineSeriesOptions[];
  categoryKey: string;
  valueKey: string;
  missing: LineMissing;
  curve: LineCurve;
  markers: { visible: boolean; size: number };
  markerOptions?: LineMarkers;
  palette: LinePaletteName;
  colorAssignment: LineColorAssignment;
  categoryOrder: 'data' | 'asc' | 'desc' | readonly string[];
  /** Fallback series name: (n) => `Series n`. */
  seriesName: (n: number) => string;
  hidden?: ReadonlySet<string>;
}

export interface Resolved {
  categories: string[];
  series: ResolvedSeries[];
  issues: LineIssue[];
  /** Number of times each distinct data array was parsed (shared data parses once). */
  parses: number;
  /** Rows the hidden table writes so far; all of them when unset. */
  tableEnd?: number;
}

export interface Domain {
  min: number;
  max: number;
  step: number;
  ticks: number[];
  /** Ticks between the major ones, without labels. */
  minor?: number[];
  /** Position of a value on a scale that is not linear. */
  map?: (value: number) => number;
  /** The minimum sits at the top. */
  reverse?: boolean;
  /** Draws values beyond the ends on the ends. */
  clamp?: boolean;
  /** The text of a tick, when the scale writes its own. */
  format?: ((value: number) => string | undefined) | undefined;
  /** Ticks written as powers, to be read aloud. */
  power?: (value: number, chart: LineChartHost) => string | undefined;
  /** Minor ticks that get a label. */
  labelled?: number[];
  /** True for a value the axis cannot place. */
  isGap?: (value: number) => boolean;
}

export interface DomainOptions {
  min?: number;
  max?: number;
  includeZero?: boolean;
  tickCount?: number;
}

// ---- paths ------------------------------------------------------------------

export interface XY {
  x: number;
  y: number;
}

// ---- labels -----------------------------------------------------------------

export interface LabelOptions {
  formatter?: (
    value: number,
    index: number,
    ticks: readonly number[],
  ) => unknown;
  prefix?: string;
  suffix?: string;
  decimals?: number;
}

export interface GradientStop {
  offset: number;
  color: string;
}

/** What the scene asks of a time axis. */
export interface TimeScale {
  /** The position of a category index. */
  xAt: (index: number) => number;
  grid: number[];
  ticks?: readonly { x: number; text: string }[];
  render: (scene: LineScene) => unknown;
}
