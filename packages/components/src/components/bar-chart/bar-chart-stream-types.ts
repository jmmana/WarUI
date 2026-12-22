/** Public types of live and streaming data. */
import type { Geometry } from './bar-chart-annotations.js';
export type WarBarChartRecord = Record<string, unknown>;

export interface WarBarChartStreaming {
  /** Field that identifies a bar; defaults to the category key. */
  keyField?: string;
  /** Largest number of records kept. */
  maxPoints?: number;
  /** Which record leaves when `maxPoints` is exceeded. */
  dropPolicy?: 'oldest' | 'smallest';
  window?: {
    duration: number;
    timeField: string;
    anchor?: 'latest' | 'now';
  };
  ordering?: 'arrival' | 'timestamp';
  duplicatePolicy?: 'replace' | 'ignore' | 'sum';
  maxLatenessMs?: number;
  pauseBuffer?: { policy?: 'queue' | 'latest' | 'drop'; maxSize?: number };
  pauseOnHover?: boolean;
  pauseOnFocus?: boolean;
  autoResumeDelayMs?: number;
  /** Shows a pause and resume button. */
  pauseButton?: boolean;
  /** Async iterable, or a function that subscribes and returns a stop. */
  source?:
    | AsyncIterable<unknown>
    | ((push: (value: unknown) => void) => (() => void) | void);
  sourceMapper?: (value: unknown) => WarBarChartRecord | WarBarChartRecord[];
  staleAfterMs?: number;
  staleStyle?: 'dim' | 'badge';
}

export interface WarBarChartLiveRender {
  mode?: 'sync' | 'frame' | 'throttle' | 'debounce';
  throttleMs?: number;
  /** False drops the render owed after the last throttle interval. */
  trailing?: boolean;
  debounceMs?: number;
  maxWaitMs?: number;
  pauseWhenHidden?: boolean;
  offscreenBehavior?: 'pause' | 'continue';
  stats?: boolean;
  adaptive?: {
    enabled?: boolean;
    targetFrameMs?: number;
    maxThrottleMs?: number;
  };
}

export interface WarBarChartRace {
  sortOrder?: 'desc' | 'asc';
  /** `total` or the field of one series. */
  sortBy?: 'total' | (string & {});
  tieBreak?: 'category' | 'arrival';
  transitionMs?: number;
  easing?: string;
  interruptBehavior?: 'retarget' | 'complete';
  topN?: number;
  showOthersBar?: boolean | string;
  /** Tweens the values between two snapshots. */
  interpolate?: boolean;
  frameDurationMs?: number;
  periodField?: string;
  periodLabel?: {
    position?: 'top-right' | 'bottom-right' | 'top-left';
    formatter?: (period: unknown) => string;
  };
}

export interface WarBarChartPlayback {
  speed?: number;
  loop?: boolean;
  scrubber?: boolean;
}

export interface WarBarChartLiveOptions {
  domain?: {
    mode?: 'fixed' | 'grow' | 'window' | 'smoothed';
    shrinkDelayMs?: number;
    headroom?: number;
  };
  motion?: {
    respectReducedMotion?: boolean;
    reducedMotionStrategy?: 'instant' | 'fade';
    forceReduced?: boolean;
  };
  announce?: {
    enabled?: boolean;
    minIntervalMs?: number;
    on?: 'leaderChange' | 'topNChange' | 'append';
    formatter?: (event: { type: string; leader: string }) => string;
  };
}

export interface WarBarChartBufferInfo {
  size: number;
  maxSize: number;
  dropped: number;
  paused: boolean;
}

export interface WarBarChartSnapshot {
  data: readonly WarBarChartRecord[];
  order: readonly string[];
  start: unknown;
  end: unknown;
  takenAt: number;
}

/** Describes what the stream controller needs from its chart. */
export interface StreamHost {
  data: unknown;
  readonly streaming: WarBarChartStreaming | undefined;
  readonly liveRender: WarBarChartLiveRender | undefined;
  readonly race: WarBarChartRace | undefined;
  readonly playback: WarBarChartPlayback | undefined;
  readonly liveOptions: WarBarChartLiveOptions | undefined;
  readonly categoryKey: string;
  readonly numericFields: string[];
  readonly geometry: Geometry;
  readonly element: HTMLElement;
  readonly updateComplete: Promise<boolean>;
  emit: (name: string, detail: unknown) => boolean;
  announce: (message: string) => void;
  requestUpdate: () => void;
}
