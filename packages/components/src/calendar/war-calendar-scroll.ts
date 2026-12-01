/**
 * WarCalendar scroll controller (CALE-A01-F14 and CALE-A01-F15, issue #241).
 *
 * Framework-free controller that works on any host exposing
 * `getRegionElement('body')` (a `WarCalendar`). It owns the body scroll
 * container API and the scroll preservation policy, so `WarCalendar` itself
 * does not change. Call `attach()` after `calendar.mount()`.
 *
 * Resolved defaults (`WarCalendarScroll.defaults`):
 *
 * | option             | default          | notes                                          |
 * | ------------------ | ---------------- | ---------------------------------------------- |
 * | initialScrollTime  | null             | "HH:MM", minutes or Date; applied on attach()  |
 * | scrollPreservation | 'time'           | 'time' | 'pixel' | 'reset'                   |
 * | slotDuration       | 30               | minutes per slot                               |
 * | slotHeight         | 48               | pixels per slot                                |
 * | slotMinTime        | '00:00'          | first visible time of the time axis            |
 * | slotMaxTime        | '24:00'          | end of the time axis                           |
 * | autoHeight         | false            | true: the page scroller is used instead        |
 * | stickyHeight       | 0                | number or function; height of sticky regions   |
 * | view               | 'week'           | current view type                              |
 * | timeGridViews      | ['day', 'week']  | views that share the time axis                 |
 *
 * Scroll methods: `getScrollElement()`, `scrollTo({ top, left, behavior })`,
 * `scrollToTime(time, { behavior })`, `scrollToDate(date, { behavior })`.
 * Positions clamp to the scrollable range and times clamp to the slot range.
 * Requests made before `attach()` (or without a body) are queued, the latest
 * one wins, and it is applied instantly on `attach()` after `initialScrollTime`.
 * `behavior: 'smooth'` degrades to 'auto' under prefers-reduced-motion.
 * Programmatic scroll never moves focus.
 *
 * In auto-height mode the page scroller (`document.scrollingElement`) is used.
 *
 * Scroll event payload: `{ top, left, visibleTimeRange: { start, end } }` with
 * "HH:MM" strings, emitted at most once per animation frame.
 *
 * Scroll preservation (`update(change, { view, reason })`): the position is
 * captured, `change` runs, and the position is restored synchronously in the
 * same frame. Policy per update:
 *
 * | situation                                          | policy applied       |
 * | -------------------------------------------------- | -------------------- |
 * | reason 'data', scrollPreservation 'reset'          | reset (initial time) |
 * | reason 'data', any other mode                      | pixel (unchanged)    |
 * | view changes to a view outside timeGridViews       | top (scrollTop 0)    |
 * | view changes from outside timeGridViews to a grid  | reset (initial time) |
 * | otherwise                                          | scrollPreservation   |
 *
 * 'time' keeps the time at the top, 'pixel' keeps the offset, 'reset' returns
 * to initialScrollTime (or the top when it is null). If the focused cell
 * (`[data-cell]`) was re-rendered, focus returns to the cell with the same key.
 */

export type TimeInput = string | number | Date;
export type ScrollPreservation = 'time' | 'pixel' | 'reset';
export type ScrollBehaviorOption = 'auto' | 'smooth' | 'instant';
export type UpdateReason = 'navigate' | 'options' | 'data';
export type AppliedPolicy = 'time' | 'pixel' | 'reset' | 'top';

export interface ScrollHost {
  getRegionElement(name: string): HTMLElement | null;
}

export interface WarCalendarScrollOptions {
  initialScrollTime?: TimeInput | null;
  scrollPreservation?: ScrollPreservation;
  slotDuration?: number;
  slotHeight?: number;
  slotMinTime?: TimeInput;
  slotMaxTime?: TimeInput;
  autoHeight?: boolean;
  stickyHeight?: number | (() => number);
  view?: string;
  timeGridViews?: readonly string[];
}

export interface ResolvedWarCalendarScrollOptions {
  readonly initialScrollTime: number | null;
  readonly scrollPreservation: ScrollPreservation;
  readonly slotDuration: number;
  readonly slotHeight: number;
  readonly slotMinTime: number;
  readonly slotMaxTime: number;
  readonly autoHeight: boolean;
  readonly stickyHeight: number | (() => number);
  readonly view: string;
  readonly timeGridViews: readonly string[];
}

export interface WarScrollToOptions {
  top?: number;
  left?: number;
  behavior?: ScrollBehaviorOption;
}

export interface ScrollEventDetail {
  top: number;
  left: number;
  visibleTimeRange: { start: string; end: string };
}

export interface ViewChangeDetail {
  from: string;
  to: string;
  policy: AppliedPolicy;
  top: number;
  left: number;
}

export interface WarCalendarScrollEventMap {
  scroll: ScrollEventDetail;
  viewchange: ViewChangeDetail;
}

type Request =
  | {
      kind: 'pixel';
      top: number | undefined;
      left: number | undefined;
      behavior: ScrollBehaviorOption | undefined;
    }
  | {
      kind: 'time';
      minutes: number;
      behavior: ScrollBehaviorOption | undefined;
    }
  | {
      kind: 'date';
      date: string;
      behavior: ScrollBehaviorOption | undefined;
    };

interface Snapshot {
  readonly top: number;
  readonly left: number;
  readonly minutes: number;
  readonly focus: { element: Element; key: string } | undefined;
}

type Mutable<T> = { -readonly [K in keyof T]: T[K] };

const DEFAULTS: ResolvedWarCalendarScrollOptions = {
  initialScrollTime: null,
  scrollPreservation: 'time',
  slotDuration: 30,
  slotHeight: 48,
  slotMinTime: 0,
  slotMaxTime: 1440,
  autoHeight: false,
  stickyHeight: 0,
  view: 'week',
  timeGridViews: ['day', 'week'],
};

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(Math.max(value, min), max);
}

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

function parseTime(input: unknown): number {
  let minutes: number | undefined;
  if (typeof input === 'string') {
    const match = /^(\d{1,2}):(\d{2})$/.exec(input.trim());
    if (match) {
      const hours = Number(match[1]);
      const mins = Number(match[2]);
      if (mins < 60 && (hours < 24 || (hours === 24 && mins === 0))) {
        minutes = hours * 60 + mins;
      }
    }
  } else if (typeof input === 'number' && Number.isFinite(input)) {
    minutes = input;
  } else if (input instanceof Date && !Number.isNaN(input.getTime())) {
    minutes = input.getHours() * 60 + input.getMinutes();
  }
  if (minutes === undefined) {
    throw new RangeError(
      `WarCalendarScroll: invalid time "${String(input)}"; use "HH:MM", minutes or a Date.`,
    );
  }
  return minutes;
}

function formatTime(minutes: number): string {
  const rounded = Math.round(minutes);
  return `${pad(Math.floor(rounded / 60))}:${pad(rounded % 60)}`;
}

function isoDate(date: Date | string): string {
  if (typeof date === 'string') return date;
  return `${String(date.getFullYear()).padStart(4, '0')}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function resolveScrollOptions(
  base: ResolvedWarCalendarScrollOptions,
  input: WarCalendarScrollOptions,
): ResolvedWarCalendarScrollOptions {
  const next: Mutable<ResolvedWarCalendarScrollOptions> = { ...base };
  if (input.initialScrollTime !== undefined) {
    next.initialScrollTime =
      input.initialScrollTime === null ? null : parseTime(input.initialScrollTime);
  }
  if (input.scrollPreservation !== undefined) {
    if (!['time', 'pixel', 'reset'].includes(input.scrollPreservation)) {
      throw new RangeError(
        "WarCalendarScroll: scrollPreservation must be 'time', 'pixel' or 'reset'.",
      );
    }
    next.scrollPreservation = input.scrollPreservation;
  }
  if (input.slotDuration !== undefined) {
    if (!(input.slotDuration > 0) || !Number.isFinite(input.slotDuration)) {
      throw new RangeError('WarCalendarScroll: slotDuration must be a positive number.');
    }
    next.slotDuration = input.slotDuration;
  }
  if (input.slotHeight !== undefined) {
    if (!(input.slotHeight > 0) || !Number.isFinite(input.slotHeight)) {
      throw new RangeError('WarCalendarScroll: slotHeight must be a positive number.');
    }
    next.slotHeight = input.slotHeight;
  }
  if (input.slotMinTime !== undefined) next.slotMinTime = parseTime(input.slotMinTime);
  if (input.slotMaxTime !== undefined) next.slotMaxTime = parseTime(input.slotMaxTime);
  if (next.slotMinTime >= next.slotMaxTime) {
    throw new RangeError('WarCalendarScroll: slotMinTime must be before slotMaxTime.');
  }
  if (input.autoHeight !== undefined) next.autoHeight = Boolean(input.autoHeight);
  if (input.stickyHeight !== undefined) {
    if (
      typeof input.stickyHeight === 'number' &&
      !(Number.isFinite(input.stickyHeight) && input.stickyHeight >= 0)
    ) {
      throw new RangeError('WarCalendarScroll: stickyHeight must be a non-negative number.');
    }
    next.stickyHeight = input.stickyHeight;
  }
  if (input.view !== undefined) next.view = String(input.view);
  if (input.timeGridViews !== undefined) next.timeGridViews = [...input.timeGridViews];
  return next;
}

export class WarCalendarScroll {
  static readonly defaults: ResolvedWarCalendarScrollOptions = Object.freeze({
    ...DEFAULTS,
  });

  private resolved: ResolvedWarCalendarScrollOptions;
  private readonly host: ScrollHost;
  private pending: Request | undefined;
  private attached = false;
  private bound: HTMLElement | undefined;
  private boundTarget: EventTarget | undefined;
  private frame: { cancel(): void } | undefined;
  private readonly listeners: {
    [K in keyof WarCalendarScrollEventMap]: Set<
      (detail: WarCalendarScrollEventMap[K]) => void
    >;
  } = { scroll: new Set(), viewchange: new Set() };
  private readonly onNativeScroll = (): void => this.schedule();

  constructor(host: ScrollHost, options: WarCalendarScrollOptions = {}) {
    this.host = host;
    this.resolved = resolveScrollOptions(WarCalendarScroll.defaults, options);
  }

  /** The currently resolved options. */
  get options(): ResolvedWarCalendarScrollOptions {
    return Object.freeze({ ...this.resolved });
  }

  setOptions(options: WarCalendarScrollOptions): void {
    const next = resolveScrollOptions(this.resolved, options);
    const rebind = this.attached && next.autoHeight !== this.resolved.autoHeight;
    if (rebind) this.unbind();
    this.resolved = next;
    if (rebind) {
      const el = this.getScrollElement();
      if (el) this.bind(el);
    }
  }

  /** The body scroll container, or the page scroller in auto-height mode. */
  getScrollElement(): HTMLElement | null {
    const body = this.host.getRegionElement('body');
    if (!body) return null;
    if (this.resolved.autoHeight) {
      const doc = body.ownerDocument;
      return (doc.scrollingElement ?? doc.documentElement) as HTMLElement;
    }
    return body;
  }

  /**
   * Starts listening to scroll events and applies `initialScrollTime`, then
   * any queued request, synchronously (so before first paint). Returns false
   * while the calendar has no body yet.
   */
  attach(): boolean {
    if (this.attached) return true;
    const el = this.getScrollElement();
    if (!el) return false;
    this.attached = true;
    this.bind(el);
    const initial = this.resolved.initialScrollTime;
    if (initial !== null) {
      this.perform(
        el,
        { kind: 'time', minutes: initial, behavior: 'instant' },
        'instant',
      );
    }
    const pending = this.pending;
    this.pending = undefined;
    if (pending) this.perform(el, pending, 'instant');
    return true;
  }

  detach(): void {
    this.frame?.cancel();
    this.frame = undefined;
    this.unbind();
    this.attached = false;
  }

  /** Returns true when applied, false when queued or the date was not found. */
  scrollTo(options: WarScrollToOptions = {}): boolean {
    return this.request({
      kind: 'pixel',
      top: options.top,
      left: options.left,
      behavior: options.behavior,
    });
  }

  scrollToTime(
    time: TimeInput,
    options: { behavior?: ScrollBehaviorOption } = {},
  ): boolean {
    return this.request({
      kind: 'time',
      minutes: parseTime(time),
      behavior: options.behavior,
    });
  }

  scrollToDate(
    date: Date | string,
    options: { behavior?: ScrollBehaviorOption } = {},
  ): boolean {
    return this.request({
      kind: 'date',
      date: isoDate(date),
      behavior: options.behavior,
    });
  }

  /**
   * Runs `change` (a navigation, option change or data refresh that
   * re-renders the body) and restores the scroll position according to the
   * preservation policy in the same frame.
   */
  update(
    change?: () => void,
    next: { view?: string; reason?: UpdateReason } = {},
  ): void {
    const el = this.attached ? this.getScrollElement() : null;
    const snapshot = el ? this.capture(el) : undefined;
    const from = this.resolved.view;
    const to = next.view ?? from;
    this.resolved = { ...this.resolved, view: to };
    let failed = false;
    let failure: unknown;
    try {
      change?.();
    } catch (error) {
      failed = true;
      failure = error;
    }
    const policy = this.policyFor(from, to, next.reason ?? 'navigate');
    if (snapshot) this.restore(snapshot, policy);
    if (from !== to) {
      const current = this.attached ? this.getScrollElement() : null;
      this.emit('viewchange', {
        from,
        to,
        policy,
        top: current?.scrollTop ?? 0,
        left: current?.scrollLeft ?? 0,
      });
    }
    if (failed) throw failure;
  }

  on<K extends keyof WarCalendarScrollEventMap>(
    type: K,
    listener: (detail: WarCalendarScrollEventMap[K]) => void,
  ): () => void {
    this.listeners[type].add(listener);
    return () => {
      this.listeners[type].delete(listener);
    };
  }

  private emit<K extends keyof WarCalendarScrollEventMap>(
    type: K,
    detail: WarCalendarScrollEventMap[K],
  ): void {
    const set = this.listeners[type] as Set<
      (detail: WarCalendarScrollEventMap[K]) => void
    >;
    for (const listener of [...set]) {
      try {
        listener(detail);
      } catch (error) {
        console.error(error);
      }
    }
  }

  private request(request: Request): boolean {
    const el = this.attached ? this.getScrollElement() : null;
    if (!el) {
      this.pending = request;
      return false;
    }
    return this.perform(el, request);
  }

  private perform(
    el: HTMLElement,
    request: Request,
    force?: ScrollBehaviorOption,
  ): boolean {
    const behavior = force ?? request.behavior ?? 'auto';
    switch (request.kind) {
      case 'pixel':
        this.apply(
          el,
          request.top ?? el.scrollTop,
          request.left ?? el.scrollLeft,
          behavior,
        );
        return true;
      case 'time':
        this.apply(
          el,
          this.origin(el) + this.pixelOf(request.minutes) - this.sticky(),
          el.scrollLeft,
          behavior,
        );
        return true;
      default: {
        const root = this.host.getRegionElement('body') ?? el;
        const target = [...root.querySelectorAll<HTMLElement>('[data-date]')].find(
          (node) => node.dataset.date === request.date,
        );
        if (!target) return false;
        const rect = target.getBoundingClientRect();
        const box = this.resolved.autoHeight ? undefined : el.getBoundingClientRect();
        const top = rect.top - (box ? box.top + el.clientTop : 0) + el.scrollTop;
        const left = rect.left - (box ? box.left + el.clientLeft : 0) + el.scrollLeft;
        this.apply(el, top - this.sticky(), left, behavior);
        return true;
      }
    }
  }

  private apply(
    el: HTMLElement,
    top: number,
    left: number,
    behavior: ScrollBehaviorOption,
  ): void {
    const t = clamp(top, 0, Math.max(0, el.scrollHeight - el.clientHeight));
    const l = clamp(left, 0, Math.max(0, el.scrollWidth - el.clientWidth));
    const resolved = this.resolveBehavior(behavior);
    if (resolved !== 'auto' && typeof el.scrollTo === 'function') {
      el.scrollTo({ top: t, left: l, behavior: resolved as ScrollBehavior });
    } else {
      el.scrollTop = t;
      el.scrollLeft = l;
    }
  }

  private resolveBehavior(behavior: ScrollBehaviorOption): ScrollBehaviorOption {
    if (
      behavior === 'smooth' &&
      typeof globalThis.matchMedia === 'function' &&
      globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return 'auto';
    }
    return behavior;
  }

  /** Document offset of the body top in auto-height mode, otherwise 0. */
  private origin(el: HTMLElement): number {
    if (!this.resolved.autoHeight) return 0;
    const body = this.host.getRegionElement('body');
    return body ? body.getBoundingClientRect().top + el.scrollTop : 0;
  }

  private sticky(): number {
    const value =
      typeof this.resolved.stickyHeight === 'function'
        ? this.resolved.stickyHeight()
        : this.resolved.stickyHeight;
    return Number.isFinite(value) && value > 0 ? value : 0;
  }

  private pixelOf(minutes: number): number {
    const o = this.resolved;
    const clamped = clamp(minutes, o.slotMinTime, o.slotMaxTime);
    return ((clamped - o.slotMinTime) / o.slotDuration) * o.slotHeight;
  }

  private minutesAt(pixels: number): number {
    const o = this.resolved;
    return clamp(
      o.slotMinTime + (pixels / o.slotHeight) * o.slotDuration,
      o.slotMinTime,
      o.slotMaxTime,
    );
  }

  private bind(el: HTMLElement): void {
    const target: EventTarget = this.resolved.autoHeight ? el.ownerDocument : el;
    target.addEventListener('scroll', this.onNativeScroll, { passive: true });
    this.bound = el;
    this.boundTarget = target;
  }

  private unbind(): void {
    this.boundTarget?.removeEventListener('scroll', this.onNativeScroll);
    this.bound = undefined;
    this.boundTarget = undefined;
  }

  private schedule(): void {
    if (this.frame) return;
    const g = globalThis;
    const run = (): void => {
      this.frame = undefined;
      this.emitScroll();
    };
    if (typeof g.requestAnimationFrame === 'function') {
      const id = g.requestAnimationFrame(run);
      this.frame = { cancel: () => g.cancelAnimationFrame(id) };
    } else {
      const id = setTimeout(run, 0);
      this.frame = { cancel: () => clearTimeout(id) };
    }
  }

  private emitScroll(): void {
    const el = this.attached ? this.getScrollElement() : null;
    if (!el) return;
    const top = el.scrollTop;
    const origin = this.origin(el);
    this.emit('scroll', {
      top,
      left: el.scrollLeft,
      visibleTimeRange: {
        start: formatTime(this.minutesAt(top + this.sticky() - origin)),
        end: formatTime(this.minutesAt(top + el.clientHeight - origin)),
      },
    });
  }

  private capture(el: HTMLElement): Snapshot {
    const active = el.ownerDocument.activeElement;
    const cell = active && el.contains(active) ? active.closest('[data-cell]') : null;
    const key = cell?.getAttribute('data-cell');
    return {
      top: el.scrollTop,
      left: el.scrollLeft,
      minutes: this.minutesAt(el.scrollTop + this.sticky() - this.origin(el)),
      focus: cell && key ? { element: cell, key } : undefined,
    };
  }

  private policyFor(from: string, to: string, reason: UpdateReason): AppliedPolicy {
    const o = this.resolved;
    if (reason === 'data') return o.scrollPreservation === 'reset' ? 'reset' : 'pixel';
    if (from !== to) {
      const grid = (view: string): boolean => o.timeGridViews.includes(view);
      if (!grid(to)) return 'top';
      if (!grid(from)) return 'reset';
    }
    return o.scrollPreservation;
  }

  private restore(snapshot: Snapshot, policy: AppliedPolicy): void {
    const el = this.getScrollElement();
    if (!el) return;
    if (el !== this.bound) {
      this.unbind();
      this.bind(el);
    }
    const initial = this.resolved.initialScrollTime;
    let top: number;
    let left = snapshot.left;
    switch (policy) {
      case 'pixel':
        top = snapshot.top;
        break;
      case 'time':
        top = this.origin(el) + this.pixelOf(snapshot.minutes) - this.sticky();
        break;
      case 'top':
        top = 0;
        left = 0;
        break;
      default:
        top =
          initial === null
            ? 0
            : this.origin(el) + this.pixelOf(initial) - this.sticky();
        left = 0;
    }
    this.apply(el, top, left, 'instant');
    const focus = snapshot.focus;
    if (focus && !focus.element.isConnected) {
      const cell = [...el.querySelectorAll<HTMLElement>('[data-cell]')].find(
        (node) => node.getAttribute('data-cell') === focus.key,
      );
      cell?.focus({ preventScroll: true });
    }
  }
}