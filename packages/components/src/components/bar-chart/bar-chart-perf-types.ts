/** Public types of rendering modes, large data and benchmarks. */
export type WarBarChartRenderMode = 'svg' | 'canvas' | 'webgl';

export interface WarBarChartCapabilities {
  webgl: boolean;
  canvas: boolean;
  worker: boolean;
  offscreen: boolean;
  deviceMemory: number;
}

export interface WarBarChartPerformance {
  renderMode?: WarBarChartRenderMode | 'auto';
  /** Bar counts from which `auto` picks canvas and webgl. */
  renderModeThresholds?: { canvas?: number; webgl?: number };
  fallbackChain?: WarBarChartRenderMode[];
  /** Overrides detection, for tests. */
  forceCapabilities?: Partial<WarBarChartCapabilities>;
  pixelRatio?: number;
  maxPixelRatio?: number;
  webgl?: { antialias?: boolean; preserveDrawingBuffer?: boolean };
  offscreen?: { enabled?: boolean };
  progressive?: { enabled?: boolean; chunkSize?: number; preview?: boolean };
  showPerfOverlay?: boolean;
  /** Longest acceptable render, in milliseconds. */
  budgetMs?: number;
  animation?: { maxBars?: number; adaptive?: boolean };
  renderScheduling?: 'raf' | 'sync';
  memoization?: boolean;
}

export interface WarBarChartDataPipeline {
  topN?: {
    count: number;
    otherLabel?: string;
    reducer?: 'sum' | 'mean' | 'max';
    sortBy?: 'value' | 'category';
  };
  binning?: {
    strategy?: 'count' | 'width' | 'sturges' | 'freedman-diaconis' | 'edges';
    count?: number;
    width?: number;
    edges?: number[];
    domain?: [number, number];
  };
  decimation?: { enabled?: boolean; minBarWidth?: number };
  virtualization?: {
    enabled?: boolean;
    overscan?: number;
    barBandSize?: number;
  };
  /** Records per bar at each level of detail. */
  lod?: { levels: number[]; reducer?: 'sum' | 'mean' | 'max' };
  worker?: {
    enabled?: boolean;
    url?: string;
    minRows?: number;
    timeout?: number;
  };
  getRowId?: (row: unknown) => string;
  /** Hides category labels that would overlap. */
  labelCollision?: {
    minGap?: number;
    /** Categories whose label is kept first. */
    priority?: string[];
  };
  /** Rows per page of the data table. */
  tablePageSize?: number;
  describe?: (stats: {
    count: number;
    min: number;
    max: number;
    trend: string;
  }) => string;
}

export interface WarBarChartTransaction {
  add?: unknown[];
  update?: unknown[];
  remove?: unknown[];
}

export interface WarBarChartColumns {
  values: ArrayLike<number>;
  categoryCodes?: ArrayLike<number>;
  categoryDictionary?: string[];
}

export interface WarBarChartRenderStats {
  mode: WarBarChartRenderMode;
  bars: number;
  renderMs: number;
  overBudget: boolean;
}

export interface WarBarChartBenchmarkScenario {
  id: string;
  kind: 'render' | 'update' | 'hover' | 'zoom' | 'stream';
  bars: number;
  mode: WarBarChartRenderMode;
  budgetMs: number;
}

export interface WarBarChartBenchmarkResult extends WarBarChartBenchmarkScenario {
  ms: number;
  pass: boolean;
}
