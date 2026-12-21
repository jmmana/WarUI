/** Encoding, export and state option types of `war-bar-chart`. */
import type {
  WarBarChartBarStyle,
  WarBarChartColorRule,
  WarBarChartViewport,
} from './bar-chart-types-interaction.js';
import type { WarBarChartPdf } from './bar-chart-pdf.js';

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
