/** Live data: ingest, scheduling, pause, race, playback and sources. */
import type { Geometry } from './bar-chart-annotations.js';
import type {
  WarBarChartBufferInfo,
  WarBarChartLiveOptions,
  WarBarChartLiveRender,
  WarBarChartPlayback,
  WarBarChartRace,
  WarBarChartRecord,
  WarBarChartSnapshot,
  WarBarChartStreaming,
} from './bar-chart-stream-types.js';
import {
  renderPeriodOverlay,
  renderLiveControls,
} from './bar-chart-stream-view.js';
import { applyRaceSlide } from './bar-chart-stream-slide.js';
import {
  openLiveSource,
  syncVisibilityWatch,
  syncLiveStream,
} from './bar-chart-stream-source.js';
import {
  computeRace,
  measureRender,
  computeRows,
  emitLive,
  renderRows,
} from './bar-chart-stream-commit.js';
import {
  getRecords,
  updateValues,
  applyRecords,
  getBufferInfo,
  createSnapshot,
  computeDomainMax,
} from './bar-chart-stream-ingest.js';
import {
  handleFrame,
  handleFrames,
  handleHoldStream,
  syncStaleData,
  setStaleState,
  syncFlush,
} from './bar-chart-stream-playback.js';
import {
  handlePauseStream,
  handleResumeStream,
} from './bar-chart-stream-pause.js';
import { updateHiddenState } from './bar-chart-stream-hidden.js';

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

export class StreamController {
  paused = false;
  stale = false;
  frame = 0;
  playing = false;
  period: unknown;
  latest: WarBarChartRecord[] | undefined;
  shown: unknown;
  queue: WarBarChartRecord[][] = [];
  dropped = 0;
  updates = 0;
  timer: ReturnType<typeof setTimeout> | undefined;
  waitStart = 0;
  lastCommit = 0;
  throttle = 0;
  staleTimer: ReturnType<typeof setTimeout> | undefined;
  resumeTimer: ReturnType<typeof setTimeout> | undefined;
  playTimer: ReturnType<typeof setInterval> | undefined;
  tween = 0;
  frames: WarBarChartRecord[][] = [];
  lastUpdate = 0;
  autoReason = '';
  hidden = false;
  order: string[] = [];
  places = new Map<string, number>();
  moving: Animation[] = [];
  maximum: number | undefined;
  shrinkSince = 0;
  announcedAt = 0;
  source: unknown;
  stopSource: (() => void) | undefined;
  observer: IntersectionObserver | undefined;

  constructor(readonly host: StreamHost) {}

  get options(): WarBarChartStreaming {
    return this.host.streaming ?? {};
  }
  get key(): string {
    return this.options.keyField ?? this.host.categoryKey;
  }

  /** Everything ingested, whether or not it is on screen yet. */
  rows(): WarBarChartRecord[] {
    // Data assigned by the app replaces the stream state.
    if (this.host.data !== this.shown) {
      this.shown = this.host.data;
      this.latest = Array.isArray(this.host.data)
        ? (this.host.data as WarBarChartRecord[])
        : [];
    }
    return this.latest ?? [];
  }

  append(records: WarBarChartRecord | WarBarChartRecord[]): void {
    const list = Array.isArray(records) ? records : [records];
    this.touch();
    if (this.paused) {
      this.buffer(list);
      return;
    }
    this.take(list);
    this.schedule();
  }

  take(list: WarBarChartRecord[]): void {
    return getRecords(this, list);
  }

  shift(count = 1): WarBarChartRecord[] {
    const rows = this.rows();
    const removed = rows.slice(0, count);
    this.latest = rows.slice(count);
    this.host.emit('data-shifted', { removed });
    this.schedule();
    return removed;
  }

  update(
    changes: WarBarChartRecord[],
    mode: 'set' | 'increment' = 'set',
  ): number {
    return updateValues(this, changes, mode);
  }

  schedule(): void {
    return syncFlush(this);
  }

  /** Renders the latest state now. */
  flush(): void {
    clearTimeout(this.timer);
    this.timer = undefined;
    this.waitStart = 0;
    const rows = this.rows();
    const race = this.host.race;
    const next = race ? this.rank(rows, race) : rows;
    this.lastCommit = Date.now();
    const started = performance.now();
    const coalesced = this.updates;
    this.updates = 0;
    if (race?.interpolate && !this.reduced && Array.isArray(this.host.data))
      this.interpolate(this.host.data as WarBarChartRecord[], next, race);
    else this.show(next);
    void this.host.updateComplete.then(() =>
      this.measure(performance.now() - started, coalesced),
    );
  }

  show(rows: WarBarChartRecord[]): void {
    return renderRows(this, rows);
  }

  interpolate(
    from: WarBarChartRecord[],
    to: WarBarChartRecord[],
    race: WarBarChartRace,
  ): void {
    return computeRace(this, from, to, race);
  }

  measure(renderMs: number, coalesced: number): void {
    return measureRender(this, renderMs, coalesced);
  }

  rank(rows: WarBarChartRecord[], race: WarBarChartRace): WarBarChartRecord[] {
    return computeRows(this, rows, race);
  }

  say(type: 'leaderChange' | 'topNChange' | 'append'): void {
    return emitLive(this, type);
  }

  get reduced(): boolean {
    const motion = this.host.liveOptions?.motion;
    if (motion?.forceReduced) return true;
    if (motion?.respectReducedMotion === false) return false;
    return (
      globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ??
      false
    );
  }

  slide(): void {
    return applyRaceSlide(this);
  }

  domainMax(peak: number): number | undefined {
    return computeDomainMax(this, peak);
  }

  buffer(list: WarBarChartRecord[]): void {
    return applyRecords(this, list);
  }

  bufferInfo(): WarBarChartBufferInfo {
    return getBufferInfo(this);
  }

  pause(reason = 'api'): void {
    return handlePauseStream(this, reason);
  }

  resume(reason = 'api'): void {
    return handleResumeStream(this, reason);
  }

  hold(reason: 'hover' | 'focus', on: boolean): void {
    return handleHoldStream(this, reason, on);
  }

  touch(): void {
    this.lastUpdate = Date.now();
    this.watchStale();
  }

  watchStale(): void {
    return syncStaleData(this);
  }

  setStale(stale: boolean): void {
    return setStaleState(this, stale);
  }

  lastUpdateTime(): number {
    return this.lastUpdate;
  }

  snapshot(source: 'rendered' | 'latest' = 'rendered'): WarBarChartSnapshot {
    return createSnapshot(this, source);
  }

  setFrames(frames: WarBarChartRecord[][]): void {
    this.frames = frames;
    this.seek(0);
  }

  get frameCount(): number {
    return this.frames.length;
  }

  seek(index: number): void {
    return handleFrame(this, index);
  }

  play(): void {
    return handleFrames(this);
  }

  stop(): void {
    clearInterval(this.playTimer);
    this.playing = false;
    this.host.requestUpdate();
  }

  connect(): void {
    return openLiveSource(this);
  }

  disconnect(): void {
    this.stopSource?.();
    this.stopSource = undefined;
  }

  /** Connects a source assigned after the first render. */
  sync(): void {
    if (this.options.source !== this.source) {
      this.source = this.options.source;
      this.connect();
    }
  }

  setHidden(hidden: boolean): void {
    return updateHiddenState(this, hidden);
  }

  readonly onVisibility = () => {
    if (this.host.liveRender?.pauseWhenHidden)
      this.setHidden(document.visibilityState === 'hidden');
  };

  attach(): void {
    return syncVisibilityWatch(this);
  }

  detach(): void {
    return syncLiveStream(this);
  }

  overlay() {
    return renderPeriodOverlay(this);
  }

  controls() {
    return renderLiveControls(this);
  }
}
