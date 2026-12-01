/**
 * WarCalendar lifecycle controller (CALE-A01-F19..F21, issue #241).
 *
 * Framework-free companion to the `WarCalendar` shell. It owns mounting,
 * first-paint visibility, the optional loading skeleton and size observation.
 * It uses only the public `WarCalendar` API, so the shell is unchanged.
 *
 * Resolved defaults (`WarCalendarLifecycle.defaults`):
 *
 * | option                 | default                                     | notes                                                  |
 * | ---------------------- | ------------------------------------------- | ------------------------------------------------------ |
 * | visibilityStrategy     | 'measure-then-show'                         | or 'immediate'                                         |
 * | initialWidth           | undefined                                   | size hint used while the container measures 0 wide     |
 * | initialHeight          | undefined                                   | size hint used while the container measures 0 high     |
 * | initialBreakpoint      | undefined                                   | breakpoint hint used while the container measures 0    |
 * | breakpoints            | { compact: 0, medium: 600, wide: 960 }      | provisional min-width map, see "Breakpoints"           |
 * | placeholder            | false                                       | true (default skeleton) or a render function           |
 * | placeholderMinDuration | 0                                           | ms a render must last before the skeleton is shown     |
 * | autoResize             | true                                        | false creates no ResizeObserver and no resize listener |
 * | resizeDebounce         | 0                                           | ms the size must be stable before a layout pass        |
 *
 * First-paint pipeline (`mount()`):
 *
 * 'measure-then-show' (default)
 *  1. the shell is mounted and its root is set to `visibility:hidden`;
 *  2. the container is measured and the breakpoint is applied (`data-breakpoint`);
 *  3. visibility is restored. Steps 1-3 are synchronous, so no frame is ever
 *     painted hidden or with a provisional layout;
 *  4. after the first painted frame `firstpaint` fires exactly once.
 *
 * 'immediate'
 *  1. the root stays visible and the layout is taken from the `initial*` hints only;
 *  2. after the first frame was painted the container is measured and the
 *     layout is reconciled (this is the visible intermediate state);
 *  3. after the following painted frame `firstpaint` fires.
 *
 * Size hints: while the container measures 0 wide (server markup, hidden
 * container) and no non-zero size was ever measured, `initialWidth`,
 * `initialHeight` and `initialBreakpoint` are used instead. As soon as a real
 * size is measured, it replaces the hints; with 'measure-then-show' this
 * reconciliation happens before the first visible frame, so a server/client
 * breakpoint mismatch causes no visible shift.
 *
 * Breakpoints: `breakpoints` maps a name to a minimum container width; the
 * widest entry whose minimum is <= the width wins. The map is provisional
 * until the responsive breakpoint feature (CALE-A01-F09) defines it.
 *
 * Web fonts: layout is measured from the container, not from its text. A later
 * font swap does not trigger a pass; only a container size change does.
 *
 * Skeleton (`mount(ready)`): when `placeholder` is enabled and a `ready`
 * promise is passed, the root content is hidden and an absolutely positioned,
 * `aria-hidden` skeleton covers the root box exactly (top/right/bottom/left 0,
 * overflow hidden, so custom content is clamped). The root gets
 * `aria-busy="true"` and a visually hidden "Loading calendar" status. The
 * skeleton is shown synchronously when `placeholderMinDuration` is 0; if
 * `ready` settles before the first frame it is removed before it was painted.
 * With a duration above 0 the skeleton appears only if `ready` is still
 * pending after that many milliseconds. A rejected `ready` counts as completion.
 * The shimmer is disabled under `prefers-reduced-motion`.
 *
 * Size observation: `autoResize` observes the container with a ResizeObserver
 * (or a window `resize` listener when ResizeObserver is unavailable). Layout
 * never runs inside the observer callback, which avoids "ResizeObserver loop"
 * errors: it runs in the next frame, or after `resizeDebounce` ms of stability.
 * `updateSize()` runs one synchronous pass and returns the new size; before
 * `mount()` it returns the hint size and performs no pass.
 */

import type { RegionContent, WarCalendar } from './war-calendar.js';

export type VisibilityStrategy = 'measure-then-show' | 'immediate';

export interface WarCalendarSize {
  width: number;
  height: number;
  breakpoint: string | undefined;
}

export interface PlaceholderContext extends WarCalendarSize {
  readonly calendar: WarCalendar;
}

/** Returns skeleton content, or `null`/`undefined` for the default skeleton. */
export type PlaceholderRenderer = (
  context: PlaceholderContext,
) => RegionContent | null | undefined;

export interface WarCalendarLifecycleOptions {
  visibilityStrategy?: VisibilityStrategy;
  initialWidth?: number;
  initialHeight?: number;
  initialBreakpoint?: string;
  breakpoints?: Readonly<Record<string, number>>;
  placeholder?: boolean | PlaceholderRenderer;
  placeholderMinDuration?: number;
  autoResize?: boolean;
  resizeDebounce?: number;
}

export interface ResolvedWarCalendarLifecycleOptions {
  readonly visibilityStrategy: VisibilityStrategy;
  readonly initialWidth: number | undefined;
  readonly initialHeight: number | undefined;
  readonly initialBreakpoint: string | undefined;
  readonly breakpoints: Readonly<Record<string, number>>;
  readonly placeholder: boolean | PlaceholderRenderer;
  readonly placeholderMinDuration: number;
  readonly autoResize: boolean;
  readonly resizeDebounce: number;
}

export interface WarCalendarFirstPaintDetail extends WarCalendarSize {
  strategy: VisibilityStrategy;
}

export interface WarCalendarResizeDetail {
  previousWidth: number;
  previousHeight: number;
  previousBreakpoint: string | undefined;
  width: number;
  height: number;
  breakpoint: string | undefined;
}

export interface WarCalendarLifecycleEventMap {
  firstpaint: WarCalendarFirstPaintDetail;
  resize: WarCalendarResizeDetail;
}

interface Cancelable {
  cancel(): void;
}

const VISUALLY_HIDDEN =
  'position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap';

const SKELETON_STYLE =
  '.war-calendar__placeholder-cell{background:currentColor;opacity:.12;border-radius:4px}' +
  '@media (prefers-reduced-motion:no-preference){.war-calendar__placeholder-cell{animation:war-calendar-shimmer 1.2s ease-in-out infinite}}' +
  '@keyframes war-calendar-shimmer{50%{opacity:.25}}';

function nonNegative(name: string, value: number | undefined): number | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    throw new RangeError(`WarCalendarLifecycle: ${name} must be a finite number >= 0.`);
  }
  return value;
}

function resolveOptions(
  input: WarCalendarLifecycleOptions,
): ResolvedWarCalendarLifecycleOptions {
  const base = WarCalendarLifecycle.defaults;
  const strategy = input.visibilityStrategy ?? base.visibilityStrategy;
  if (strategy !== 'measure-then-show' && strategy !== 'immediate') {
    throw new RangeError(
      "WarCalendarLifecycle: visibilityStrategy must be 'measure-then-show' or 'immediate'.",
    );
  }
  const breakpoints: Record<string, number> = {};
  for (const [name, min] of Object.entries(input.breakpoints ?? base.breakpoints)) {
    breakpoints[name] = nonNegative(`breakpoints.${name}`, min) ?? 0;
  }
  const placeholder = input.placeholder ?? base.placeholder;
  return {
    visibilityStrategy: strategy,
    initialWidth: nonNegative('initialWidth', input.initialWidth),
    initialHeight: nonNegative('initialHeight', input.initialHeight),
    initialBreakpoint: input.initialBreakpoint,
    breakpoints: Object.freeze(breakpoints),
    placeholder: typeof placeholder === 'function' ? placeholder : Boolean(placeholder),
    placeholderMinDuration:
      nonNegative('placeholderMinDuration', input.placeholderMinDuration) ??
      base.placeholderMinDuration,
    autoResize: input.autoResize === undefined ? base.autoResize : Boolean(input.autoResize),
    resizeDebounce:
      nonNegative('resizeDebounce', input.resizeDebounce) ?? base.resizeDebounce,
  };
}

function nextFrame(callback: () => void): Cancelable {
  const g = globalThis;
  if (typeof g.requestAnimationFrame === 'function') {
    const id = g.requestAnimationFrame(() => callback());
    return { cancel: () => g.cancelAnimationFrame(id) };
  }
  const id = setTimeout(callback, 0);
  return { cancel: () => clearTimeout(id) };
}

function sameSize(a: WarCalendarSize, b: WarCalendarSize): boolean {
  return a.width === b.width && a.height === b.height && a.breakpoint === b.breakpoint;
}

export class WarCalendarLifecycle {
  static readonly defaults: ResolvedWarCalendarLifecycleOptions = Object.freeze({
    visibilityStrategy: 'measure-then-show',
    initialWidth: undefined,
    initialHeight: undefined,
    initialBreakpoint: undefined,
    breakpoints: Object.freeze({ compact: 0, medium: 600, wide: 960 }),
    placeholder: false,
    placeholderMinDuration: 0,
    autoResize: true,
    resizeDebounce: 0,
  } as const);

  readonly calendar: WarCalendar;
  readonly options: ResolvedWarCalendarLifecycleOptions;

  private root: HTMLElement | undefined;
  private current: WarCalendarSize | undefined;
  private passes = 0;
  private generation = 0;
  private hasMeasured = false;
  private observer: ResizeObserver | undefined;
  private stopListening: (() => void) | undefined;
  private pending: Cancelable | undefined;
  private placeholderTimer: Cancelable | undefined;
  private placeholderElements: HTMLElement[] = [];
  private readonly ordered: [string, number][];
  private readonly tasks = new Set<Cancelable>();
  private readonly listeners: {
    [K in keyof WarCalendarLifecycleEventMap]: Set<
      (detail: WarCalendarLifecycleEventMap[K]) => void
    >;
  } = { firstpaint: new Set(), resize: new Set() };

  constructor(calendar: WarCalendar, options: WarCalendarLifecycleOptions = {}) {
    this.calendar = calendar;
    this.options = resolveOptions(options);
    this.ordered = Object.entries(this.options.breakpoints).sort((a, b) => a[1] - b[1]);
  }

  get mounted(): boolean {
    return this.root !== undefined;
  }

  /** Number of size layout passes performed; useful to verify batching. */
  get layoutPasses(): number {
    return this.passes;
  }

  /** The last applied size, or `undefined` before mount. */
  get size(): WarCalendarSize | undefined {
    return this.current ? { ...this.current } : undefined;
  }

  /**
   * Mounts the calendar. When a placeholder is enabled, `ready` marks the end
   * of the (possibly slow) body render and removes the skeleton.
   */
  mount(ready?: PromiseLike<unknown>): void {
    if (this.root) return;
    this.calendar.mount();
    const root = this.calendar.getRegionElement('body')?.parentElement ?? null;
    if (!root) return;
    this.root = root;
    this.generation += 1;
    this.current = undefined;
    this.hasMeasured = false;

    if (this.options.visibilityStrategy === 'measure-then-show') {
      root.style.visibility = 'hidden';
      try {
        this.commit(this.measure(), false);
      } finally {
        root.style.visibility = '';
      }
      this.afterPaint(() => this.emitFirstPaint());
    } else {
      this.commit(this.hintSize(), false);
      this.afterPaint(() => {
        this.commit(this.measure(), false);
        this.afterPaint(() => this.emitFirstPaint());
      });
    }

    if (ready !== undefined && this.options.placeholder !== false) {
      this.beginPlaceholder(root, ready);
    }
    this.observe();
  }

  /** Stops observation, cancels pending work and removes the calendar DOM. */
  destroy(): void {
    this.generation += 1;
    this.observer?.disconnect();
    this.observer = undefined;
    this.stopListening?.();
    this.stopListening = undefined;
    this.pending?.cancel();
    this.pending = undefined;
    this.placeholderTimer?.cancel();
    this.placeholderTimer = undefined;
    for (const task of [...this.tasks]) task.cancel();
    this.tasks.clear();
    for (const element of this.placeholderElements) element.remove();
    this.placeholderElements = [];
    this.calendar.unmount();
    this.root = undefined;
    this.current = undefined;
    this.hasMeasured = false;
  }

  /**
   * Measures the container with at most one synchronous layout pass and
   * returns the new size. Before mount it returns the hint size.
   */
  updateSize(): WarCalendarSize {
    if (!this.root) return this.hintSize();
    this.pending?.cancel();
    this.pending = undefined;
    const next = this.measure();
    this.commit(next, true);
    return { ...next };
  }

  on<K extends keyof WarCalendarLifecycleEventMap>(
    type: K,
    listener: (detail: WarCalendarLifecycleEventMap[K]) => void,
  ): () => void {
    this.listeners[type].add(listener);
    return () => {
      this.listeners[type].delete(listener);
    };
  }

  private emit<K extends keyof WarCalendarLifecycleEventMap>(
    type: K,
    detail: WarCalendarLifecycleEventMap[K],
  ): void {
    const set = this.listeners[type] as Set<
      (detail: WarCalendarLifecycleEventMap[K]) => void
    >;
    for (const listener of [...set]) {
      try {
        listener(detail);
      } catch (error) {
        console.error(error);
      }
    }
  }

  private breakpointFor(width: number): string | undefined {
    let name = this.ordered[0]?.[0];
    for (const [key, min] of this.ordered) {
      if (min <= width) name = key;
    }
    return name;
  }

  private hintSize(): WarCalendarSize {
    const o = this.options;
    const width = o.initialWidth ?? 0;
    return {
      width,
      height: o.initialHeight ?? 0,
      breakpoint:
        o.initialBreakpoint ??
        (o.initialWidth !== undefined ? this.breakpointFor(width) : undefined),
    };
  }

  private measure(): WarCalendarSize {
    const o = this.options;
    const rect = this.calendar.el.getBoundingClientRect();
    let width = rect.width;
    let height = rect.height;
    if (width > 0) this.hasMeasured = true;
    const useHints = width === 0 && !this.hasMeasured;
    if (useHints) {
      width = o.initialWidth ?? 0;
      if (height === 0) height = o.initialHeight ?? 0;
    }
    const breakpoint =
      useHints && o.initialBreakpoint !== undefined
        ? o.initialBreakpoint
        : this.breakpointFor(width);
    return { width, height, breakpoint };
  }

  private commit(next: WarCalendarSize, emit: boolean): void {
    const root = this.root;
    if (!root) return;
    const previous = this.current;
    this.passes += 1;
    this.current = next;
    if (next.breakpoint === undefined) root.removeAttribute('data-breakpoint');
    else root.setAttribute('data-breakpoint', next.breakpoint);
    if (emit && previous && !sameSize(previous, next)) {
      this.emit('resize', {
        previousWidth: previous.width,
        previousHeight: previous.height,
        previousBreakpoint: previous.breakpoint,
        width: next.width,
        height: next.height,
        breakpoint: next.breakpoint,
      });
    }
  }

  private emitFirstPaint(): void {
    if (!this.root || !this.current) return;
    this.emit('firstpaint', {
      ...this.current,
      strategy: this.options.visibilityStrategy,
    });
  }

  /** Runs `callback` after the next frame was painted. */
  private afterPaint(callback: () => void): void {
    const generation = this.generation;
    let timer: Cancelable | undefined;
    const frame = nextFrame(() => {
      const id = setTimeout(() => {
        this.tasks.delete(handle);
        if (generation === this.generation) callback();
      }, 0);
      timer = { cancel: () => clearTimeout(id) };
    });
    const handle: Cancelable = {
      cancel() {
        frame.cancel();
        timer?.cancel();
      },
    };
    this.tasks.add(handle);
  }

  private observe(): void {
    if (!this.options.autoResize) return;
    const notify = () => this.queue();
    const Observer = globalThis.ResizeObserver as typeof ResizeObserver | undefined;
    if (typeof Observer === 'function') {
      this.observer = new Observer(notify);
      this.observer.observe(this.calendar.el);
      return;
    }
    // Fallback: window resize events (does not see container-only changes).
    const view: EventTarget = this.calendar.el.ownerDocument.defaultView ?? globalThis;
    view.addEventListener('resize', notify);
    this.stopListening = () => view.removeEventListener('resize', notify);
  }

  /** Never lays out synchronously, so observer callbacks cannot loop. */
  private queue(): void {
    if (!this.root) return;
    this.pending?.cancel();
    const run = () => {
      this.pending = undefined;
      this.settle();
    };
    const debounce = this.options.resizeDebounce;
    if (debounce > 0) {
      const id = setTimeout(run, debounce);
      this.pending = { cancel: () => clearTimeout(id) };
    } else {
      this.pending = nextFrame(run);
    }
  }

  private settle(): void {
    if (!this.root) return;
    const next = this.measure();
    if (this.current && sameSize(this.current, next)) return;
    this.commit(next, true);
  }

  private beginPlaceholder(root: HTMLElement, ready: PromiseLike<unknown>): void {
    const generation = this.generation;
    let settled = false;
    root.style.visibility = 'hidden';
    const done = () => {
      if (settled) return;
      settled = true;
      if (generation === this.generation) this.endPlaceholder(root);
    };
    Promise.resolve(ready).then(done, done);
    const delay = this.options.placeholderMinDuration;
    if (delay === 0) {
      this.showPlaceholder(root);
    } else {
      const id = setTimeout(() => {
        this.placeholderTimer = undefined;
        if (!settled && generation === this.generation) this.showPlaceholder(root);
      }, delay);
      this.placeholderTimer = { cancel: () => clearTimeout(id) };
    }
  }

  private showPlaceholder(root: HTMLElement): void {
    const doc = root.ownerDocument;
    root.style.position = 'relative';
    root.setAttribute('aria-busy', 'true');

    const skeleton = doc.createElement('div');
    skeleton.className = 'war-calendar__placeholder';
    skeleton.setAttribute('aria-hidden', 'true');
    skeleton.style.cssText =
      'position:absolute;top:0;right:0;bottom:0;left:0;overflow:hidden;box-sizing:border-box;visibility:visible';

    const renderer = this.options.placeholder;
    let content: RegionContent | null | undefined;
    if (typeof renderer === 'function') {
      try {
        content = renderer({
          ...(this.current ?? this.hintSize()),
          calendar: this.calendar,
        });
      } catch (error) {
        console.error(error);
      }
    }
    if (content === null || content === undefined) {
      const style = doc.createElement('style');
      style.textContent = SKELETON_STYLE;
      const grid = doc.createElement('div');
      grid.style.cssText =
        'display:grid;grid-template-columns:repeat(7,1fr);grid-template-rows:repeat(6,1fr);gap:4px;padding:4px;box-sizing:border-box;block-size:100%';
      for (let i = 0; i < 42; i += 1) {
        const cell = doc.createElement('div');
        cell.className = 'war-calendar__placeholder-cell';
        grid.append(cell);
      }
      skeleton.append(style, grid);
    } else {
      skeleton.append(content);
    }

    const status = doc.createElement('div');
    status.className = 'war-calendar__loading';
    status.setAttribute('role', 'status');
    status.style.cssText = `${VISUALLY_HIDDEN};visibility:visible`;
    status.textContent = 'Loading calendar';

    root.append(skeleton, status);
    this.placeholderElements = [skeleton, status];
  }

  private endPlaceholder(root: HTMLElement): void {
    this.placeholderTimer?.cancel();
    this.placeholderTimer = undefined;
    for (const element of this.placeholderElements) element.remove();
    this.placeholderElements = [];
    root.style.visibility = '';
    root.style.position = '';
    root.setAttribute('aria-busy', 'false');
  }
}