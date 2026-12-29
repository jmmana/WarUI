/**
 * WarCalendar core shell (CALE-A01, issue #241).
 *
 * Framework-free DOM class: it needs only a host element and has no Lit
 * dependency, so the same shell can later be wrapped by the Lit element.
 * The element stays thin: option validation lives in `options.ts`, sizing in
 * `sizing.ts`, breakpoints in `breakpoints.ts`, time-axis geometry in
 * `time-grid.ts`, sticky offsets in `sticky.ts` and the view DOM in `views.ts`.
 * Date maths comes from the shared `@warlockcode/warui-core` datetime module.
 *
 * Option precedence: defaults, then constructor/`setOptions` options, then the
 * active breakpoint's `responsive` overrides, then options set with
 * `setOptions(options, { pinned: true })`. The full option list with defaults
 * is `WarCalendar.defaults`.
 *
 * Mounting into a host that already has children keeps them: the calendar
 * root is appended and `unmount()` removes only the calendar root.
 */
import {
  DEFAULT_OPTIONS,
  diffOptions,
  mergeOptions,
  sanitizeOptions,
  sanitizeResponsive,
  type RegionContent,
  type RegionName,
  type RegionRenderContext,
  type RegionRenderer,
  type ResolvedWarCalendarOptions,
  type WarCalendarOptions,
} from './options.js';
import type { WarCalendarEventMap } from './event-map.js';
import { annotateGrid } from './a11y.js';
import { CalendarRuleConnection } from './rule-connection.js';
import { extraInputs } from './extra-options.js';
import { Editor, type EditorTarget } from './editor.js';
import { Interactions } from './interactions.js';
import type { SelectionRange } from './extra-options.js';
import { normalizeBreakpoints, pickBreakpoint, type Breakpoint } from './breakpoints.js';
import { parseLength } from './length.js';
import {
  addMonths,
  effectiveHidden,
  keyboardTarget,
  parseDateInput,
  resolveFirstDay,
  resolveLocale,
  resolveNow,
} from './month.js';
import { Disposer, Emitter, nextInstanceId } from './lifecycle.js';
import { buildLayoutReport, type LayoutReport } from './layout-report.js';
import { printSizing, resolveSizing } from './sizing.js';
import { resolveStickyOffset, stickyTops, type StickyRegion } from './sticky.js';
import {
  clampTime,
  formatTime,
  offsetToTime,
  parseTime,
  preservedOffset,
  timeToOffset,
  visibleRange,
  type SlotGeometry,
} from './time-grid.js';
import {
  EventStore,
  parseDuration,
  type EventApi,
  type EventInput,
  type EventRange,
  type EventSourceInput,
  type NormalizeSettings,
} from './events.js';
import { CalendarWheelNavigator, calendarTransitionPlan, calendarSwipeDirection, calendarSwipeThreshold } from './nav-gestures.js';
import { buildCalendarJumpPicker, calendarYearOptions } from './jump-picker.js';
import { buildToolbarContent, calendarToolbarLayoutForWidth, CALENDAR_DEFAULT_TOOLBAR } from './toolbar.js';
import { calendarZoneWall } from './timezone-axis.js';
import {
  calendarClampPaneWidth,
  calendarMoveEventResource,
  calendarOverlapAllowed,
  calendarParseViewState,
  calendarSerializeViewState,
} from './resources.js';
import {
  calendarHoverPreview,
  calendarPickerIso,
  calendarPickerRange,
  calendarPickerWeek,
  calendarRangeError,
  calendarToggleDate,
} from './picker.js';
import { calendarIsoDay, buildPeriodView, calendarPeriodRange, calendarPeriodTitle, calendarShiftPeriod } from './period-views.js';
import { measureLaneLimit, refitMonthOverflow, type EventViewOptions } from './event-render.js';
import {
  buildView,
  mountSlotLanes,
  slotWindow,
  stepDays,
  unmountSlotLanes,
  viewDays,
  type DayLayout,
  isTimeGrid,
  isoDate,
  monthRange,
  shiftDate,
  viewTitle,
} from './views.js';

function dateFromIsoPicker(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number) as [number, number, number];
  return new Date(y, m - 1, d);
}

export type { EventApi, EventInput, EventSourceInput };
export { registerSourceAdapter, unregisterSourceAdapter } from './events.js';
export type {
  BusinessOverride,
  BusinessRange,
  EditChange,
  EditorContext,
  EditorField,
  SelectionRange,
  SlotContext,
} from './extra-options.js';
export type { EditorTarget } from './editor.js';
export type {
  RegionContent,
  RegionName,
  RegionRenderContext,
  RegionRenderer,
  ResolvedWarCalendarOptions,
  WarCalendarOptions,
};

export type { WarCalendarEventMap };

export interface LayoutDebugOverlay {
  update(report: LayoutReport): void;
  dispose(): void;
}

const DENSITY_SCALE = { compact: 0.75, normal: 1, comfortable: 1.25 } as const;
const DENSITY_PADDING = { compact: '0.25rem', normal: '0.5rem', comfortable: '0.75rem' } as const;
const DESTROYED = 'WarCalendar: the instance was destroyed; method calls are ignored.';

const REGIONS = ['header', 'toolbar', 'body', 'footer'] as const;

const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

const VISUALLY_HIDDEN =
  'position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap';

const SHADOW = '0 2px 4px color-mix(in srgb, currentColor 25%, transparent)';

const BODY_KEYS = ['flex', 'min-block-size', 'overflow', 'block-size'] as const;

interface RegionEntry {
  readonly inputs: readonly unknown[];
  readonly element: HTMLElement | null;
}

interface ScrollSnapshot {
  readonly top: number;
  readonly time: number;
  readonly timeGrid: boolean;
  readonly geometry: SlotGeometry;
}

export interface ScrollToOptions {
  top?: number;
  left?: number;
  behavior?: 'auto' | 'smooth' | 'instant';
}

function resolveTarget(target: unknown): HTMLElement {
  let candidate = target;
  if (typeof candidate === 'string') {
    const doc = globalThis.document as Document | undefined;
    if (!doc) {
      throw new Error(
        `WarCalendar: cannot resolve selector "${candidate}" without a document.`,
      );
    }
    let found: Element | null;
    try {
      found = doc.querySelector(candidate);
    } catch {
      throw new TypeError(`WarCalendar: "${candidate}" is not a valid selector.`);
    }
    if (!found) {
      throw new Error(`WarCalendar: selector "${candidate}" matched no element.`);
    }
    candidate = found;
  }
  if (candidate === null || candidate === undefined) {
    throw new TypeError(
      `WarCalendar: a target element is required but received ${String(candidate)}.`,
    );
  }
  if (
    typeof candidate !== 'object' ||
    (candidate as Node).nodeType !== 1 ||
    typeof (candidate as Element).append !== 'function'
  ) {
    throw new TypeError(
      'WarCalendar: the target must be an element or a CSS selector string.',
    );
  }
  return candidate as HTMLElement;
}


const warn = (message: string): void => console.warn(message);

function sameOptions(a: object, b: object): boolean {
  const x = a as Record<string, unknown>;
  const y = b as Record<string, unknown>;
  const keys = Object.keys(x);
  return keys.length === Object.keys(y).length && keys.every((k) => Object.is(x[k], y[k]));
}

function sameInputs(a: readonly unknown[], b: readonly unknown[]): boolean {
  return a.length === b.length && a.every((value, i) => Object.is(value, b[i]));
}

export class WarCalendar {
  /** Enables development-mode warnings. */
  static development = false;
  static readonly rootClassName = 'war-calendar';
  static readonly defaults: ResolvedWarCalendarOptions = DEFAULT_OPTIONS;

  readonly el: HTMLElement;

  private resolved: ResolvedWarCalendarOptions;
  private baseInput: WarCalendarOptions;
  private pinnedInput: WarCalendarOptions = {};
  private responsiveSource: unknown;
  private responsiveClean: Record<string, WarCalendarOptions> = {};
  private breakpointSource: unknown;
  private breakpointList: Breakpoint[] = [];
  private activeBp: string | null = null;
  private root: HTMLElement | undefined;
  private live: HTMLElement | undefined;
  private viewDate = new Date();
  private viewKey: string | undefined;
  private datesKey: string | undefined;
  private focusIso: string | null = null;
  private lastFocusEmit: string | null = null;
  private midnight: { cancel(): void } | undefined;
  private frame: { cancel(): void } | undefined;
  private sizeFrame: { cancel(): void } | undefined;
  private scrollFrame: { cancel(): void } | undefined;
  private passes = 0;
  private lastSize: { width: number; height: number } | undefined;
  private geometry: SlotGeometry;
  private readonly interactions: Interactions;
  private appliedTokens: string[] = [];
  private readonly editor: Editor;
  private pendingScroll: (() => void) | undefined;
  private queuedScroll: (() => void) | undefined;
  private readonly warned = new Set<string>();
  private readonly entries = new Map<RegionName, RegionEntry>();
  private readonly applied = new Map<RegionName, boolean>();
  private readonly emitter = new Emitter<WarCalendarEventMap>((error, type) => {
    if (type === 'error' || !this.emit('error', { event: String(type), error })) {
      console.error(error);
    }
  });
  private readonly disposer = new Disposer();
  private readonly id: string;
  private destroyed = false;
  private eventVersion = 0;
  private eventInline: unknown;
  private eventSourcesSeen: unknown;
  private eventSettingsKey = '';
  private readonly store: EventStore = new EventStore({
    settings: () => this.normalizeSettings(),
    warn: (message) => this.warnOnce(message),
    changed: () => {
      this.eventVersion += 1;
      if (this.root && !this.destroyed) {
        this.flush();
        this.emit('eventschange', { count: this.store.getEvents().length });
      }
    },
    loading: (loading) => {
      this.root?.toggleAttribute('data-loading', loading);
      if (loading) this.root?.setAttribute('aria-busy', 'true');
      else this.root?.removeAttribute('aria-busy');
      this.emit('loading', { loading });
    },
    failure: (info) => this.emit('sourcefailure', info),
    fetched: (info) => this.emit('eventsfetched', info),
  });
  private committed: ResolvedWarCalendarOptions;
  private snapshot: { base: WarCalendarOptions; pinned: WarCalendarOptions } | undefined;
  private agendaVersion = 0;
  private toolbarVersion = 0;
  private bypassGuard = false;
  private agendaDetails = new Map<string, string>();
  private fetchedResources: readonly import('./resources.js').CalendarResource[] = [];
  private resourceLoad = 0;
  private conflictKey = '';
  private readonly rules = new CalendarRuleConnection({
    root: () => this.root, options: () => this.resolved, getEvent: (id) => this.getEventById(id), getEvents: (range) => this.store.getEvents(range),
    resources: () => [...(this.resolved.resources ?? []), ...this.fetchedResources], getShown: (event) => this.getShownEvent(event),
    emit: (type, detail) => !this.emitter.emit(type, detail).cancelled, pixelsPerMinute: () => this.geometry.slotHeight / this.geometry.slotMinutes, updateEvent: (id, patch) => this.updateEvent(id, patch),
  });
  private pickerPending: string[] = [];
  private pickerCommitted: string[] = [];
  private pickerAnchor: string | null = null;
  private pickerHover: string | null = null;
  private resourcesCollapsed = new Set<string>();
  private agendaExpanded = new Set<string>();
  private agendaSelected = new Set<string>();
  private flushing = false;
  private reflush = false;
  private batching = 0;
  private deferred = false;
  private firstPainted = false;
  private printing = false;
  private printSaved: { top: number; left: number } | undefined;
  private busy = false;
  private skeleton: HTMLElement | undefined;
  private debug: LayoutDebugOverlay | undefined;
  private themeClass: string | null = null;
  private hostSnapshot:
    | { children: ChildNode[]; attributes: [string, string][] }
    | undefined;
  private observeHandles: { dispose(): void }[] = [];
  private static readonly registry = new Set<WarCalendar>();
  private static debugFactory:
    | ((root: HTMLElement) => LayoutDebugOverlay)
    | undefined;

  /** All live instances; empty unless `WarCalendar.development` is on. */
  static get instances(): readonly WarCalendar[] {
    return WarCalendar.development ? [...WarCalendar.registry] : [];
  }

  /** Registers the layout debug overlay (see `enableLayoutDebug`). */
  static registerDebugOverlay(
    factory: (root: HTMLElement) => LayoutDebugOverlay,
  ): void {
    WarCalendar.debugFactory = factory;
  }

  constructor(
    el: HTMLElement | string | null | undefined,
    options: WarCalendarOptions = {},
  ) {
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    const self = this;
    this.el = resolveTarget(el);
    this.baseInput = sanitizeOptions(options as Record<string, unknown>, warn);
    this.resolved = DEFAULT_OPTIONS;
    this.geometry = { slotMinutes: 30, slotHeight: 24 };
    this.interactions = new Interactions({
      get root() {
        return self.root;
      },
      options: () => this.rules.getOptions(this.resolved),
      rtl: () => this.direction() === 'rtl',
      view: () => this.resolved.view,
      slotMinutes: () => this.geometry.slotMinutes,
      slotHeight: () => this.geometry.slotHeight,
      slotWindow: () => slotWindow(this.resolved, this.resolved.slotMinutes),
      getEvent: (id) => this.getEventById(id),
      getEvents: () => this.getEvents(),
      updateEvent: (id, patch) => this.updateEvent(id, patch),
      addEvent: (input) => this.addEvent(input),
      fire: (type, detail) => this.handleHostFire(type, detail),
      announce: (text) => {
        if (this.live && !this.rules.isMuting()) this.live.textContent = text;
      },
      goTo: (date) => this.goTo(date),
      step: (delta) => (delta > 0 ? this.next() : this.prev()),
      edit: (target) => {
        this.editor.open(target);
      },
    });
    this.editor = new Editor({
      get root() {
        return self.root;
      },
      options: () => this.resolved,
      defaultDuration: () => this.resolved.defaultTimedEventDuration as number,
      getEvent: (id) => this.getEventById(id),
      addEvent: (input) => this.addEvent(input),
      updateEvent: (id, patch) => this.updateEvent(id, patch),
      removeEvent: (id) => this.removeEvent(id),
      fire: (type, detail) => this.handleHostFire(type, detail),
      announce: (text) => {
        if (this.live && !this.rules.isMuting()) this.live.textContent = text;
      },
      pushUndo: (revert) => this.interactions.pushUndo(revert),
    });
    this.recompute();
    this.syncDateOption(this.baseInput.date ?? this.baseInput.defaultDate);
    this.committed = this.resolved;
    this.id = nextInstanceId(this.resolved.idPrefix);
    WarCalendar.registry.add(this);
  }

  /** Unique id of this instance, used as the prefix of every generated DOM id. */
  get instanceId(): string {
    return this.id;
  }

  get isDestroyed(): boolean {
    return this.destroyed;
  }

  /** Live counts of acquired resources; all zero after `destroy()`. */
  get resources(): { listeners: number; observers: number; timers: number } {
    return {
      listeners: this.disposer.count('listener') + this.emitter.listenerCount(),
      observers: this.disposer.count('observer'),
      timers: this.disposer.count('timer'),
    };
  }

  /** The currently resolved options. */
  get defaults(): ResolvedWarCalendarOptions {
    return Object.freeze({ ...this.resolved });
  }

  /** The options after defaults, base, breakpoint and pinned layers are merged. */
  get resolvedOptions(): ResolvedWarCalendarOptions {
    return this.defaults;
  }

  /** Name of the active breakpoint, or `null` before the first measurement. */
  get activeBreakpoint(): string | null {
    return this.activeBp;
  }

  get mounted(): boolean {
    return this.root !== undefined;
  }

  /** Number of layout passes performed; useful to verify batching. */
  get layoutPasses(): number {
    return this.passes;
  }

  mount(): void {
    if (!this.alive()) return;
    if (this.root) {
      if (WarCalendar.development) {
        console.warn(
          'WarCalendar: mount() was called on an instance that is already mounted; ignoring.',
        );
      }
      return;
    }
    this.committed = this.resolved;
    this.emitter.emit('beforemount', {});
    if (this.destroyed) return;
    const host = this.el;
    if (this.resolved.restoreHost) {
      this.hostSnapshot = {
        children: [...host.childNodes],
        attributes: [...host.attributes].map((a) => [a.name, a.value]),
      };
    }
    host.setAttribute('data-war-calendar', this.id);
    const root = host.ownerDocument.createElement('div');
    root.className = WarCalendar.rootClassName;
    root.dataset.instance = this.id;
    root.setAttribute('role', 'region');
    root.style.setProperty('display', 'flex');
    root.style.setProperty('flex-direction', 'column');
    root.style.setProperty('box-sizing', 'border-box');
    root.style.setProperty('position', 'relative');
    this.root = root;
    this.interactions.attach(root);
    if (this.resolved.visibilityStrategy === 'measure-then-show') {
      root.style.setProperty('visibility', 'hidden');
    }
    host.append(root);
    if (this.resolved.deferLayoutWhenHidden && this.isHidden()) {
      this.deferred = true;
      this.observe();
      this.emitter.emit('layoutdeferred', {});
    } else if (this.resolved.visibilityStrategy === 'immediate') {
      this.layout();
      this.observe();
      this.sizeFrame = this.raf(() => {
        this.sizeFrame = undefined;
        this.finishFirstLayout();
      });
    } else {
      this.firstLayout();
    }
    this.emitter.emit('mount', {});
    if (this.resolved.resourcesSource) void this.refetchResources();
  }

  private firstLayout(): void {
    this.checkParent();
    this.layout();
    this.finishFirstLayout();
    this.observe();
  }

  private finishFirstLayout(): void {
    const root = this.root;
    if (!root) return;
    this.updateSize();
    root.style.removeProperty('visibility');
    this.queuedScroll?.();
    this.queuedScroll = undefined;
    this.startReady();
    if (!this.firstPainted) {
      this.firstPainted = true;
      this.raf(() =>
        this.raf(() => {
          const rect = root.getBoundingClientRect();
          this.emitter.emit('firstpaint', {
            breakpoint: this.activeBp,
            width: rect.width,
            height: rect.height,
          });
        }),
      );
    }
  }

  private isHidden(): boolean {
    const rect = this.el.getBoundingClientRect();
    return rect.width === 0 && rect.height === 0;
  }

  /** Shows the skeleton while `whenReady` is pending, after `placeholderMinDuration`. */
  private startReady(): void {
    const o = this.resolved;
    const root = this.root;
    if (!root || !o.whenReady || this.busy) return;
    let pending: Promise<unknown>;
    try {
      pending = Promise.resolve(o.whenReady());
    } catch (error) {
      this.report(undefined, error);
      return;
    }
    this.busy = true;
    root.setAttribute('aria-busy', 'true');
    const timer = this.delay(o.placeholderMinDuration, () => this.showSkeleton());
    const done = () => {
      timer.cancel();
      if (!this.root || this.root !== root) return;
      this.busy = false;
      this.skeleton?.remove();
      this.skeleton = undefined;
      root.setAttribute('aria-busy', 'false');
    };
    pending.then(done, (error: unknown) => {
      this.report(undefined, error);
      done();
    });
  }

  private showSkeleton(): void {
    const root = this.root;
    const placeholder = this.resolved.placeholder;
    if (!root || !this.busy || !placeholder) return;
    const doc = root.ownerDocument;
    const skeleton = doc.createElement('div');
    skeleton.className = 'war-calendar__placeholder';
    skeleton.setAttribute('aria-hidden', 'true');
    skeleton.style.cssText =
      'position:absolute;inset:0;z-index:20;overflow:hidden;background:var(--war-cal-bg,Canvas);color:inherit';
    const rect = root.getBoundingClientRect();
    if (typeof placeholder === 'function') {
      skeleton.append(placeholder({ width: rect.width, height: rect.height }));
    } else {
      const bar = doc.createElement('div');
      bar.style.cssText =
        'position:absolute;inset:0.5rem;background:color-mix(in srgb, currentColor 12%, transparent);border-radius:0.25rem';
      skeleton.append(bar);
      const reduced = doc.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (!reduced && typeof bar.animate === 'function') {
        bar.animate([{ opacity: 0.5 }, { opacity: 1 }], { duration: 900, iterations: Infinity, direction: 'alternate' });
      }
    }
    root.append(skeleton);
    this.skeleton = skeleton;
  }

  /** Removes the calendar DOM and releases everything; the instance can be mounted again. */
  unmount(): void {
    this.teardown();
  }

  private teardown(): void {
    this.jumpPicker = undefined;
    this.store.dispose();
    this.midnight?.cancel();
    this.midnight = undefined;
    this.datesKey = undefined;
    this.disposer.disposeAll();
    this.observeHandles = [];
    this.frame = undefined;
    this.sizeFrame = undefined;
    this.scrollFrame = undefined;
    this.debug = undefined;
    this.interactions.detach();
    this.editor.dispose();
    this.root?.querySelectorAll<HTMLElement>('.war-calendar__grid').forEach(unmountSlotLanes);
    this.root?.remove();
    this.root = undefined;
    this.live = undefined;
    this.skeleton = undefined;
    this.busy = false;
    this.deferred = false;
    this.printing = false;
    this.entries.clear();
    this.applied.clear();
    this.lastSize = undefined;
    this.activeBp = null;
    this.viewKey = undefined;
    this.pendingScroll = undefined;
    this.snapshot = undefined;
    this.el.removeAttribute('data-war-calendar');
    const saved = this.hostSnapshot;
    if (saved) {
      this.hostSnapshot = undefined;
      for (const attr of [...this.el.attributes]) {
        if (!saved.attributes.some(([name]) => name === attr.name)) this.el.removeAttribute(attr.name);
      }
      for (const [name, value] of saved.attributes) this.el.setAttribute(name, value);
      this.el.replaceChildren(...saved.children);
    }
  }

  /**
   * Terminal teardown: observers, listeners, frames and timers are released,
   * the DOM is removed and no events fire afterwards. Later calls are no-ops.
   */
  destroy(): void {
    if (this.destroyed) return;
    this.emitter.emit('beforedestroy', {});
    this.teardown();
    this.rules.destroy();
    this.destroyed = true;
    this.emitter.emit('destroy', {});
    this.emitter.close();
    WarCalendar.registry.delete(this);
  }

  private alive(): boolean {
    if (!this.destroyed) return true;
    this.warnOnce(DESTROYED);
    return false;
  }

  /** Current value of an option after all layers are merged. */
  getOption<K extends keyof ResolvedWarCalendarOptions>(key: K): ResolvedWarCalendarOptions[K] {
    return this.resolved[key];
  }

  /** Runs `fn` and applies every option change it makes in one render. */
  batch(fn: () => void): void {
    if (!this.alive()) return;
    this.batching += 1;
    try {
      fn();
    } finally {
      this.batching -= 1;
    }
    if (this.batching === 0) this.flush();
  }

  /**
   * Merges options. Layout changes are batched into one pass per frame. With
   * `pinned: true` the options outrank breakpoint overrides.
   */
  setOptions(options: WarCalendarOptions, flags: { pinned?: boolean } = {}): void {
    if (!this.alive()) return;
    const clean = sanitizeOptions(options as Record<string, unknown>, warn);
    this.snapshot ??= { base: this.baseInput, pinned: this.pinnedInput };
    if (flags.pinned) this.pinnedInput = mergeOptions(this.pinnedInput, clean);
    else this.baseInput = mergeOptions(this.baseInput, clean);
    this.recompute();
    if (clean.date !== undefined) this.syncDateOption(clean.date);
    if (!this.root) {
      this.committed = this.resolved;
      this.snapshot = undefined;
      return;
    }
    if (Object.keys(diffOptions(this.committed, this.resolved)).length === 0) {
      this.snapshot = undefined;
      return;
    }
    if (this.batching === 0) this.schedule();
  }

  /** Applies pending option changes synchronously. */
  flush(): void {
    if (!this.alive()) return;
    this.frame?.cancel();
    this.frame = undefined;
    if (!this.root || this.deferred) return;
    if (this.flushing) {
      this.reflush = true;
      return;
    }
    this.flushing = true;
    try {
      do {
        this.reflush = false;
        this.flushOnce();
      } while (this.reflush && !this.destroyed);
    } finally {
      this.flushing = false;
    }
  }

  private flushOnce(): void {
    const changes = diffOptions(this.committed, this.resolved);
    const changed = Object.keys(changes).length > 0;
    if (changed) {
      const { cancelled } = this.emitter.emit('beforeupdate', { changes });
      if (this.destroyed) return;
      if (cancelled) {
        if (this.snapshot) {
          this.baseInput = this.snapshot.base;
          this.pinnedInput = this.snapshot.pinned;
        }
        this.snapshot = undefined;
        this.recompute();
        this.committed = this.resolved;
        return;
      }
    }
    this.snapshot = undefined;
    this.committed = this.resolved;
    this.layout();
    if (changed) this.observe();
    this.updateSize();
    if (changed) this.emitter.emit('update', { changes });
  }

  /** Re-renders the body (for example after a data refresh), keeping the scroll policy. */
  refresh(): void {
    if (!this.alive()) return;
    const body = this.entries.get('body');
    if (body) this.entries.set('body', { inputs: [Symbol('refresh')], element: body.element });
    this.flush();
  }

  /** Shows the year, quarter or agenda view, or returns to the grid view with `null`. */
  setPeriodView(view: 'year' | 'quarter' | 'agenda' | 'multimonth' | 'resources' | 'multiweek' | null): void {
    if (!this.alive()) return;
    this.setOptions({ periodView: view }, { pinned: true });
  }

  setView(view: 'month' | 'week' | 'day'): void {
    if (!this.alive()) return;
    const changed = this.resolved.view !== view;
    if (changed) this.emitter.emit('viewrequest', { view, from: this.resolved.view });
    if (this.resolved.controlledView) return;
    this.setOptions({ view }, { pinned: true });
    this.flush();
    if (changed) this.playTransition(this.viewDate, this.viewDate, true);
  }

  /** The date the displayed period is anchored on. */
  getDate(): Date {
    return new Date(this.viewDate);
  }

  /** Moves to today. */
  today(): void {
    this.goTo(resolveNow(this.resolved.now));
  }

  /** Accepts a Date, an ISO `YYYY-MM-DD` string or a timestamp; invalid input is ignored with a warning. */
  gotoDate(input: Date | string | number): void {
    const date = parseDateInput(input);
    if (!date) {
      this.warnOnce('WarCalendar: gotoDate received an invalid date; ignored.');
      return;
    }
    this.goTo(date);
  }

  /** Moves by whole months (clamping the day), years or days. */
  incrementDate(delta: {
    years?: number;
    months?: number;
    days?: number;
  }): void {
    const d = this.viewDate;
    const months = (delta.years ?? 0) * 12 + (delta.months ?? 0);
    const moved = addMonths(d, months);
    this.goTo(
      new Date(
        moved.getFullYear(),
        moved.getMonth(),
        moved.getDate() + (delta.days ?? 0),
      ),
    );
  }

  /** Visible range of the month grid; `end` is exclusive. */
  getVisibleRange(): { start: Date; end: Date } {
    const { start, end } = monthRange(
      this.viewDate,
      this.monthSettings(),
      this.weeksFixed(),
    );
    return { start, end };
  }

  /** Moves keyboard focus to a date, navigating to its month when needed. */
  focusDate(date: Date): void {
    if (!this.alive()) return;
    const day = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const target = isoDate(day);
    this.focusIso = target;
    if (
      this.resolved.view === 'month' &&
      isoDate(day).slice(0, 7) !== isoDate(this.viewDate).slice(0, 7)
    ) {
      this.viewDate = day;
    }
    const find = () =>
      this.entries
        .get('body')
        ?.element?.querySelector<HTMLElement>(`[data-date="${target}"]`);
    if (!find()) this.refresh();
    const cell = find();
    if (cell) cell.focus();
  }

  goTo(date: Date): void {
    if (!this.alive()) return;
    if (this.guarded('goto', date)) return;
    const from = this.viewDate;
    if (!this.requestDate(this.clampToValid(new Date(date.getFullYear(), date.getMonth(), date.getDate())))) return;
    this.flush();
    this.playTransition(from, this.viewDate);
  }

  /** Emits `datechange`; applies the date unless the host controls it with the `date` option. */
  private requestDate(target: Date): boolean {
    const from = this.viewDate;
    if (target.getTime() !== from.getTime()) this.emitter.emit('datechange', { date: new Date(target), from: new Date(from) });
    if (this.resolved.date !== null) return false;
    this.viewDate = target;
    return true;
  }

  /** Applies the `date`/`defaultDate` option to the visible date. */
  private syncDateOption(value: unknown): void {
    if (value === null || value === undefined) return;
    const d = parseDateInput(value as Date | string | number);
    if (d) this.viewDate = this.clampToValid(new Date(d.getFullYear(), d.getMonth(), d.getDate()));
  }

  private transition: Animation | undefined;

  /** Slides or fades the body after a date change; `navigated` fires when it ends. */
  private playTransition(from: Date, to: Date, viewChanged = false): void {
    const o = this.resolved;
    this.transition?.cancel();
    this.transition = undefined;
    const reduced = this.el.ownerDocument.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const plan = calendarTransitionPlan(o.navigationTransition, o.transitionDuration, {
      from,
      to,
      viewChanged,
      rtl: this.direction() === 'rtl',
      reducedMotion: reduced,
      respectReducedMotion: o.respectReducedMotion,
    });
    const body = this.entries.get('body')?.element;
    const done = (): void => {
      this.transition = undefined;
      this.emitter.emit('navigated', { from, to });
    };
    const moved = from.getTime() !== to.getTime() || viewChanged;
    if (!moved) return;
    if (plan.kind === 'none' || !body || typeof body.animate !== 'function') {
      done();
      return;
    }
    const frames: Keyframe[] =
      plan.kind === 'fade'
        ? [{ opacity: 0 }, { opacity: 1 }]
        : [{ transform: `translateX(${plan.from * 24}px)`, opacity: 0.4 }, { transform: 'translateX(0)', opacity: 1 }];
    const anim = body.animate(frames, { duration: plan.duration, easing: 'ease-out' });
    this.transition = anim;
    anim.addEventListener('finish', done, { once: true });
  }

  /** Layout of the time-grid day columns for the current options. */
  private dayLayout(): DayLayout {
    return { dayCount: this.resolved.dayCount, hiddenDays: effectiveHidden(this.resolved.hiddenDays, this.resolved.weekendsVisible, this.resolved.weekendDays) };
  }

  private stepDays(): number | undefined {
    const step = this.resolved.navigationStep;
    if (step !== null && this.resolved.view !== 'month') return step;
    return stepDays(this.resolved.view, this.dayLayout(), this.resolved.dateIncrement);
  }

  /** The date a step in `direction` lands on, honouring `navigationStep`. */
  private stepFrom(direction: 1 | -1): Date {
    const o = this.resolved;
    if (o.periodView) return calendarShiftPeriod(o.periodView, this.viewDate, direction, o.agendaDays, this.monthsCount());
    const days = this.stepDays();
    return this.clampToValid(shiftDate(this.viewDate, o.view, direction, days));
  }

  /**
   * Runs `beforeNavigate` and the cancellable `beforenavigate` event. Returns true when the
   * navigation must not run now (cancelled, or waiting on an async guard that re-runs it).
   */
  private guarded(source: string, to: Date): boolean {
    if (this.bypassGuard) return false;
    const nav = { source, from: new Date(this.viewDate), to };
    const { cancelled } = this.emitter.emit('beforenavigate', nav);
    if (cancelled) return true;
    const guard = this.resolved.beforeNavigate;
    if (!guard) return false;
    const result = guard(nav);
    if (result === true) return false;
    if (result === false) return true;
    void result.then((ok) => {
      if (!ok || !this.alive()) return;
      this.bypassGuard = true;
      try {
        if (source === 'next') this.next();
        else if (source === 'prev') this.prev();
        else this.goTo(to);
      } finally {
        this.bypassGuard = false;
      }
    });
    return true;
  }

  private rangeOfView(): { start: Date; end: Date } {
    const r = this.visibleEventRange();
    return { start: r.start, end: r.end };
  }

  private toolbarContent(doc: Document, footer = false): DocumentFragment {
    const o = this.resolved;
    const width = this.el.clientWidth || o.initialWidth || 0;
    const layout = footer && o.footerToolbar ? o.footerToolbar : calendarToolbarLayoutForWidth(width, o.toolbarLayouts, o.toolbarLayout ?? CALENDAR_DEFAULT_TOOLBAR);
    const range = this.rangeOfView();
    const now = resolveNow(o.now);
    const next = this.stepFrom(1);
    const prev = this.stepFrom(-1);
    const sameDay = (a: Date, b: Date): boolean => a.getTime() === b.getTime();
    const title = o.titleFormat ? o.titleFormat({ ...range, view: o.periodView ?? o.view }) : this.title();
    const slotContext: import('./toolbar.js').CalendarToolbarSlotContext = {
      title,
      range,
      view: o.view,
      views: o.toolbarViews,
      canPrev: !sameDay(prev, this.viewDate),
      canNext: !sameDay(next, this.viewDate),
      isTodayVisible: now >= range.start && now < range.end,
      prev: () => this.prev(),
      next: () => this.next(),
      today: () => this.today(),
      gotoDate: (d) => this.gotoDate(d),
      changeView: (v) => this.setView(v as 'month' | 'week' | 'day'),
    };
    return buildToolbarContent(doc, {
      slots: o.toolbarSlots,
      slotContext,
      rtl: this.direction() === 'rtl',
      layout,
      title,
      views: o.toolbarViews,
      activeView: o.view,
      viewMode: o.viewSwitcher,
      canPrev: !sameDay(prev, this.viewDate),
      canNext: !sameDay(next, this.viewDate),
      todayVisible: now >= range.start && now < range.end,
      buttons: o.toolbarButtons,
      labels: { prev: 'Previous', next: 'Next', today: 'Today', views: 'Views' },
      titleAsButton: o.titleAction === 'datePicker',
      monthSelect: this.monthSelectConfig(),
      yearSelect: this.yearSelectConfig(),
      onPrev: () => this.prev(),
      onNext: () => this.next(),
      onToday: () => this.today(),
      onView: (v) => {
        if (this.guarded('view', this.viewDate)) return;
        this.setView(v as 'month' | 'week' | 'day');
      },
      onTitle: () => (this.jumpPicker ? this.jumpPickerClose() : this.jumpPickerOpen()),
    });
  }

  private monthSelectConfig(): import('./toolbar.js').CalendarToolbarSelect {
    const o = this.resolved;
    const locale = this.localeTag();
    const fmt = o.monthSelectFormat === 'numeric' ? { month: '2-digit' as const } : { month: o.monthSelectFormat };
    return {
      label: 'Month',
      value: String(this.viewDate.getMonth()),
      options: Array.from({ length: 12 }, (_, i) => ({ value: String(i), label: new Intl.DateTimeFormat(locale, fmt).format(new Date(2024, i, 1)) })),
      onChange: (v) => this.gotoDate(new Date(this.viewDate.getFullYear(), Number(v), 1)),
    };
  }

  /** Years offered by the year picker, cut to `minDate`/`maxDate`; the focused year is always kept. */
  yearOptions(): number[] {
    const o = this.resolved;
    const parse = (s: string | null): Date | null => (s ? parseDateInput(s) : null);
    const years = calendarYearOptions(o.yearRange, resolveNow(o.now), parse(o.minDate), parse(o.maxDate));
    const current = this.viewDate.getFullYear();
    return years.length === 0 || years.includes(current) ? years : [...years, current].sort((a, b) => a - b);
  }

  private yearSelectConfig(): import('./toolbar.js').CalendarToolbarSelect {
    return {
      label: 'Year',
      value: String(this.viewDate.getFullYear()),
      options: this.yearOptions().map((y) => ({ value: String(y), label: String(y) })),
      onChange: (v) => this.gotoDate(new Date(Number(v), this.viewDate.getMonth(), 1)),
    };
  }

  private jumpPicker: HTMLElement | undefined;

  /** Whether the jump-to-date popover is open. */
  isJumpPickerOpen(): boolean {
    return this.jumpPicker !== undefined;
  }

  private jumpYearBounds(year: number): { min: number; max: number } {
    if (!this.resolved.yearRange) return { min: year - 100, max: year + 100 };
    const years = this.yearOptions();
    return years.length ? { min: years[0] as number, max: years[years.length - 1] as number } : { min: year, max: year };
  }

  /** Opens the jump-to-date popover from the title. */
  jumpPickerOpen(): void {
    if (!this.root || this.jumpPicker) return;
    const o = this.resolved;
    const doc = this.el.ownerDocument;
    const locale = this.localeTag();
    const fmt = (opts: Intl.DateTimeFormatOptions, d: Date): string => new Intl.DateTimeFormat(locale, opts).format(d);
    const year = this.viewDate.getFullYear();
    const picker = buildCalendarJumpPicker(doc, {
      date: this.viewDate,
      granularity: o.pickerGranularity,
      yearRange: this.jumpYearBounds(year),
      yearMode: o.yearPickerMode,
      firstDay: resolveFirstDay(o.firstDay, resolveLocale(o.locale)),
      label: 'Jump to date',
      monthNames: Array.from({ length: 12 }, (_, i) => fmt({ month: 'long' }, new Date(2024, i, 1))),
      weekdayNames: Array.from({ length: 7 }, (_, i) => fmt({ weekday: 'short' }, new Date(2024, 0, 7 + i))),
      onPick: (date) => {
        const range = this.rangeOfView();
        const visible = o.pickerGranularity === 'day' && date >= range.start && date < range.end;
        if (o.closeOnSelect || visible) this.jumpPickerClose();
        if (!visible) this.goTo(date);
      },
      onEscape: () => this.jumpPickerClose(true),
    });
    this.jumpPicker = picker;
    this.root.append(picker);
    picker.querySelector<HTMLElement>('[aria-current], .war-calendar__jump-btn')?.focus();
  }

  /** Closes the jump popover; Escape also returns focus to the title. */
  jumpPickerClose(restoreFocus = false): void {
    const picker = this.jumpPicker;
    if (!picker) return;
    this.jumpPicker = undefined;
    picker.remove();
    if (restoreFocus) this.root?.querySelector<HTMLElement>('.war-calendar__title-button')?.focus();
  }

  /** Re-renders the toolbar (custom button state changed). */
  refreshToolbar(): void {
    this.toolbarVersion += 1;
    this.flush();
  }

  /** Keeps navigation inside `validRange`. */
  private clampToValid(date: Date): Date {
    const o = this.resolved;
    const range = o.minDate || o.maxDate ? { ...(o.minDate ? { start: o.minDate } : {}), ...(o.maxDate ? { end: calendarIsoDay(new Date(Number(o.maxDate.slice(0, 4)), Number(o.maxDate.slice(5, 7)) - 1, Number(o.maxDate.slice(8, 10)) + 1)) } : {}) } : o.validRange;
    if (!range) return date;
    const parse = (value: string | Date | undefined): Date | null => {
      if (value === undefined) return null;
      const d = value instanceof Date ? value : new Date(`${value}T00:00:00`);
      return Number.isNaN(d.getTime()) ? null : new Date(d.getFullYear(), d.getMonth(), d.getDate());
    };
    const start = parse(range.start);
    const end = parse(range.end);
    if (start && date < start) return start;
    if (end && date >= end) return new Date(end.getFullYear(), end.getMonth(), end.getDate() - 1);
    return date;
  }

  next(): void {
    if (!this.alive()) return;
    if (this.guarded('next', this.stepFrom(1))) return;
    const from = this.viewDate;
    if (!this.requestDate(this.stepFrom(1))) return;
    this.flush();
    this.playTransition(from, this.viewDate);
  }

  prev(): void {
    if (!this.alive()) return;
    if (this.guarded('prev', this.stepFrom(-1))) return;
    const from = this.viewDate;
    if (!this.requestDate(this.stepFrom(-1))) return;
    this.flush();
    this.playTransition(from, this.viewDate);
  }

  getRegionElement(name: string): HTMLElement | null {
    if (!(REGIONS as readonly string[]).includes(name)) return null;
    return this.entries.get(name as RegionName)?.element ?? null;
  }

  /**
   * The body scroll container. In auto sizing mode the body does not scroll and
   * the page scroller is returned instead.
   */
  getScrollElement(): HTMLElement | null {
    if (this.resolved.sizing === 'auto' && this.resolved.maxHeight === null) {
      const doc = this.el.ownerDocument;
      return (doc.scrollingElement as HTMLElement | null) ?? doc.documentElement;
    }
    return this.entries.get('body')?.element ?? null;
  }

  /** Scrolls the scroll container. Queued until mount when called earlier. */
  scrollTo(options: ScrollToOptions): void {
    if (!this.alive()) return;
    if (!this.root) {
      this.queuedScroll = () => this.scrollTo(options);
      return;
    }
    const scroller = this.getScrollElement();
    if (!scroller) return;
    const target: ScrollToOptions = {};
    if (options.top !== undefined) target.top = options.top;
    const rtl = this.direction() === 'rtl';
    if (options.left !== undefined) target.left = rtl ? -options.left : options.left;
    target.behavior = this.behavior(options.behavior);
    if (typeof scroller.scrollTo === 'function') scroller.scrollTo(target);
    else {
      if (options.top !== undefined) scroller.scrollTop = options.top;
      if (options.left !== undefined) scroller.scrollLeft = rtl ? -options.left : options.left;
    }
  }

  /** Scrolls so the slot for `time` sits at the top, below any sticky header. */
  scrollToTime(
    time: string | number | Date,
    options: { behavior?: 'auto' | 'smooth' | 'instant' } = {},
  ): void {
    if (!this.alive()) return;
    if (!this.root) {
      this.queuedScroll = () => this.scrollToTime(time, options);
      return;
    }
    const minutes = parseTime(time);
    if (minutes === null) {
      warn(`WarCalendar: scrollToTime received an invalid time "${String(time)}".`);
      return;
    }
    const top = this.offsetForTime(clampTime(minutes));
    if (top === null) return;
    this.scrollTo({ top, behavior: options.behavior });
  }

  /** Scrolls the column (time views) or row (month view) of a date into view. */
  scrollToDate(date: Date, options: { behavior?: 'auto' | 'smooth' | 'instant' } = {}): void {
    if (!this.alive()) return;
    if (!this.root) {
      this.queuedScroll = () => this.scrollToDate(date, options);
      return;
    }
    const body = this.entries.get('body')?.element;
    const cell = body?.querySelector<HTMLElement>(`[data-date="${isoDate(date)}"]`);
    if (!body || !cell) return;
    const head = this.columnsHeight();
    if (isTimeGrid(this.resolved.view)) {
      const start =
        this.direction() === 'rtl'
          ? body.scrollWidth - cell.offsetLeft - cell.offsetWidth
          : cell.offsetLeft;
      this.scrollTo({ left: Math.max(start - head, 0), behavior: options.behavior });
    } else {
      this.scrollTo({ top: Math.max(cell.offsetTop - head, 0), behavior: options.behavior });
    }
  }

  on<K extends keyof WarCalendarEventMap>(
    type: K,
    listener: (detail: WarCalendarEventMap[K]) => unknown,
  ): () => void {
    if (!this.alive()) return () => {};
    return this.emitter.on(type, listener);
  }

  off<K extends keyof WarCalendarEventMap>(
    type: K,
    listener: (detail: WarCalendarEventMap[K]) => unknown,
  ): void {
    this.emitter.off(type, listener);
  }

  once<K extends keyof WarCalendarEventMap>(
    type: K,
    listener: (detail: WarCalendarEventMap[K]) => unknown,
  ): () => void {
    if (!this.alive()) return () => {};
    return this.emitter.once(type, listener);
  }

  /**
   * Recomputes the sizing, breakpoint and sticky state from the DOM. Runs
   * automatically when the root or the window resizes.
   */
  updateSize(): void {
    if (!this.alive()) return;
    const root = this.root;
    if (!root) return;
    if (this.deferred) {
      if (this.isHidden()) return;
      this.deferred = false;
      this.firstLayout();
      return;
    }
    this.sizeFrame?.cancel();
    this.sizeFrame = undefined;
    this.applyDirection(root);
    let width = this.measureWidth(root);
    let reevaluations = 0;
    for (;;) {
      const name = this.breakpointFor(width);
      if (name === null || name === this.activeBp || reevaluations >= 2) break;
      this.setBreakpoint(name);
      reevaluations += 1;
      this.applySizing(root, width);
      width = this.measureWidth(root);
    }
    this.applySizing(root, width);
    this.applyTheme(root);
    this.applySticky(root);
    this.applyShadow();
    this.reportSize(root);
    this.syncDebug();
    const pending = this.pendingScroll;
    this.pendingScroll = undefined;
    pending?.();
  }

  private emit<K extends keyof WarCalendarEventMap>(
    type: K,
    detail: WarCalendarEventMap[K],
  ): boolean {
    return this.emitter.emit(type, detail).handled > 0;
  }

  private warnOnce(message: string): void {
    if (this.warned.has(message)) return;
    this.warned.add(message);
    console.warn(message);
  }

  private raf(run: () => void): { cancel(): void } {
    const g = globalThis;
    let handle!: { dispose(): void; release(): void };
    const fire = () => {
      handle.release();
      run();
    };
    if (typeof g.requestAnimationFrame === 'function') {
      const id = g.requestAnimationFrame(fire);
      handle = this.disposer.add('timer', () => g.cancelAnimationFrame(id));
    } else {
      const id = setTimeout(fire, 0);
      handle = this.disposer.add('timer', () => clearTimeout(id));
    }
    return { cancel: () => handle.dispose() };
  }

  private delay(ms: number, run: () => void): { cancel(): void } {
    const id = setTimeout(() => {
      handle.release();
      run();
    }, ms);
    const handle = this.disposer.add('timer', () => clearTimeout(id));
    return { cancel: () => handle.dispose() };
  }

  private schedule(): void {
    if (!this.root || this.frame) return;
    this.frame = this.raf(() => this.flush());
  }

  private scheduleSize(): void {
    if (!this.root || this.destroyed) return;
    const run = () => {
      this.sizeFrame = undefined;
      this.updateSize();
    };
    const wait = this.resolved.resizeDebounce;
    if (wait > 0) {
      this.sizeFrame?.cancel();
      this.sizeFrame = this.delay(wait, run);
      return;
    }
    if (this.sizeFrame || this.frame) return;
    this.sizeFrame = this.raf(run);
  }

  private readonly onWindowResize = (): void => this.scheduleSize();
  private readonly onBeforePrint = (): void => this.enterPrintLayout();
  private readonly onAfterPrint = (): void => this.exitPrintLayout();

  /** Swipe navigation on touch pointers; ignored while an event is dragged or on multi-touch. */
  private bindGestures(root: HTMLElement): void {
    const touches = new Map<number, { x: number; y: number }>();
    let multi = false;
    let onEvent = false;
    const down = (e: PointerEvent): void => {
      if (e.pointerType !== 'touch') return;
      onEvent = e.target instanceof Element && e.target.closest('.war-calendar__event') !== null;
      touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (touches.size > 1) multi = true;
    };
    const up = (e: PointerEvent): void => {
      const start = touches.get(e.pointerId);
      if (!start) return;
      touches.delete(e.pointerId);
      if (touches.size === 0) {
        const wasMulti = multi;
        multi = false;
        const o = this.resolved;
        if (wasMulti || !o.swipeNavigation || onEvent) return;
        const threshold = calendarSwipeThreshold(o.swipeThreshold, root.clientWidth);
        const dir = calendarSwipeDirection(e.clientX - start.x, e.clientY - start.y, threshold, this.direction() === 'rtl');
        if (dir === 'next') this.next();
        else if (dir === 'prev') this.prev();
      }
    };
    const cancel = (e: PointerEvent): void => {
      touches.delete(e.pointerId);
      if (touches.size === 0) multi = false;
    };
    const wheelNav = new CalendarWheelNavigator(() => ({ modifier: this.resolved.wheelModifier, threshold: this.resolved.wheelThreshold, cooldown: this.resolved.wheelCooldown }));
    const wheel = (e: WheelEvent): void => {
      if (!this.resolved.wheelNavigation) return;
      const dir = wheelNav.handle(e, Date.now());
      if (dir === undefined) return;
      e.preventDefault();
      if (dir === 'next') this.next();
      else if (dir === 'prev') this.prev();
    };
    root.addEventListener('wheel', wheel, { passive: false });
    root.addEventListener('pointerdown', down);
    root.addEventListener('pointerup', up);
    root.addEventListener('pointercancel', cancel);
    this.observeHandles.push(
      this.disposer.add('listener', () => {
        root.removeEventListener('wheel', wheel);
        root.removeEventListener('pointerdown', down);
        root.removeEventListener('pointerup', up);
        root.removeEventListener('pointercancel', cancel);
      }),
    );
  }

  /** (Re)creates the resize observer and window listeners the options call for. */
  private observe(): void {
    for (const handle of this.observeHandles) handle.dispose();
    this.observeHandles = [];
    const root = this.root;
    if (!root) return;
    const o = this.resolved;
    const watchHost = this.deferred || o.deferLayoutWhenHidden;
    const Observer = (globalThis as { ResizeObserver?: typeof ResizeObserver }).ResizeObserver;
    if (Observer && (o.autoResize || watchHost)) {
      const observer = new Observer(() => this.scheduleSize());
      observer.observe(root);
      if (watchHost) observer.observe(this.el);
      this.observeHandles.push(this.disposer.add('observer', () => observer.disconnect()));
    }
    this.bindGestures(root);
    const win = this.el.ownerDocument.defaultView;
    if (!win) return;
    const listen = (type: string, handler: () => void) => {
      win.addEventListener(type, handler);
      this.observeHandles.push(
        this.disposer.add('listener', () => win.removeEventListener(type, handler)),
      );
    };
    if (o.autoResize || watchHost) listen('resize', this.onWindowResize);
    if (o.printMode === 'auto') {
      listen('beforeprint', this.onBeforePrint);
      listen('afterprint', this.onAfterPrint);
    }
  }

  // ---- options -------------------------------------------------------

  /** Merges defaults, base, active-breakpoint overrides and pinned options. */
  private recompute(): boolean {
    const pre = mergeOptions(mergeOptions({ ...DEFAULT_OPTIONS }, this.baseInput), this.pinnedInput);
    if (pre.responsive !== this.responsiveSource) {
      this.responsiveSource = pre.responsive;
      this.responsiveClean = sanitizeResponsive(pre.responsive, warn);
    }
    if (pre.breakpoints !== this.breakpointSource) {
      this.breakpointSource = pre.breakpoints;
      this.breakpointList = normalizeBreakpoints(pre.breakpoints);
    }
    const override = (this.activeBp && this.responsiveClean[this.activeBp]) || {};
    const next = mergeOptions(
      mergeOptions(mergeOptions({ ...DEFAULT_OPTIONS }, this.baseInput), override),
      this.pinnedInput,
    ) as ResolvedWarCalendarOptions;
    const changed = !sameOptions(next, this.resolved);
    this.resolved = Object.freeze(next);
    this.syncStore();
    return changed;
  }

  private measureWidth(root: HTMLElement): number | null {
    if (this.resolved.breakpointSource === 'viewport') {
      const win = this.el.ownerDocument.defaultView;
      return win ? win.innerWidth : null;
    }
    const width = root.getBoundingClientRect().width;
    return width === 0 && this.resolved.initialWidth !== null ? this.resolved.initialWidth : width;
  }

  private breakpointFor(width: number | null): string | null {
    if (width === null) {
      const initial = this.resolved.initialBreakpoint;
      return initial && this.breakpointList.some((bp) => bp.name === initial) ? initial : null;
    }
    return pickBreakpoint(this.breakpointList, width);
  }

  private setBreakpoint(name: string): void {
    const root = this.root;
    if (!root) return;
    const from = this.activeBp;
    this.activeBp = name;
    if (from) root.classList.remove(`war-calendar--bp-${from}`);
    root.classList.add(`war-calendar--bp-${name}`);
    root.dataset.breakpoint = name;
    if (this.recompute()) {
      this.layout();
      this.emit('optionsresolved', { breakpoint: name, options: this.resolved });
    }
    if (from !== null) this.emit('breakpointchange', { from, to: name });
  }

  // ---- sizing --------------------------------------------------------

  private checkParent(): void {
    if (!WarCalendar.development) return;
    const o = this.resolved;
    const percent = o.sizing === 'fixed' && parseLength(o.height)?.unit === '%';
    if ((o.sizing === 'fill' || percent) && this.el.getBoundingClientRect().height === 0) {
      this.warnOnce(
        'WarCalendar: the parent has zero height, so a fill or percentage height cannot resolve. Give the parent a definite height (height: auto creates a circular dependency).',
      );
    }
  }

  private applySizing(root: HTMLElement, width: number | null): void {
    const sizing = this.printing ? printSizing() : resolveSizing(this.resolved, width);
    for (const message of sizing.warnings) this.warnOnce(message);
    for (const [key, value] of Object.entries(sizing.root)) {
      if (value === '') root.style.removeProperty(key);
      else root.style.setProperty(key, value);
    }
    const initialHeight = this.resolved.initialHeight;
    if (
      initialHeight !== null &&
      !this.printing &&
      this.resolved.sizing === 'fill' &&
      this.el.getBoundingClientRect().height === 0
    ) {
      root.style.setProperty('block-size', `${initialHeight}px`);
    }
    const body = this.entries.get('body')?.element;
    if (body) {
      for (const key of BODY_KEYS) body.style.removeProperty(key);
      for (const [key, value] of Object.entries(sizing.body)) body.style.setProperty(key, value);
      body.style.setProperty('position', 'relative');
    }
  }

  private reportSize(root: HTMLElement): void {
    const rect = root.getBoundingClientRect();
    const size = { width: rect.width, height: rect.height };
    const previous = this.lastSize;
    this.lastSize = size;
    if (WarCalendar.development && this.resolved.sizing === 'fixed') {
      const chrome = (['header', 'toolbar', 'footer'] as const).reduce(
        (sum, name) => sum + (this.entries.get(name)?.element?.offsetHeight ?? 0),
        0,
      );
      if (size.height > 0 && chrome >= size.height) {
        this.warnOnce(
          'WarCalendar: the height is smaller than the header, toolbar and footer; the body collapses to 0.',
        );
      }
    }
    if (!previous) return;
    if (previous.width !== size.width || previous.height !== size.height) {
      this.emit('resize', {
        ...size,
        previousWidth: previous.width,
        previousHeight: previous.height,
        breakpoint: this.activeBp,
      });
      if (this.resolved.sizing === 'auto' && previous.height !== size.height) {
        this.emit('contentheight', { height: size.height });
      }
    }
  }

  // ---- sticky --------------------------------------------------------

  private columnsHeight(): number {
    const cell = this.entries.get('body')?.element?.querySelector<HTMLElement>('[data-colhead]');
    return cell?.offsetHeight ?? 0;
  }

  private applySticky(root: HTMLElement): void {
    const o = this.resolved;
    const header = this.entries.get('header')?.element;
    const toolbar = this.entries.get('toolbar')?.element;
    const body = this.entries.get('body')?.element;
    const cells = [...(body?.querySelectorAll<HTMLElement>('[data-colhead]') ?? [])];
    const unstick = (el: HTMLElement | null | undefined) => {
      el?.style.removeProperty('position');
      el?.style.removeProperty('inset-block-start');
    };
    unstick(header);
    unstick(toolbar);
    const setColumns = (top: number | null) => {
      for (const cell of cells) {
        cell.style.setProperty('position', top === null ? 'static' : 'sticky');
        if (top === null) cell.style.removeProperty('inset-block-start');
        else cell.style.setProperty('inset-block-start', `${top}px`);
      }
    };
    if (!o.stickyHeader || this.printing) {
      setColumns(null);
      return;
    }
    const height = this.columnsHeight();
    if (body) body.style.setProperty('scroll-padding-top', `${height}px`);
    if (o.stickyTarget === 'body') {
      setColumns(0);
      return;
    }
    const rem = parseFloat(
      this.el.ownerDocument.defaultView?.getComputedStyle(this.el.ownerDocument.documentElement)
        .fontSize ?? '16',
    );
    const offset = resolveStickyOffset(o.stickyOffset, Number.isFinite(rem) ? rem : 16);
    const heights: Record<StickyRegion, number> = {
      header: header?.offsetHeight ?? 0,
      toolbar: toolbar?.offsetHeight ?? 0,
      columns: height,
    };
    const pinnedRegions = o.stickyToolbar && !o.stickyRegions.includes('toolbar') ? [...o.stickyRegions, 'toolbar' as const] : o.stickyRegions;
    const tops = stickyTops(offset, heights, pinnedRegions);
    for (const [name, element] of [
      ['header', header],
      ['toolbar', toolbar],
    ] as const) {
      const top = tops[name];
      if (element && top !== undefined) {
        element.style.setProperty('position', 'sticky');
        element.style.setProperty('inset-block-start', `${top}px`);
        element.style.setProperty('z-index', '3');
        element.style.setProperty('background', 'var(--war-cal-header-bg, Canvas)');
      }
    }
    setColumns(tops.columns ?? null);
    this.warnStickyBlockers(root, o.stickyTarget);
  }

  private warnStickyBlockers(root: HTMLElement, target: 'body' | 'page' | HTMLElement): void {
    const view = this.el.ownerDocument.defaultView;
    if (!view) return;
    const stop = target === 'page' ? this.el.ownerDocument.documentElement : target;
    for (let node = root.parentElement; node && node !== stop; node = node.parentElement) {
      const style = view.getComputedStyle(node);
      if (style.overflow !== 'visible' && style.overflow !== '') {
        this.warnOnce(
          `WarCalendar: an ancestor with overflow: ${style.overflow} breaks position: sticky, so the pinned regions will not stick to the ${target === 'page' ? 'page' : 'target'}.`,
        );
        return;
      }
    }
  }

  private applyShadow(): void {
    const body = this.entries.get('body')?.element;
    if (!body) return;
    const on =
      this.resolved.stickyHeader && this.resolved.stickyHeaderShadow && body.scrollTop > 0;
    body.classList.toggle('war-calendar__body--scrolled', on);
    for (const cell of body.querySelectorAll<HTMLElement>('[data-colhead]')) {
      if (on) cell.style.setProperty('box-shadow', SHADOW);
      else cell.style.removeProperty('box-shadow');
    }
  }

  // ---- scrolling -----------------------------------------------------

  private behavior(requested: ScrollToOptions['behavior']): 'auto' | 'smooth' | 'instant' {
    const behavior = requested ?? 'auto';
    if (behavior !== 'smooth') return behavior;
    const win = this.el.ownerDocument.defaultView;
    return win?.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  }

  /** Content-space scroll offset of a time, so the slot sits just below the sticky header. */
  private offsetForTime(minutes: number): number | null {
    const body = this.entries.get('body')?.element;
    if (!body) return null;
    const inset = this.resolved.stickyHeader ? 0 : this.columnsHeight();
    const offset = timeToOffset(minutes, this.geometry) + inset;
    if (this.getScrollElement() === body) return offset;
    // Auto sizing: the page scrolls, so aim relative to the first slot row.
    const scroller = this.getScrollElement();
    const origin = body.querySelector<HTMLElement>('.war-calendar__slot-row');
    if (!scroller || !origin) return null;
    const pinned = this.resolved.stickyRegions.includes('columns') ? this.columnsHeight() : 0;
    return scroller.scrollTop + origin.getBoundingClientRect().top + offset - inset - pinned;
  }

  private snapshotScroll(geometry: SlotGeometry): ScrollSnapshot | undefined {
    const body = this.entries.get('body')?.element;
    if (!body) return undefined;
    const inset = this.resolved.stickyHeader ? 0 : this.columnsHeight();
    return {
      top: body.scrollTop,
      time: offsetToTime(body.scrollTop - inset, geometry),
      timeGrid: body.querySelector('.war-calendar__timegrid') !== null,
      geometry,
    };
  }

  private restoreScroll(previous: ScrollSnapshot | undefined): void {
    const body = this.entries.get('body')?.element;
    if (!body) return;
    const initial = parseTime(this.resolved.initialScrollTime);
    const timeGrid = body.querySelector('.war-calendar__timegrid') !== null;
    const inset = this.resolved.stickyHeader ? 0 : this.columnsHeight();
    let top = 0;
    if (timeGrid) {
      if (previous?.timeGrid) {
        top = preservedOffset(
          this.resolved.scrollPreservation,
          previous,
          this.geometry,
          initial,
        );
        if (this.resolved.scrollPreservation !== 'pixel') top += inset;
      } else {
        top = (initial === null ? 0 : timeToOffset(initial, this.geometry)) + inset;
      }
    }
    body.scrollTop = top;
    this.applyShadow();
  }

  private readonly onScroll = (event: Event): void => {
    const body = event.currentTarget as HTMLElement;
    this.applyShadow();
    if (this.scrollFrame) return;
    this.scrollFrame = this.raf(() => {
      this.scrollFrame = undefined;
      const inset = this.resolved.stickyHeader ? 0 : this.columnsHeight();
      const timeGrid = body.querySelector('.war-calendar__timegrid') !== null;
      const range = timeGrid
        ? visibleRange(body.scrollTop, body.clientHeight, this.geometry, inset)
        : null;
      this.emit('scroll', {
        top: body.scrollTop,
        left: body.scrollLeft,
        range: range ? { start: formatTime(range.start), end: formatTime(range.end) } : null,
      });
    });
  };

  // ---- layout --------------------------------------------------------

  private isShown(region: RegionName): boolean {
    const o = this.resolved;
    switch (region) {
      case 'header':
        return o.showHeader;
      case 'toolbar':
        return o.showToolbar;
      case 'footer':
        return o.showFooter;
      default:
        return true;
    }
  }

  private contentFor(region: RegionName): RegionContent | null {
    const o = this.resolved;
    switch (region) {
      case 'header':
        return o.headerContent;
      case 'toolbar':
        return o.toolbarContent;
      case 'footer':
        return o.footerContent;
      default:
        return null;
    }
  }

  private inputsFor(region: RegionName): unknown[] {
    const o = this.resolved;
    const inputs: unknown[] = [o.renderRegion, this.contentFor(region)];
    const period = `${o.view}:${isoDate(this.viewDate)}`;
    if (region === 'header') inputs.push(o.headingLevel, period);
    if (region === 'footer' && o.footerToolbar) inputs.push(period, o.footerToolbar, o.toolbarButtons, o.toolbarViews, o.viewSwitcher, o.toolbarSlots, o.titleFormat, o.minDate, o.maxDate, o.periodView, o.now, this.toolbarVersion);
    if (region === 'toolbar' && o.toolbarLayout) inputs.push(period, o.toolbarLayout, o.toolbarLayouts, o.toolbarButtons, o.toolbarViews, o.viewSwitcher, o.toolbarSlots, this.direction(), o.titleAction, o.yearRange, o.monthSelectFormat, o.titleFormat, o.minDate, o.maxDate, o.periodView, this.activeBreakpoint, o.now, this.toolbarVersion);
    if (region === 'body') {
      inputs.push(
        period,
        o.fixedWeeks,
        o.slotMinutes,
        o.slotHeight,
        o.density,
        o.weeksMode,
        o.firstDay,
        o.locale,
        o.dayHeaderFormat,
        o.showAdjacentDays,
        o.adjacentDaysStyle,
        o.weekendDays,
        o.highlightPast,
        o.now,
        o.weekNumbers,
        o.weekNumberRule,
        o.weekNumberCalculation,
        o.weekNumberFormat,
        o.hiddenDays,
        o.weekendsVisible,
        this.eventVersion,
        o.maxEventsPerDay,
        o.overflowMode,
        o.dayCellContent,
        o.dayCellClassNames,
        o.dayCellStyle,
        o.eventContent,
        o.eventCollision,
        o.maxEventColumns,
        o.eventMinHeight,
        o.allDaySlot,
        o.allDayMaxRows,
        o.nowIndicator,
        o.autoContrastText,
        o.eventTimeFormat,
        o.eventIcon,
        o.eventBadges,
        o.eventAriaLabel,
        o.eventDidMount,
        o.privateEventLabel,
        o.cancelledEvents,
        o.eventOrder,
        this.focusIso,
        o.periodView,
        o.fiscalYearStartMonth,
        o.agendaGroupBy,
        o.agendaDays,
        o.heatmap,
        o.secondaryTimeZones,
        o.yearColumns,
        o.multiMonthCount,
        o.multiWeekCount,
        o.weekendsVisible,
        o.firstDay,
        o.miniWeekNumbers,
        o.miniAdjacentDays,
        o.miniFixedRows,
        o.agendaEmptyContent,
        o.agendaEventContent,
        o.agendaGroupContent,
        o.agendaExpandable,
        o.agendaMarkToday,
        o.agendaStickyHeaders,
        o.agendaHour12,
        o.resources,
        o.resourceFilter,
        o.resourceGroupBy,
        o.resourceVirtual,
        o.resourceLayout,
        o.resourceSort,
        o.resourcePaneWidth,
        o.resourceLabelContent,
        o.resourceColumns,
        o.resourceZoom,
        o.miniDayContent,
        o.miniHeaderContent,
        o.multiMonthLayout,
        o.agendaDetailLoader,
        o.agendaState,
        o.agendaRowLimit,
        o.agendaDirection,
        o.resourceBackgroundEvents,
        o.resourceColumnMode,
        o.resourcesSource,
        this.fetchedResources,
        o.pickerMode,
        o.pickerMonths,
        o.pickerMin,
        o.pickerMax,
        o.pickerDisabled,
        o.pickerMinDays,
        o.pickerMaxDays,
        this.agendaVersion,
        ...extraInputs(o),
        o.compact === 'auto' ? this.activeBreakpoint : null,
      );
    }
    return inputs;
  }

  private layout(): void {
    const root = this.root;
    if (!root) return;
    this.passes += 1;
    root.setAttribute('aria-label', this.resolved.label);
    this.store.setRange(this.visibleEventRange());
    const active = root.ownerDocument.activeElement;
    const present: HTMLElement[] = [];
    const changes: WarCalendarEventMap['regionvisibilitychange'][] = [];
    let lost: { announcement: string | undefined } | undefined;
    let snapshot: ScrollSnapshot | undefined;
    let focusKey: { date?: string; time?: string } | undefined;
    let bodyRebuilt = false;

    const key = `${this.resolved.view}:${isoDate(this.viewDate)}`;
    const view = this.resolved.view;
    const oldGeometry = this.geometry;
    this.geometry = {
      slotMinutes: this.resolved.slotMinutes,
      slotHeight: Math.round(this.resolved.slotHeight * DENSITY_SCALE[this.resolved.density]),
      origin: slotWindow(this.resolved, this.resolved.slotMinutes).min,
    };

    for (const region of REGIONS) {
      const previous = this.entries.get(region);
      let element: HTMLElement | null;
      if (!this.isShown(region)) {
        this.entries.delete(region);
        element = null;
      } else {
        const inputs = this.inputsFor(region);
        if (previous && sameInputs(previous.inputs, inputs)) {
          element = previous.element;
        } else {
          if (region === 'body' && previous?.element) {
            snapshot = this.snapshotScroll(oldGeometry);
            if (active && previous.element.contains(active)) {
              const cell = (active as HTMLElement).closest<HTMLElement>('[data-date]');
              if (cell) focusKey = { date: cell.dataset.date, time: cell.dataset.time };
            }
          }
          element = this.build(region);
          this.entries.set(region, { inputs, element });
          if (region === 'body') bodyRebuilt = true;
        }
      }
      const before = previous?.element ?? null;
      if (before && before !== element) {
        if (active && before.contains(active)) {
          const name = region.charAt(0).toUpperCase() + region.slice(1);
          lost = { announcement: element ? undefined : `${name} region hidden` };
        }
        before.querySelectorAll<HTMLElement>('.war-calendar__grid').forEach(unmountSlotLanes);
        before.remove();
      }
      if (element) {
        present.push(element);
        if (region === 'toolbar') {
          element.setAttribute('aria-label', this.resolved.toolbarLabel);
        }
        if (region === 'footer' && this.resolved.footerToolbar) element.setAttribute('aria-label', this.resolved.footerToolbarLabel);
      }
      const visible = element !== null;
      const was = this.applied.get(region);
      if (was !== undefined && was !== visible) changes.push({ region, visible });
      this.applied.set(region, visible);
    }

    present.forEach((element, index) => {
      const at = root.children[index] ?? null;
      if (at !== element) root.insertBefore(element, at);
    });

    if (bodyRebuilt) {
      this.entries
        .get('body')
        ?.element?.querySelectorAll<HTMLElement>('.war-calendar__grid')
        .forEach((grid) => mountSlotLanes(grid, this.resolved));
      const first = snapshot === undefined;
      this.pendingScroll = () => {
        this.restoreScroll(first ? undefined : snapshot);
        if (focusKey?.date) {
          const time = focusKey.time ? `[data-time="${focusKey.time}"]` : '';
          this.entries
            .get('body')
            ?.element?.querySelector<HTMLElement>(`[data-date="${focusKey.date}"]${time}`)
            ?.focus();
        }
      };
    }
    if (lost) this.recoverFocus(lost.announcement);
    for (const change of changes) this.emit('regionvisibilitychange', change);
    if (this.viewKey !== undefined && this.viewKey !== key) {
      this.emit('viewchange', { view: view, date: new Date(this.viewDate) });
      if (this.live) this.live.textContent = this.title();
    }
    this.viewKey = key;
    if (bodyRebuilt) {
      this.refitEvents();
      annotateGrid(root, undefined);
      this.interactions.refresh();
    }
    this.emitDatesSet();
    this.scheduleMidnight();
  }

  /** Selects a date or time range and emits `select`. */
  select(start: Date, end: Date, allDay = false): boolean {
    return this.alive() ? this.interactions.select(start, end, allDay) : false;
  }

  unselect(): void {
    if (this.alive()) this.interactions.unselect();
  }

  getSelection(): SelectionRange | null {
    return this.interactions.getSelection();
  }

  /** Opens the editor for an existing event (`{ id }`, details or edit mode) or a new one (`{ start }`). */
  openEditor(target: EditorTarget): boolean {
    return this.alive() ? this.editor.open(target) : false;
  }

  closeEditor(): void {
    if (this.alive()) this.editor.close();
  }

  /** Reverts the most recent drag, resize or keyboard move. */
  undoEdit(): boolean {
    return this.alive() ? this.interactions.undo() : false;
  }

  /** Re-measures the month cells and re-applies the `'auto'` event limit. */
  private refitEvents(): void {
    if (this.resolved.view !== 'month' || this.resolved.maxEventsPerDay !== 'auto') return;
    const table = this.entries.get('body')?.element?.querySelector<HTMLTableElement>('table');
    if (table) refitMonthOverflow(table, measureLaneLimit(table));
  }

  private normalizeSettings(): NormalizeSettings {
    const o = this.resolved;
    return {
      defaultAllDay: o.defaultAllDay,
      defaultTimedEventDuration: parseDuration(o.defaultTimedEventDuration) ?? 3_600_000,
      defaultAllDayEventDuration: o.defaultAllDayEventDuration,
      forceEventDuration: o.forceEventDuration,
      timeZone: o.timeZone === 'UTC' ? 'UTC' : 'local',
      eventDataTransform: o.eventDataTransform,
      dateParser: o.dateParser,
    };
  }

  /** The dates the current view shows, including adjacent-month days. */
  private visibleEventRange(): EventRange {
    const d = this.viewDate;
    if (this.resolved.periodView) {
      return calendarPeriodRange(this.resolved.periodView, d, this.fiscal(), this.resolved.agendaDays, this.monthsCount(), resolveFirstDay(this.resolved.firstDay, resolveLocale(this.resolved.locale)));
    }
    const view = this.resolved.view;
    if (view === 'month') {
      return monthRange(d, this.monthSettings(), this.weeksFixed());
    }
    if (view === 'day') {
      return { start: new Date(d.getFullYear(), d.getMonth(), d.getDate()), end: new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1) };
    }
    const days = viewDays(d, 'week', this.dayLayout());
    const first = days[0] as Date;
    const last = days[days.length - 1] as Date;
    return { start: first, end: new Date(last.getFullYear(), last.getMonth(), last.getDate() + 1) };
  }

  /** Pushes event options into the store when they changed. */
  private syncStore(): void {
    const o = this.resolved;
    this.store.configure({ dedupe: o.dedupeEvents, cache: o.cacheFetches });
    const key = JSON.stringify([
      o.defaultAllDay,
      o.defaultTimedEventDuration,
      o.defaultAllDayEventDuration,
      o.forceEventDuration,
      o.timeZone === 'UTC' ? 'UTC' : 'local',
    ]);
    const fns = [o.eventDataTransform, o.dateParser];
    const settingsChanged = key !== this.eventSettingsKey || fns.some((f, i) => f !== this.eventFns[i]);
    this.eventSettingsKey = key;
    this.eventFns = fns;
    if (o.events !== this.eventInline || settingsChanged) {
      this.eventInline = o.events;
      this.store.renormalize(o.events);
    }
    if (o.eventSources !== this.eventSourcesSeen) {
      this.eventSourcesSeen = o.eventSources;
      this.store.setSources(o.eventSources);
    }
  }
  private eventFns: unknown[] = [];

  /** Events overlapping the visible range (or `range`), normalized, recurrences expanded. */
  getEvents(range?: EventRange): EventApi[] {
    return this.store.getEvents(range ?? this.visibleEventRange());
  }
  /** The events that clash in `range`; without it, among every event held, a recurring series only in the visible range. */
  async checkConflicts(range?: EventRange): Promise<import('./conflict-layer.js').CalendarDetectedConflict[]> {
    return (await import('./conflict-host.js')).getCheckedConflicts(this.rules.host, range);
  }
  /** Load of a resource between two dates against its `capacity`, from the events of that range. */
  async getResourceLoad(resourceId: string, start: Date, end: Date): Promise<import('./conflicts.js').CalendarResourceLoad> {
    return (await import('./conflict-host.js')).getCheckedLoad(this.rules.host, resourceId, start, end);
  }
  /** Marks the drawn conflicts and reports them when the set changes; the rules load on first use. */
  private async syncConflicts(): Promise<void> {
    if (!this.resolved.conflictDetection?.enabled && !this.conflictKey) return;
    const rules = await import('./conflict-host.js');
    if (!this.destroyed) this.conflictKey = rules.syncHostConflicts(this.rules.host, this.conflictKey);
  }
  /** Whether `lockMode` holds the event. */
  isEventLocked(id: string | number): boolean {
    return this.rules.isEventLocked(String(id));
  }
  /** Adds a rule, or replaces the one with its id. */
  addConstraint(constraint: import('./rule-types.js').CalendarConstraint): void {
    this.setOptions({ constraints: [...(this.resolved.constraints ?? []).filter((c) => c.id !== constraint.id), constraint] });
  }
  removeConstraint(id: string): void {
    this.setOptions({ constraints: (this.resolved.constraints ?? []).filter((c) => c.id !== id) });
  }
  /** Free slots that pass every rule; download the query on first use (CALE-A15-F19). */
  async getAvailableSlots(query: import('./rule-types.js').CalendarSlotQuery): Promise<import('./rule-types.js').CalendarSlot[]> {
    return (await import('./slot-query.js')).getFreeSlots(this.rules, query);
  }
  /** Highlights slots on the grid and focuses one of them. */
  async showSlots(slots: readonly import('./rule-types.js').CalendarSlot[], focused?: import('./rule-types.js').CalendarSlot): Promise<void> {
    (await import('./slot-marks.js')).renderSlots(this.rules.host, slots, focused);
  }
  private getShownEvent(event: EventApi): EventApi {
    return this.projectEvents([event])[0] ?? event;
  }
  private handleHostFire(type: string, detail: unknown): boolean {
    if (!this.rules.handleFire(type, detail as Record<string, unknown>)) return false;
    return !(this.emitter as unknown as Emitter<Record<string, unknown>>).emit(type, detail).cancelled;
  }
  getEventById(id: string | number): EventApi | null {
    return this.store.getEventById(String(id));
  }
  addEvent(input: EventInput): EventApi | null {
    return this.rules.isLoadRefused(input, null, 'loadField' in this.baseInput) ? null : this.store.addEvent(input);
  }
  /** A locked event is left as it is unless `force` is given. */
  updateEvent(id: string | number, patch: Partial<EventInput>, { force = false } = {}): EventApi | null {
    return (!force && this.rules.isProtected(String(id), patch)) || this.rules.isLoadRefused(patch, String(id), 'loadField' in this.baseInput) ? null : this.store.updateEvent(String(id), patch);
  }
  removeEvent(id: string | number, { force = false } = {}): boolean {
    return !force && this.rules.isProtected(String(id), null) ? false : this.store.removeEvent(String(id));
  }
  addEventSource(source: EventSourceInput): string {
    return this.store.addSource(source);
  }
  removeEventSource(id: string): boolean {
    return this.store.removeSource(id);
  }
  getEventSourceIds(): string[] {
    return this.store.getSourceIds();
  }
  setEventSourceVisible(id: string, visible: boolean): void {
    this.store.setSourceVisible(id, visible);
  }
  refetchEvents(sourceId?: string): void {
    this.store.refetch(sourceId);
  }
  get isLoadingEvents(): boolean {
    return this.store.isLoading();
  }

  private readonly projected = new WeakMap<EventApi, EventApi>();

  /**
   * With `timeZone: 'UTC'` the grid buckets by local fields, so events are
   * projected to the local Date that shows the UTC wall clock. Handlers get
   * the original event back.
   */
  private projectEvents(events: readonly EventApi[]): EventApi[] {
    const zone = this.resolved.timeZone;
    let list = [...events];
    if (this.resolved.cancelledEvents === 'hide') list = list.filter((e) => e.extendedProps['status'] !== 'cancelled');
    if (this.resolved.eventOrder) list.sort(this.resolved.eventOrder);
    if (zone === 'local') return list;
    const wall =
      zone === 'UTC'
        ? (d: Date): Date =>
            new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), d.getUTCHours(), d.getUTCMinutes(), d.getUTCSeconds(), d.getUTCMilliseconds())
        : calendarZoneWall(zone);
    return list.map((e) => {
      const shown: EventApi = { ...e, start: wall(e.start), end: e.end ? wall(e.end) : null, renderEnd: wall(e.renderEnd) };
      this.projected.set(shown, e);
      return shown;
    });
  }

  private eventView(): EventViewOptions {
    const o = this.resolved;
    return {
      events: this.projectEvents(this.store.getEvents(this.visibleEventRange())),
      autoContrastText: o.autoContrastText,
      maxEventsPerDay: o.maxEventsPerDay,
      overflowMode: o.overflowMode,
      dayCellContent: o.dayCellContent,
      dayCellClassNames: o.dayCellClassNames,
      dayCellStyle: o.dayCellStyle,
      eventContent: o.eventContent,
      onEventClick: (shown, element) => {
        const event = this.projected.get(shown) ?? shown;
        o.eventClick?.(event, element);
        this.emit('eventclick', { event, element });
        if (o.editor) this.editor.open({ id: event.id });
      },
      collision: o.eventCollision,
      maxColumns: o.maxEventColumns,
      eventMinHeight: o.eventMinHeight,
      allDaySlot: o.allDaySlot,
      allDayMaxRows: o.allDayMaxRows,
      nowIndicator: o.nowIndicator,
      nowIndicatorContent: o.nowIndicatorContent,
      eventClassNames: o.eventClassNames,
      eventStyle: o.eventStyle,
      eventOrderFn: o.eventOrder,
      eventTimeFormat: o.eventTimeFormat,
      eventIcon: o.eventIcon,
      eventBadges: o.eventBadges,
      eventAriaLabel: o.eventAriaLabel,
      eventDidMount: o.eventDidMount,
      privateLabel: o.privateEventLabel,
      cancelledDisplay: o.cancelledEvents,
      now: new Date(),
      locale: undefined,
    };
  }

  private emitDatesSet(): void {
    void this.syncConflicts(); // runs after every layout, so the marks follow what is drawn
    void this.rules.load();
    if (this.resolved.view !== 'month') return;
    const { start, end } = monthRange(
      this.viewDate,
      this.monthSettings(),
      this.weeksFixed(),
    );
    const range = `${isoDate(start)}|${isoDate(end)}`;
    if (range === this.datesKey) return;
    this.datesKey = range;
    this.emit('datesset', {
      start,
      end,
      month: new Date(this.viewDate.getFullYear(), this.viewDate.getMonth(), 1),
    });
  }

  /** Re-renders at the next local midnight so the today class moves without a reload. */
  private scheduleMidnight(): void {
    this.midnight?.cancel();
    const now = resolveNow(this.resolved.now);
    if (this.resolved.now !== null && typeof this.resolved.now !== 'function')
      return;
    const next = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + 1,
    ).getTime();
    this.midnight = this.delay(Math.max(1000, next - now.getTime()), () => {
      this.refresh();
      this.scheduleMidnight();
    });
  }

  private recoverFocus(announcement: string | undefined): void {
    const body = this.entries.get('body')?.element;
    if (!body) return;
    let target = body.querySelector<HTMLElement>(FOCUSABLE);
    if (!target) {
      body.tabIndex = -1;
      target = body;
    }
    target.focus();
    if (announcement && this.live) this.live.textContent = announcement;
  }

  private direction(): 'ltr' | 'rtl' {
    const o = this.resolved.direction;
    if (o !== 'auto') return o;
    const attr = this.el.closest('[dir]')?.getAttribute('dir')?.toLowerCase();
    const fallback = this.el.ownerDocument.documentElement.getAttribute('dir')?.toLowerCase();
    const declared = attr === 'ltr' || attr === 'rtl' ? attr : fallback === 'ltr' || fallback === 'rtl' ? fallback : null;
    if (declared) return declared;
    const lang = (this.resolved.locale ?? '').toLowerCase().split('-')[0] ?? '';
    return ['ar', 'he', 'fa', 'ur', 'ps', 'sd', 'ug', 'yi', 'dv'].includes(lang) ? 'rtl' : 'ltr';
  }

  private applyDirection(root: HTMLElement): void {
    const dir = this.direction();
    if (root.getAttribute('dir') !== dir) root.setAttribute('dir', dir);
  }

  /** Density, theme class and the --war-cal-* custom property fallbacks. No re-render. */
  private applyTheme(root: HTMLElement): void {
    const o = this.resolved;
    root.dataset.density = o.density;
    if (this.themeClass !== o.themeClass) {
      if (this.themeClass) root.classList.remove(this.themeClass);
      if (o.themeClass) root.classList.add(o.themeClass);
      this.themeClass = o.themeClass;
    }
    root.dataset.theme = o.theme;
    root.style.setProperty('color-scheme', o.theme === 'dark' ? 'dark' : o.theme === 'light' ? 'light' : 'light dark');
    for (const name of this.appliedTokens) if (!(name in o.tokens)) root.style.removeProperty(`--war-cal-${name}`);
    for (const [name, value] of Object.entries(o.tokens)) root.style.setProperty(`--war-cal-${name}`, value);
    this.appliedTokens = Object.keys(o.tokens);
    root.style.setProperty('background', 'var(--war-cal-body-bg, Canvas)');
    root.style.setProperty('color', 'var(--war-cal-fg, CanvasText)');
    root.style.setProperty('border-radius', 'var(--war-cal-radius, 0)');
    const padding = `var(--war-cal-region-padding, ${DENSITY_PADDING[o.density]})`;
    for (const name of ['header', 'toolbar', 'footer'] as const) {
      const el = this.entries.get(name)?.element;
      if (!el) continue;
      el.style.setProperty('padding', padding);
      el.style.setProperty('background', `var(--war-cal-${name}-bg, Canvas)`);
      if (name === 'toolbar') {
        el.style.setProperty('display', this.printing && o.printHideToolbar ? 'none' : '');
      }
    }
  }

  /** Expands the body to its full height with no scrollbars, for printing. */
  enterPrintLayout(): void {
    if (!this.alive() || !this.root || this.printing) return;
    const body = this.entries.get('body')?.element;
    this.printSaved = { top: body?.scrollTop ?? 0, left: body?.scrollLeft ?? 0 };
    this.emitter.emit('beforeprint', {});
    this.printing = true;
    this.updateSize();
  }

  /** Restores the sizing and scroll position from before `enterPrintLayout()`. */
  exitPrintLayout(): void {
    if (!this.alive() || !this.root || !this.printing) return;
    this.printing = false;
    this.updateSize();
    const body = this.entries.get('body')?.element;
    const saved = this.printSaved;
    if (body && saved) {
      body.scrollTop = saved.top;
      body.scrollLeft = saved.left;
    }
    this.emitter.emit('afterprint', {});
  }

  getLayoutReport(): LayoutReport {
    const rect = (el: Element | null | undefined) => {
      const r = el?.getBoundingClientRect();
      return { width: r?.width ?? 0, height: r?.height ?? 0 };
    };
    const regions: Record<string, number> = {};
    for (const [name, entry] of this.entries) regions[name] = entry.element?.offsetHeight ?? 0;
    return buildLayoutReport({
      sizing: this.resolved.sizing,
      breakpoint: this.activeBp,
      root: rect(this.root),
      parent: rect(this.el),
      regions,
      hidden: this.deferred,
    });
  }

  private syncDebug(): void {
    const root = this.root;
    if (!root) return;
    if (!this.resolved.debugLayout) {
      this.debug?.dispose();
      this.debug = undefined;
      return;
    }
    const factory = WarCalendar.debugFactory;
    if (!factory) {
      this.warnOnce('WarCalendar: debugLayout needs enableLayoutDebug() from the layout-debug module.');
      return;
    }
    this.debug ??= factory(root);
    this.debug.update(this.getLayoutReport());
  }

  private report(region: RegionName | undefined, error: unknown): void {
    if (!this.emit('error', { region, error })) console.error(error);
  }

  private build(region: RegionName): HTMLElement | null {
    const doc = this.el.ownerDocument;
    const element = doc.createElement('div');
    element.className = `war-calendar__${region}`;
    element.dataset.region = region;
    if (region !== 'body') element.style.setProperty('flex', 'none');

    let replacement: RegionContent | null | undefined;
    const renderer = this.resolved.renderRegion;
    if (renderer) {
      try {
        replacement = renderer({ region, calendar: this });
      } catch (error) {
        this.report(region, error);
        replacement = undefined;
      }
    }
    if (replacement === null) {
      if (region !== 'body') return null;
      console.warn('WarCalendar: the body region cannot be hidden by renderRegion.');
      replacement = undefined;
    }

    if (replacement !== undefined) element.append(replacement);
    else if (region === 'header') element.append(this.defaultTitle(doc));
    else if (region === 'toolbar' && this.resolved.toolbarLayout) element.append(this.toolbarContent(doc));
    else if (region === 'footer' && this.resolved.footerToolbar) element.append(this.toolbarContent(doc, true));
    else if (region === 'body') element.append(this.view(doc));

    const injected = this.contentFor(region);
    if (injected !== null) element.append(injected);

    if (region === 'toolbar' || (region === 'footer' && this.resolved.footerToolbar)) {
      element.setAttribute('role', 'toolbar');
      element.addEventListener('keydown', this.onToolbarKeydown);
    }
    if (region === 'body') {
      const live = doc.createElement('div');
      live.setAttribute('aria-live', 'polite');
      live.id = `${this.id}-live`;
      live.style.cssText = VISUALLY_HIDDEN;
      element.append(live);
      this.live = live;
      element.addEventListener('scroll', this.onScroll);
      element.addEventListener('click', this.onBodyClick);
      element.addEventListener('mouseover', this.onBodyHover);
      element.addEventListener('keydown', this.onBodyKeydown);
      element.addEventListener('focusin', this.onBodyFocus);
    }
    return element;
  }

  private fiscal(): { fiscalYearStartMonth: number } {
    return { fiscalYearStartMonth: this.resolved.fiscalYearStartMonth };
  }

  private title(): string {
    if (this.resolved.periodView) {
      return calendarPeriodTitle({
        view: this.resolved.periodView,
        date: this.viewDate,
        locale: this.localeTag(),
        fiscal: this.fiscal(),
        agendaDays: this.resolved.agendaDays,
        months: this.monthsCount(),
        firstDay: resolveFirstDay(this.resolved.firstDay, resolveLocale(this.resolved.locale)),
      });
    }
    return viewTitle(this.resolved.view, this.viewDate, this.localeTag(), this.dayLayout());
  }

  private defaultTitle(doc: Document): HTMLElement {
    const heading = doc.createElement(`h${this.resolved.headingLevel}`);
    heading.className = 'war-calendar__title';
    heading.id = `${this.id}-title`;
    heading.textContent = this.title();
    return heading;
  }

  private localeTag(): string | undefined {
    return this.resolved.locale === null
      ? undefined
      : resolveLocale(this.resolved.locale);
  }

  private monthSettings(): import('./views.js').MonthContext {
    const o = this.resolved;
    const locale = resolveLocale(o.locale);
    const firstDay = resolveFirstDay(o.firstDay, locale);
    const rule = o.weekNumberRule;
    return {
      firstDay,
      locale: this.localeTag(),
      headerFormat: typeof o.dayHeaderFormat === 'string' ? o.dayHeaderFormat : 'short',
      showAdjacent: o.showAdjacentDays,
      dimmed: o.adjacentDaysStyle === 'dimmed',
      weekendDays: o.weekendDays,
      highlightPast: o.highlightPast,
      weekNumbers: o.weekNumbers
        ? {
            rule,
            custom: o.weekNumberCalculation,
            prefix: o.weekNumberFormat,
            locale,
            firstDay,
          }
        : null,
      hidden: effectiveHidden(o.hiddenDays, o.weekendsVisible, o.weekendDays),
      focusIso: this.focusIso,
    };
  }

  private weeksFixed(): boolean {
    const o = this.resolved;
    return o.weeksMode === null ? o.fixedWeeks : o.weeksMode === 'fixed';
  }

  private view(doc: Document): HTMLElement {
    const o = this.resolved;
    if (o.periodView) {
      return buildPeriodView(doc, {
        view: o.periodView,
        date: this.viewDate,
        today: resolveNow(o.now),
        events: this.store.getEvents(this.visibleEventRange()),
        locale: this.localeTag(),
        firstDay: resolveFirstDay(o.firstDay, resolveLocale(o.locale)),
        fiscal: this.fiscal(),
        heatmap: o.heatmap,
        agendaGroupBy: o.agendaGroupBy,
        agendaDays: o.agendaDays,
        id: this.id,
        columns: o.yearColumns,
        months: this.monthsCount(),
        weekends: o.weekendsVisible,
        weekNumbers: o.miniWeekNumbers,
        adjacentDays: o.miniAdjacentDays,
        fixedRows: o.miniFixedRows,
        emptyContent: o.agendaEmptyContent,
        eventContent: o.agendaEventContent,
        groupContent: o.agendaGroupContent,
        expandable: o.agendaExpandable,
        expanded: this.agendaExpanded,
        selected: this.agendaSelected,
        markToday: o.agendaMarkToday,
        stickyHeaders: o.agendaStickyHeaders,
        resourceFilter: o.resourceFilter,
        resourceGroupBy: o.resourceGroupBy,
        virtual: o.resourceVirtual,
        resourceSort: o.resourceSort,
        paneWidth: o.resourcePaneWidth,
        labelContent: o.resourceLabelContent,
        resourceColumns: o.resourceColumns,
        zoom: o.resourceZoom,
        miniDayContent: o.miniDayContent,
        miniHeaderContent: o.miniHeaderContent,
        layout2: o.multiMonthLayout,
        detailLoader: o.agendaDetailLoader,
        details: this.agendaDetails,
        agendaState: o.agendaState,
        rowLimit: o.agendaRowLimit === null ? null : o.agendaRowLimit + this.agendaExtra,
        direction: o.agendaDirection,
        backgroundEvents: o.resourceBackgroundEvents,
        columnMode: o.resourceColumnMode,
        columnDays: o.resourceZoom === 'week' ? 7 : 1,
        resources: o.resources.length > 0 ? o.resources : this.fetchedResources,
        layout: o.resourceLayout,
        collapsed: this.resourcesCollapsed,
        ...(o.periodView === 'picker' ? { picker: this.pickerView() } : {}),
        hour12: o.agendaHour12,
      });
    }
    return buildView(doc, {
      view: o.view,
      date: this.viewDate,
      today: resolveNow(o.now),
      fixedWeeks: this.weeksFixed(),
      month: this.monthSettings(),
      slotMinutes: o.slotMinutes,
      slotHeight: this.geometry.slotHeight,
      title: this.title(),
      id: this.id,
      eventView: this.eventView(),
      extra: {
        options: this.resolved,
        compact: this.resolved.compact === 'auto' ? this.activeBreakpoint === 'xs' : this.resolved.compact,
        onNavLink: (date) => {
          this.viewDate = date;
          this.setView('day');
        },
      },
    });
  }

  private cellOf(event: Event): HTMLElement | null {
    const cell = (event.target as HTMLElement | null)?.closest<HTMLElement>(
      'td[data-date]',
    );
    return cell && cell.closest('.war-calendar__grid') ? cell : null;
  }

  /** Emits `dateclick` for a time-grid slot; the date carries the slot's start time. */
  private emitSlotClick(event: MouseEvent | KeyboardEvent): boolean {
    const slot = (event.target as HTMLElement | null)?.closest<HTMLElement>('.war-calendar__slot[data-date]');
    const iso = slot?.dataset.date;
    if (!slot || !iso || slot.dataset.disabled !== undefined) return false;
    const [y, m, d] = iso.split('-').map(Number) as [number, number, number];
    const minutes = Number(slot.dataset.minutes ?? 0);
    this.emit('dateclick', {
      date: new Date(y, m - 1, d, Math.floor(minutes / 60), minutes % 60),
      iso,
      adjacent: false,
      originalEvent: event,
    });
    return true;
  }

  /** Applies `adjacentDayClickAction` / `weekNumberAction` after the matching event fired. */
  private applyDayAction(cell: HTMLElement, iso: string): void {
    const [y, m, d] = iso.split('-').map(Number) as [number, number, number];
    if (!cell.classList.contains('war-cal-day--other-month')) return;
    const action = this.resolved.adjacentDayClickAction;
    if (action === 'navigate') this.gotoDate(new Date(y, m - 1, d));
    else if (action === 'select')
      this.select(new Date(y, m - 1, d), new Date(y, m - 1, d + 1), true);
  }

  private weekNumberClick(th: HTMLElement, event: Event): void {
    const row = th.closest('tr');
    const days = [...(row?.querySelectorAll<HTMLElement>('td[data-date]') ?? [])];
    const first = days[0]?.dataset.date;
    const last = days[days.length - 1]?.dataset.date;
    if (!first || !last) return;
    const parse = (iso: string) => {
      const [y, m, d] = iso.split('-').map(Number) as [number, number, number];
      return new Date(y, m - 1, d);
    };
    const start = parse(first);
    const end = parse(last);
    const text = th.textContent ?? '';
    this.emit('weeknumberclick', {
      start,
      end,
      week: Number(text.replace(/\D+/g, '')) || 0,
      originalEvent: event,
    });
    const action = this.resolved.weekNumberAction;
    if (action === 'select')
      this.select(start, new Date(end.getFullYear(), end.getMonth(), end.getDate() + 1), true);
    else if (action === 'navigate') {
      this.viewDate = start;
      this.setView('week');
    }
  }

  /** Collapses or expands a resource row of the resource view. */
  toggleResource(id: string, collapsed?: boolean): void {
    if (!this.alive()) return;
    const next = collapsed ?? !this.resourcesCollapsed.has(id);
    if (next) this.resourcesCollapsed.add(id);
    else this.resourcesCollapsed.delete(id);
    this.agendaVersion += 1;
    this.flush();
  }

  private monthsCount(): number {
    if (this.resolved.periodView === 'multiweek') return this.resolved.multiWeekCount;
    return this.resolved.periodView === 'picker' ? this.resolved.pickerMonths : this.resolved.multiMonthCount;
  }

  private pickerBlocked = (date: Date): boolean => {
    const o = this.resolved;
    const iso = calendarPickerIso(date);
    if (o.pickerMin && iso < o.pickerMin) return true;
    if (o.pickerMax && iso > o.pickerMax) return true;
    return Boolean(o.pickerDisabled?.(date));
  };

  private pickerView(): { selected: Set<string>; preview: Set<string>; blocked: (d: Date) => boolean } {
    const selected = new Set(this.pickerPending);
    const preview = new Set<string>();
    if (this.resolved.pickerMode === 'range' && this.pickerAnchor && this.pickerHover) {
      const r = calendarHoverPreview(dateFromIsoPicker(this.pickerAnchor), dateFromIsoPicker(this.pickerHover));
      if (r) for (let d = r.start; d <= r.end; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) preview.add(calendarPickerIso(d));
    }
    return { selected, preview, blocked: this.pickerBlocked };
  }

  private emitPicker(committed: boolean): void {
    const v = [...this.pickerPending].sort();
    const range = this.resolved.pickerMode === 'range' || this.resolved.pickerMode === 'week' ? (v.length >= 2 ? { start: v[0] as string, end: v[v.length - 1] as string } : null) : null;
    this.emit('pickerchange', { mode: this.resolved.pickerMode, value: v, range, committed });
  }

  private pickerAct(iso: string): void {
    const o = this.resolved;
    const date = dateFromIsoPicker(iso);
    if (this.pickerBlocked(date)) return;
    const expand = (a: Date, b: Date): string[] => {
      const r = calendarPickerRange(a, b);
      const out: string[] = [];
      for (let d = r.start; d <= r.end; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) out.push(calendarPickerIso(d));
      return out;
    };
    if (o.pickerMode === 'single') this.pickerPending = [iso];
    else if (o.pickerMode === 'multiple') this.pickerPending = calendarToggleDate(this.pickerPending.map(dateFromIsoPicker), date).map(calendarPickerIso);
    else if (o.pickerMode === 'week') {
      const w = calendarPickerWeek(date, resolveFirstDay(o.firstDay, resolveLocale(o.locale)));
      this.pickerPending = expand(w.start, w.end);
    } else if (!this.pickerAnchor) {
      this.pickerAnchor = iso;
      this.pickerPending = [iso];
    } else {
      const r = calendarPickerRange(dateFromIsoPicker(this.pickerAnchor), date);
      const policy = { ...(o.pickerMinDays ? { minDays: o.pickerMinDays } : {}), ...(o.pickerMaxDays ? { maxDays: o.pickerMaxDays } : {}), isDisabled: this.pickerBlocked, noDisabledInside: true };
      if (calendarRangeError(r, policy)) return;
      this.pickerPending = expand(r.start, r.end);
      this.pickerAnchor = null;
      this.pickerHover = null;
    }
    const done = o.pickerMode !== 'range' || this.pickerAnchor === null;
    if (o.pickerCommit === 'instant' && done) this.pickerCommitted = [...this.pickerPending];
    this.agendaVersion += 1;
    this.flush();
    this.emitPicker(o.pickerCommit === 'instant' && done);
  }

  private pickerClick(event: Event): boolean {
    if (this.resolved.periodView !== 'picker') return false;
    const cell = (event.target as HTMLElement | null)?.closest<HTMLElement>('.war-calendar__mini-day[data-date]');
    if (!cell?.dataset.date) return false;
    this.pickerAct(cell.dataset.date);
    return true;
  }

  private pickerEnter(event: KeyboardEvent): boolean {
    if (this.resolved.periodView !== 'picker') return false;
    if (event.key === 'Escape' && this.resolved.pickerClearable) {
      this.clearPicker();
      return true;
    }
    if (event.key !== 'Enter' && event.key !== ' ') return false;
    return this.pickerClick(event);
  }

  /** Current picker value as `YYYY-MM-DD` strings. */
  getPickerValue(): string[] {
    return [...this.pickerCommitted];
  }

  /** Sets the picker value programmatically (controlled use). */
  setPickerValue(value: readonly string[]): void {
    if (!this.alive()) return;
    this.pickerPending = [...value].sort();
    this.pickerCommitted = [...this.pickerPending];
    this.pickerAnchor = null;
    this.agendaVersion += 1;
    this.flush();
  }

  applyPicker(): void {
    this.pickerCommitted = [...this.pickerPending];
    this.emitPicker(true);
  }

  cancelPicker(): void {
    this.pickerPending = [...this.pickerCommitted];
    this.pickerAnchor = null;
    this.agendaVersion += 1;
    this.flush();
  }

  clearPicker(): void {
    if (!this.alive() || !this.resolved.pickerClearable) return;
    this.pickerPending = [];
    this.pickerCommitted = [];
    this.pickerAnchor = null;
    this.agendaVersion += 1;
    this.flush();
    this.emitPicker(true);
  }

  /** Serialised resource view state (collapsed rows, filter, pane width, zoom). */
  getResourceViewState(): string {
    const o = this.resolved;
    return calendarSerializeViewState({
      collapsed: [...this.resourcesCollapsed],
      query: o.resourceFilter,
      paneWidth: calendarClampPaneWidth(o.resourcePaneWidth),
      zoom: o.resourceZoom,
      scrollTop: 0,
    });
  }

  /** Restores state from `getResourceViewState`; bad input falls back to defaults. */
  setResourceViewState(text: string | null): void {
    if (!this.alive()) return;
    const s = calendarParseViewState(text);
    this.resourcesCollapsed = new Set(s.collapsed);
    this.setOptions({ resourceFilter: s.query, resourcePaneWidth: s.paneWidth, resourceZoom: s.zoom }, { pinned: true });
    this.agendaVersion += 1;
    this.flush();
  }

  /** Loads resources from `resourcesSource` (also call it to refetch). */
  async refetchResources(): Promise<void> {
    const source = this.resolved.resourcesSource;
    if (!this.alive() || !source) return;
    const ticket = ++this.resourceLoad;
    const list = await source();
    if (!this.alive() || ticket !== this.resourceLoad) return;
    this.fetchedResources = [...list];
    this.agendaVersion += 1;
    this.flush();
  }

  /** Scrolls a resource row into view and focuses it. */
  scrollToResource(id: string): boolean {
    const row = this.el.querySelector<HTMLElement>(`.war-calendar__resource-row[data-resource-id="${id}"]`);
    if (!row) return false;
    row.scrollIntoView?.({ block: 'nearest' });
    row.tabIndex = 0;
    row.focus();
    return true;
  }

  /** Clicking a resource lane reports the resource and day (to create an event there). */
  private resourceLaneClick(event: Event): boolean {
    const lane = (event.target as HTMLElement | null)?.closest<HTMLElement>('.war-calendar__resource-lane');
    const row = lane?.closest<HTMLElement>('.war-calendar__resource-row');
    if (!lane || !row?.dataset.resourceId || (event.target as HTMLElement).closest('.war-calendar__resource-event')) return false;
    const start = new Date(this.viewDate.getFullYear(), this.viewDate.getMonth(), this.viewDate.getDate());
    this.emit('resourceselect', { resourceId: row.dataset.resourceId, start, end: new Date(start.getFullYear(), start.getMonth(), start.getDate() + 1) });
    return true;
  }

  /** Moves an event from one resource to another (what a drop between rows does). */
  moveEventToResource(id: string, from: string, to: string): boolean {
    if (!this.alive()) return false;
    const event = this.store.getEventById(id);
    if (!event) return false;
    const next = calendarMoveEventResource(event.resourceIds, from, to);
    if (!this.resolved.resourceAllowOverlap) {
      const others = this.store
        .getEvents({ start: event.start, end: event.renderEnd })
        .filter((e) => e.resourceIds.includes(to))
        .map((e) => ({ id: e.id, start: e.start, end: e.renderEnd }));
      if (!calendarOverlapAllowed({ id: event.id, start: event.start, end: event.renderEnd }, others, { allowOverlap: false })) return false;
    }
    const updated = this.store.updateEvent(id, { resourceIds: next });
    if (updated) this.agendaVersion += 1;
    this.flush();
    return updated !== null;
  }

  /** Up/Down/Home/End move focus between resource rows. */
  private resourceKey(event: KeyboardEvent): boolean {
    const row = (event.target as HTMLElement | null)?.closest<HTMLElement>('.war-calendar__resource-row');
    if (!row) return false;
    const rows = [...this.el.querySelectorAll<HTMLElement>('.war-calendar__resource-row')];
    const at = rows.indexOf(row);
    const id = row.dataset.resourceId ?? '';
    if (event.key === 'ArrowLeft' && row.getAttribute('aria-expanded') === 'true') {
      event.preventDefault();
      this.toggleResource(id, true);
      return true;
    }
    if (event.key === 'ArrowRight' && row.getAttribute('aria-expanded') === 'false') {
      event.preventDefault();
      this.toggleResource(id, false);
      return true;
    }
    const target =
      event.key === 'ArrowDown' ? rows[at + 1]
      : event.key === 'ArrowUp' ? rows[at - 1]
      : event.key === 'Home' ? rows[0]
      : event.key === 'End' ? rows[rows.length - 1]
      : undefined;
    if (!target) return false;
    event.preventDefault();
    rows.forEach((r) => (r.tabIndex = -1));
    target.tabIndex = 0;
    target.focus();
    return true;
  }

  /** Ids of the agenda rows that are expanded. */
  getExpandedEvents(): string[] {
    return [...this.agendaExpanded];
  }

  /** Expands an agenda row; in `single` mode the others collapse. */
  expandEvent(id: string): void {
    if (!this.alive()) return;
    if (this.resolved.agendaExpandable === 'none') return;
    if (this.resolved.agendaExpandable === 'single') this.agendaExpanded.clear();
    this.agendaExpanded.add(id);
    this.agendaVersion += 1;
    this.flush();
    this.loadAgendaDetail(id);
  }

  collapseEvent(id?: string): void {
    if (!this.alive()) return;
    if (id === undefined) this.agendaExpanded.clear();
    else this.agendaExpanded.delete(id);
    this.agendaVersion += 1;
    this.flush();
  }

  /** Agenda row click: select, expand and report; returns true when it handled the event. */
  private agendaRowActivate(event: Event): boolean {
    const row = (event.target as HTMLElement | null)?.closest<HTMLElement>('.war-calendar__agenda-event');
    const id = row?.dataset.eventId;
    if (!row || id === undefined) return false;
    const api = this.store.getEvents(this.visibleEventRange()).find((e) => e.id === id);
    if (api) {
      this.resolved.eventClick?.(api, row);
      this.emit('eventclick', { event: api, element: row });
    }
    this.agendaSelected = new Set([id]);
    if (this.resolved.agendaExpandable !== 'none') {
      if (this.agendaExpanded.has(id)) this.agendaExpanded.delete(id);
      else {
        if (this.resolved.agendaExpandable === 'single') this.agendaExpanded.clear();
        this.agendaExpanded.add(id);
      }
    }
    this.agendaVersion += 1;
    this.flush();
    if (this.agendaExpanded.has(id)) this.loadAgendaDetail(id);
    return true;
  }

  private agendaExtra = 0;

  /** Reveals more agenda rows when `agendaRowLimit` is set. */
  showMoreAgenda(count?: number): void {
    const step = count ?? this.resolved.agendaRowLimit ?? 0;
    this.agendaExtra += step;
    this.agendaVersion += 1;
    this.flush();
  }

  /** Loads the detail text of an expanded agenda row once. */
  private loadAgendaDetail(id: string): void {
    const loader = this.resolved.agendaDetailLoader;
    const api = this.store.getEventById(id);
    if (!loader || !api || this.agendaDetails.has(id)) return;
    const done = (text: string): void => {
      if (!this.alive()) return;
      this.agendaDetails.set(id, text);
      this.agendaVersion += 1;
      this.flush();
    };
    void Promise.resolve(loader(api)).then(done, () => done('Could not load details'));
  }

  /** Buttons inside the agenda: retry and show more. */
  private agendaButton(event: Event): boolean {
    const t = event.target as HTMLElement | null;
    if (t?.closest('.war-calendar__agenda-retry')) {
      this.emit('agendaretry', {});
      return true;
    }
    if (t?.closest('.war-calendar__agenda-more')) {
      this.showMoreAgenda();
      return true;
    }
    return false;
  }

  /** Arrow keys flow across the mini months as one continuous grid. */
  private miniKey(event: KeyboardEvent): boolean {
    const cell = (event.target as HTMLElement | null)?.closest<HTMLElement>('.war-calendar__mini-day[data-date]');
    const iso = cell?.dataset.date;
    if (!cell || !iso) return false;
    const [y, m, d] = iso.split('-').map(Number) as [number, number, number];
    const step: Record<string, [number, number, number]> = {
      ArrowLeft: [0, 0, -1],
      ArrowRight: [0, 0, 1],
      ArrowUp: [0, 0, -7],
      ArrowDown: [0, 0, 7],
      PageUp: [0, -1, 0],
      PageDown: [0, 1, 0],
    };
    const delta = step[event.key];
    if (!delta) return false;
    event.preventDefault();
    const next = new Date(y + delta[0], m - 1 + delta[1], d + delta[2]);
    const key = `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}-${String(next.getDate()).padStart(2, '0')}`;
    const target = this.el.querySelector<HTMLElement>(`.war-calendar__mini-day[data-date="${key}"]`);
    if (!target) return true;
    this.el.querySelectorAll<HTMLElement>('.war-calendar__mini-day').forEach((c) => (c.tabIndex = -1));
    target.tabIndex = 0;
    target.focus();
    return true;
  }

  /** Roving focus across agenda rows. */
  private agendaKey(event: KeyboardEvent): boolean {
    const row = (event.target as HTMLElement | null)?.closest<HTMLElement>('.war-calendar__agenda-event');
    if (!row) return false;
    const rows = [...this.el.querySelectorAll<HTMLElement>('.war-calendar__agenda-event')];
    const at = rows.indexOf(row);
    const target =
      event.key === 'ArrowDown' ? rows[at + 1]
      : event.key === 'ArrowUp' ? rows[at - 1]
      : event.key === 'Home' ? rows[0]
      : event.key === 'End' ? rows[rows.length - 1]
      : undefined;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      return this.agendaRowActivate(event);
    }
    if (!target) return false;
    event.preventDefault();
    rows.forEach((r) => (r.tabIndex = -1));
    target.tabIndex = 0;
    target.focus();
    return true;
  }

  /** Opens the day view for a date picked in the year or quarter view. */
  private pickPeriodDay(event: Event): boolean {
    const cell = (event.target as HTMLElement | null)?.closest<HTMLElement>('.war-calendar__mini-day[data-date]');
    const iso = cell?.dataset.date;
    if (!cell || !iso) return false;
    const [y, m, d] = iso.split('-').map(Number) as [number, number, number];
    this.viewDate = new Date(y, m - 1, d);
    this.setOptions({ periodView: null, view: 'day' }, { pinned: true });
    return true;
  }

  private readonly onBodyHover = (event: MouseEvent): void => {
    if (this.resolved.periodView !== 'picker' || this.resolved.pickerMode !== 'range' || !this.pickerAnchor) return;
    const iso = (event.target as HTMLElement | null)?.closest<HTMLElement>('.war-calendar__mini-day[data-date]')?.dataset.date;
    if (!iso || iso === this.pickerHover) return;
    this.pickerHover = iso;
    this.agendaVersion += 1;
    this.flush();
  };

  private readonly onBodyClick = (event: MouseEvent): void => {
    if (this.agendaButton(event)) return;
    if (this.pickerClick(event) || this.resourceLaneClick(event)) return;
    if (this.pickPeriodDay(event) || this.agendaRowActivate(event)) return;
    const wn = (event.target as HTMLElement | null)?.closest<HTMLElement>('th.war-calendar__weeknumber');
    if (wn && wn.closest('.war-calendar__grid')) {
      this.weekNumberClick(wn, event);
      return;
    }
    if (this.emitSlotClick(event)) return;
    const cell = this.cellOf(event);
    const iso = cell?.dataset.date;
    if (!cell || !iso || cell.dataset.disabled !== undefined) return;
    const [y, m, d] = iso.split('-').map(Number) as [number, number, number];
    this.emit('dateclick', {
      date: new Date(y, m - 1, d),
      iso,
      adjacent: cell.classList.contains('war-cal-day--other-month'),
      originalEvent: event,
    });
    this.applyDayAction(cell, iso);
  };

  private readonly onBodyFocus = (event: FocusEvent): void => {
    const cell = this.cellOf(event);
    const iso = cell?.dataset.date;
    if (!cell || !iso || iso === this.lastFocusEmit) return;
    this.lastFocusEmit = iso;
    const grid = cell.closest('table');
    for (const other of grid?.querySelectorAll('td[tabindex="0"]') ?? [])
      other.setAttribute('tabindex', '-1');
    cell.setAttribute('tabindex', '0');
    this.focusIso = iso;
    const [y, m, d] = iso.split('-').map(Number) as [number, number, number];
    this.emit('datefocus', { date: new Date(y, m - 1, d), iso });
  };

  private readonly onBodyKeydown = (event: KeyboardEvent): void => {
    if (!this.resolved.keyboardNavigation) return;
    if (this.resolved.navShortcuts && !/^(INPUT|SELECT|TEXTAREA)$/.test((event.target as HTMLElement).tagName) && !event.ctrlKey && !event.metaKey && !event.altKey) {
      if (event.key === 'PageUp' && !event.shiftKey) {
        event.preventDefault();
        this.prev();
        return;
      }
      if (event.key === 'PageDown' && !event.shiftKey) {
        event.preventDefault();
        this.next();
        return;
      }
      if (event.key === 't' || event.key === 'T') {
        event.preventDefault();
        this.today();
        return;
      }
    }
    if (this.pickerEnter(event)) return;
    if (this.agendaKey(event) || this.miniKey(event) || this.resourceKey(event)) return;
    if ((event.key === 'Enter' || event.key === ' ') && this.pickPeriodDay(event)) {
      event.preventDefault();
      return;
    }
    if ((event.key === 'Enter' || event.key === ' ') && this.emitSlotClick(event)) return;
    const wn = (event.target as HTMLElement | null)?.closest<HTMLElement>('th.war-calendar__weeknumber');
    if (wn && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      this.weekNumberClick(wn, event);
      return;
    }
    const cell = this.cellOf(event);
    const iso = cell?.dataset.date;
    if (!cell || !iso) return;
    const [y, m, d] = iso.split('-').map(Number) as [number, number, number];
    const from = new Date(y, m - 1, d);
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.emit('dateclick', {
        date: from,
        iso,
        adjacent: cell.classList.contains('war-cal-day--other-month'),
        originalEvent: event,
      });
      this.applyDayAction(cell, iso);
      return;
    }
    const settings = this.monthSettings();
    const target = keyboardTarget(from, {
      key: event.key,
      ctrl: event.ctrlKey || event.metaKey,
      shift: event.shiftKey,
      rtl: this.direction() === 'rtl',
      firstDay: settings.firstDay,
      hidden: settings.hidden,
      yearJump: this.resolved.yearJumpKeys,
    });
    if (!target) return;
    event.preventDefault();
    this.focusDate(target);
  };

  private readonly onToolbarKeydown = (event: KeyboardEvent): void => {
    const toolbar = event.currentTarget as HTMLElement;
    const target = event.target as HTMLElement;
    if (/^(INPUT|SELECT|TEXTAREA)$/.test(target.tagName)) return;
    const items = [...toolbar.querySelectorAll<HTMLElement>(FOCUSABLE)];
    const index = items.indexOf(target);
    if (index < 0) return;
    const rtl = this.direction() === 'rtl';
    let next: number;
    switch (event.key) {
      case 'ArrowRight':
        next = index + (rtl ? -1 : 1);
        break;
      case 'ArrowLeft':
        next = index + (rtl ? 1 : -1);
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = items.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    // Focus moves without changing tabindex, so injected controls stay in the tab order.
    items[(next + items.length) % items.length]?.focus();
  };
}