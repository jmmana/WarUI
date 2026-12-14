/** Live data: ingest, scheduling, pause, race, playback and sources. */
import { html, nothing, svg } from 'lit';
import type { Geometry } from './bar-chart-annotations.js';
import {
  between,
  ingest,
  liveMax,
  standings,
  trim,
} from './bar-chart-stream-rules.js';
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
  private latest: WarBarChartRecord[] | undefined;
  private shown: unknown;
  private queue: WarBarChartRecord[][] = [];
  private dropped = 0;
  private updates = 0;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private waitStart = 0;
  private lastCommit = 0;
  private throttle = 0;
  private staleTimer: ReturnType<typeof setTimeout> | undefined;
  private resumeTimer: ReturnType<typeof setTimeout> | undefined;
  private playTimer: ReturnType<typeof setInterval> | undefined;
  private tween = 0;
  private frames: WarBarChartRecord[][] = [];
  private lastUpdate = 0;
  private autoReason = '';
  private hidden = false;
  private order: string[] = [];
  private places = new Map<string, number>();
  private moving: Animation[] = [];
  private maximum: number | undefined;
  private shrinkSince = 0;
  private announcedAt = 0;
  private source: unknown;
  private stopSource: (() => void) | undefined;
  private observer: IntersectionObserver | undefined;

  constructor(private readonly host: StreamHost) {}

  private get options(): WarBarChartStreaming {
    return this.host.streaming ?? {};
  }
  private get key(): string {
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

  private take(list: WarBarChartRecord[]): void {
    const added = ingest(
      this.rows(),
      list,
      this.options,
      this.key,
      this.host.numericFields,
    );
    for (const record of added.late)
      this.host.emit('late-record-dropped', { record });
    const { kept, removed } = trim(added.rows, this.options);
    this.latest = kept;
    this.updates += 1;
    this.host.emit('data-change', { reason: 'append', count: kept.length });
    this.host.emit('data-appended', {
      records: list.filter((r) => !added.late.includes(r)),
    });
    if (removed.length) {
      this.host.emit('data-shifted', { removed });
      const field = this.options.window?.timeField;
      if (field)
        this.host.emit('window-changed', {
          start: kept[0]?.[field],
          end: kept.at(-1)?.[field],
        });
    }
    this.say('append');
  }

  shift(count = 1): WarBarChartRecord[] {
    const rows = this.rows();
    const removed = rows.slice(0, count);
    this.latest = rows.slice(count);
    this.host.emit('data-shifted', { removed });
    this.schedule();
    return removed;
  }

  /** Sets or increments values of existing bars, found by key. */
  update(
    changes: WarBarChartRecord[],
    mode: 'set' | 'increment' = 'set',
  ): number {
    this.touch();
    let count = 0;
    this.latest = this.rows().map((row) => {
      const change = changes.find((c) => c[this.key] === row[this.key]);
      if (!change) return row;
      count += 1;
      const next = { ...row };
      for (const [name, value] of Object.entries(change))
        if (name !== this.key)
          next[name] =
            mode === 'increment'
              ? Number(next[name] ?? 0) + Number(value)
              : value;
      return next;
    });
    this.updates += 1;
    this.host.emit('values-updated', { count, mode });
    if (!this.paused) this.schedule();
    return count;
  }

  private schedule(): void {
    const render = this.host.liveRender ?? {};
    const mode = render.mode ?? (render.throttleMs ? 'throttle' : 'sync');
    if (this.hidden) return;
    if (mode === 'sync') this.flush();
    else if (mode === 'frame')
      this.timer ??= setTimeout(() => this.flush(), 16);
    else if (mode === 'throttle') {
      const wait = Math.max(render.throttleMs ?? 100, this.throttle);
      const since = Date.now() - this.lastCommit;
      if (since >= wait) this.flush();
      else if (render.trailing !== false)
        this.timer ??= setTimeout(() => this.flush(), wait - since);
    } else {
      this.waitStart ||= Date.now();
      clearTimeout(this.timer);
      if (Date.now() - this.waitStart >= (render.maxWaitMs ?? Infinity))
        this.flush();
      else
        this.timer = setTimeout(() => this.flush(), render.debounceMs ?? 200);
    }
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

  private show(rows: WarBarChartRecord[]): void {
    if (this.host.race?.periodField)
      this.period = (this.latest ?? rows)[0]?.[this.host.race.periodField];
    this.host.data = rows;
    // `latest` keeps rows that the race cut off.
    this.shown = rows;
  }

  private interpolate(
    from: WarBarChartRecord[],
    to: WarBarChartRecord[],
    race: WarBarChartRace,
  ): void {
    cancelAnimationFrame(this.tween);
    const duration = race.frameDurationMs ?? 500;
    const start = performance.now();
    const step = () => {
      const share = Math.min(1, (performance.now() - start) / duration);
      this.show(between(from, to, share, this.key, this.host.numericFields));
      if (share < 1) this.tween = requestAnimationFrame(step);
    };
    step();
  }

  private measure(renderMs: number, coalesced: number): void {
    const render = this.host.liveRender ?? {};
    this.host.emit('render-committed', { coalesced });
    const adaptive = render.adaptive;
    if (adaptive?.enabled) {
      const target = adaptive.targetFrameMs ?? 16;
      const base = render.throttleMs ?? 100;
      this.throttle =
        renderMs > target
          ? Math.min(
              adaptive.maxThrottleMs ?? 1000,
              Math.max(base, this.throttle) * 2,
            )
          : Math.max(base, this.throttle / 2);
    }
    if (render.stats)
      this.host.emit('render-stats', {
        renderMs,
        coalesced,
        throttleMs: this.throttle || render.throttleMs || 0,
        droppedFrames: Math.floor(renderMs / 16.7),
      });
  }

  private rank(
    rows: WarBarChartRecord[],
    race: WarBarChartRace,
  ): WarBarChartRecord[] {
    const next = standings(rows, race, this.key, this.host.numericFields);
    const names = next.map((r) => String(r[this.key]));
    const before = this.order;
    this.order = names;
    if (!before.length || before.join() === names.join()) return next;
    this.host.emit('rank-changed', { order: names, previous: before });
    const entered = names.filter((n) => !before.includes(n));
    const exited = before.filter((n) => !names.includes(n));
    if (entered.length) this.host.emit('entered', { keys: entered });
    if (exited.length) this.host.emit('exited', { keys: exited });
    if (before[0] !== names[0]) this.say('leaderChange');
    else if (entered.length) this.say('topNChange');
    return next;
  }

  private say(type: 'leaderChange' | 'topNChange' | 'append'): void {
    const options = this.host.liveOptions?.announce;
    if (!options?.enabled || type !== (options.on ?? 'leaderChange')) return;
    const now = Date.now();
    if (now - this.announcedAt < (options.minIntervalMs ?? 3000)) return;
    this.announcedAt = now;
    const leader = this.order[0] ?? '';
    this.host.announce(
      options.formatter?.({ type, leader }) ??
        (type === 'append' ? 'New data received' : `${leader} now leads`),
    );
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

  /** Slides each bar from where it was to where it now is. */
  slide(): void {
    const race = this.host.race;
    if (!race || !this.host.geometry) return;
    const { shapes, categories, horizontal, plot } = this.host.geometry;
    const root = this.host.element.shadowRoot;
    const fade =
      this.reduced &&
      this.host.liveOptions?.motion?.reducedMotionStrategy === 'fade';
    const places = new Map<string, number>();
    const edge = horizontal ? plot.y + plot.height : plot.x + plot.width;
    const finished: Promise<unknown>[] = [];
    if (race.interruptBehavior !== 'complete')
      this.moving.forEach((a) => a.cancel());
    else this.moving.forEach((a) => a.finish());
    this.moving = [];
    for (const shape of shapes) {
      const id = `${categories[shape.category]}|${shape.series}`;
      const at = horizontal ? shape.y : shape.x;
      places.set(id, at);
      const old = this.places.get(id) ?? (this.places.size ? edge : at);
      if (old === at || (this.reduced && !fade)) continue;
      const node = root?.querySelector<SVGElement>(`[data-id="${shape.id}"]`);
      const shift = old - at;
      const animation = node?.animate?.(
        fade
          ? [{ opacity: 0 }, { opacity: 1 }]
          : [
              {
                transform: horizontal
                  ? `translateY(${shift}px)`
                  : `translateX(${shift}px)`,
              },
              { transform: 'none' },
            ],
        {
          duration: race.transitionMs ?? 400,
          easing: race.easing ?? 'ease-in-out',
        },
      );
      if (animation) {
        this.moving.push(animation);
        finished.push(animation.finished.catch(() => undefined));
      }
    }
    this.places = places;
    if (!finished.length) return;
    this.host.emit('transition-start', { count: finished.length });
    void Promise.all(finished).then(() =>
      this.host.emit('transition-end', { count: finished.length }),
    );
  }

  /** Value axis maximum under a domain mode, or undefined to fit. */
  domainMax(peak: number): number | undefined {
    const domain = this.host.liveOptions?.domain;
    if (!domain?.mode) return undefined;
    let next = liveMax(domain.mode, this.maximum, peak, domain.headroom ?? 0.1);
    if (this.maximum !== undefined && next < this.maximum) {
      this.shrinkSince ||= Date.now();
      if (Date.now() - this.shrinkSince < (domain.shrinkDelayMs ?? 0))
        next = this.maximum;
    } else this.shrinkSince = 0;
    this.maximum = next;
    return next;
  }

  private buffer(list: WarBarChartRecord[]): void {
    const { policy = 'queue', maxSize = 1000 } = this.options.pauseBuffer ?? {};
    if (policy === 'drop') this.dropped += list.length;
    else if (policy === 'latest') {
      this.dropped += this.queue.flat().length;
      this.queue = [list];
    } else {
      this.queue.push(list);
      let size = this.queue.flat().length;
      while (size > maxSize) {
        const lost = this.queue.shift()!.length;
        size -= lost;
        this.dropped += lost;
        this.host.emit('buffer-overflow', { dropped: this.dropped, maxSize });
      }
    }
  }

  bufferInfo(): WarBarChartBufferInfo {
    return {
      size: this.queue.flat().length,
      maxSize: this.options.pauseBuffer?.maxSize ?? 1000,
      dropped: this.dropped,
      paused: this.paused,
    };
  }

  pause(reason = 'api'): void {
    if (this.paused) return;
    this.paused = true;
    this.autoReason = reason === 'api' ? '' : reason;
    clearTimeout(this.timer);
    this.timer = undefined;
    this.host.emit('paused', { reason });
    this.host.requestUpdate();
  }

  resume(reason = 'api'): void {
    clearTimeout(this.resumeTimer);
    if (!this.paused) return;
    this.paused = false;
    this.autoReason = '';
    const queued = this.queue.flat();
    this.queue = [];
    if (queued.length) this.take(queued);
    this.flush();
    this.host.emit('resumed', { reason });
    this.host.requestUpdate();
  }

  /** Holds the chart while the user points at or focuses it. */
  hold(reason: 'hover' | 'focus', on: boolean): void {
    const wanted =
      reason === 'hover'
        ? this.options.pauseOnHover
        : this.options.pauseOnFocus;
    if (!wanted) return;
    if (on) {
      clearTimeout(this.resumeTimer);
      this.pause(reason);
    } else if (this.autoReason) {
      const delay = this.options.autoResumeDelayMs ?? 0;
      if (!delay) this.resume(reason);
      else this.resumeTimer = setTimeout(() => this.resume(reason), delay);
    }
  }

  private touch(): void {
    this.lastUpdate = Date.now();
    this.watchStale();
  }

  private watchStale(): void {
    const after = this.options.staleAfterMs;
    clearTimeout(this.staleTimer);
    if (this.stale) this.setStale(false);
    if (after) this.staleTimer = setTimeout(() => this.setStale(true), after);
  }

  private setStale(stale: boolean): void {
    this.stale = stale;
    this.host.element.toggleAttribute(
      'data-stale',
      stale && this.options.staleStyle !== 'badge',
    );
    this.host.emit('stale-state-changed', { stale });
    this.host.requestUpdate();
  }

  lastUpdateTime(): number {
    return this.lastUpdate;
  }

  snapshot(source: 'rendered' | 'latest' = 'rendered'): WarBarChartSnapshot {
    const rows = structuredClone(
      source === 'latest'
        ? this.rows()
        : (this.host.data as WarBarChartRecord[]),
    );
    const field = this.options.window?.timeField;
    const snapshot = Object.freeze({
      data: Object.freeze(rows),
      order: Object.freeze(rows.map((r) => String(r[this.key]))),
      start: field ? rows[0]?.[field] : undefined,
      end: field ? rows.at(-1)?.[field] : undefined,
      takenAt: Date.now(),
    });
    this.host.emit('snapshot-taken', snapshot);
    return snapshot;
  }

  setFrames(frames: WarBarChartRecord[][]): void {
    this.frames = frames;
    this.seek(0);
  }

  get frameCount(): number {
    return this.frames.length;
  }

  seek(index: number): void {
    if (!this.frames.length) return;
    this.frame = Math.max(0, Math.min(this.frames.length - 1, index));
    this.latest = this.frames[this.frame]!;
    this.shown = this.host.data;
    this.flush();
    this.host.emit('frame-changed', {
      frame: this.frame,
      total: this.frames.length,
    });
  }

  play(): void {
    if (this.playing || !this.frames.length) return;
    this.playing = true;
    if (this.frame === this.frames.length - 1) this.seek(0);
    const every =
      (this.host.race?.frameDurationMs ?? 800) /
      (this.host.playback?.speed || 1);
    this.playTimer = setInterval(() => {
      if (this.frame < this.frames.length - 1) this.seek(this.frame + 1);
      else if (this.host.playback?.loop) this.seek(0);
      else this.stop();
    }, every);
    this.host.requestUpdate();
  }

  stop(): void {
    clearInterval(this.playTimer);
    this.playing = false;
    this.host.requestUpdate();
  }

  connect(): void {
    const source = this.options.source;
    this.disconnect();
    if (!source) return;
    this.source = source;
    let live = true;
    const push = (value: unknown) => {
      if (!live) return;
      try {
        const mapped =
          this.options.sourceMapper?.(value) ?? (value as WarBarChartRecord);
        this.append(mapped);
      } catch (error) {
        this.host.emit('source-error', { error: String(error) });
      }
    };
    if (typeof source === 'function') {
      const stop = source(push);
      this.stopSource = () => {
        live = false;
        stop?.();
      };
      return;
    }
    const iterator = source[Symbol.asyncIterator]();
    this.stopSource = () => {
      live = false;
      void iterator.return?.();
    };
    void (async () => {
      try {
        while (live) {
          const step: IteratorResult<unknown> = await iterator.next();
          if (step.done) break;
          push(step.value);
        }
        if (live) this.host.emit('source-ended', {});
      } catch (error) {
        this.host.emit('source-error', { error: String(error) });
      }
    })();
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
    if (hidden === this.hidden) return;
    this.hidden = hidden;
    this.host.emit('visibility-changed', { visible: !hidden });
    if (!hidden && this.updates && !this.paused) this.flush();
  }

  private readonly onVisibility = () => {
    if (this.host.liveRender?.pauseWhenHidden)
      this.setHidden(document.visibilityState === 'hidden');
  };

  attach(): void {
    document.addEventListener('visibilitychange', this.onVisibility);
    if (typeof IntersectionObserver === 'undefined') return;
    this.observer = new IntersectionObserver(([entry]) => {
      if (this.host.liveRender?.offscreenBehavior === 'pause')
        this.setHidden(!entry?.isIntersecting);
    });
    this.observer.observe(this.host.element);
  }

  detach(): void {
    document.removeEventListener('visibilitychange', this.onVisibility);
    this.observer?.disconnect();
    this.disconnect();
    this.source = undefined;
    this.stop();
    for (const timer of [this.timer, this.staleTimer, this.resumeTimer])
      clearTimeout(timer);
    this.timer = undefined;
    cancelAnimationFrame(this.tween);
  }

  /** Period caption drawn inside the plot. */
  overlay() {
    const label = this.host.race?.periodLabel;
    if (!label || this.period === undefined) return nothing;
    const { plot } = this.host.geometry;
    const place = label.position ?? 'bottom-right';
    return svg`<text class="period" aria-hidden="true"
      x=${place.endsWith('left') ? plot.x + 8 : plot.x + plot.width - 8}
      y=${place.startsWith('top') ? plot.y + 28 : plot.y + plot.height - 10}
      text-anchor=${place.endsWith('left') ? 'start' : 'end'}>${
        label.formatter?.(this.period) ?? `${this.period as string}`
      }</text>`;
  }

  /** Pause button, stale badge and frame scrubber. */
  controls() {
    const scrubber = this.host.playback?.scrubber && this.frames.length;
    return html`${
      this.options.pauseButton
        ? html`<button
            type="button"
            class="pause-toggle"
            aria-pressed=${String(this.paused)}
            @click=${() => (this.paused ? this.resume() : this.pause())}
          >
            ${this.paused ? 'Resume' : 'Pause'}
          </button>`
        : nothing
    }
    ${
      this.stale
        ? html`<span class="stale-badge" role="status">Data is stale</span>`
        : nothing
    }
    ${
      scrubber
        ? html`<div class="playback">
            <button
              type="button"
              class="play-toggle"
              @click=${() => (this.playing ? this.stop() : this.play())}
            >
              ${this.playing ? 'Stop' : 'Play'}
            </button>
            <input
              type="range"
              aria-label="Frame"
              min="0"
              max=${this.frames.length - 1}
              .value=${String(this.frame)}
              @input=${(e: Event) =>
                this.seek(Number((e.target as HTMLInputElement).value))}
            />
          </div>`
        : nothing
    }`;
  }
}
