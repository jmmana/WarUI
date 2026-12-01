/**
 * WarCalendar lifecycle controller (CALE-A01-F16..F18, issue #241).
 *
 * Framework-free wrapper around the `WarCalendar` shell that adds ordered
 * lifecycle events, batched runtime option updates and leak-free teardown.
 * It composes `WarCalendar` and uses only its public API.
 *
 * Event order (guaranteed):
 *
 *   beforemount, mount, (beforeupdate, update)*, beforedestroy, destroy
 *
 * | event         | payload                                  | notes                                   |
 * | ------------- | ---------------------------------------- | --------------------------------------- |
 * | beforemount   | { type, timestamp }                      | host DOM untouched                      |
 * | mount         | { type, timestamp }                      | DOM attached and first layout complete  |
 * | beforeupdate  | { type, timestamp, changed, changes }    | return `false` to cancel the update     |
 * | update        | { type, timestamp, changed, changes }    | emitted after the single batched render |
 * | beforedestroy | { type, timestamp }                      | calendar DOM still present              |
 * | destroy       | { type, timestamp }                      | last event; nothing fires afterwards    |
 *
 * `changes` maps each changed option key to `{ previous, next }`.
 * `regionvisibilitychange` and `error` are forwarded from the shell; `error`
 * is also emitted when a handler throws (`{ event, error }`) or an option in
 * `setOptions` is invalid (`{ option, error }`).
 *
 * Batching: `setOptions` calls made while mounted are collected and applied in
 * one microtask (or when the outermost `batch()` ends). Values equal to the
 * current value (`Object.is`, so functions compare by reference) are dropped.
 * Invalid keys are reported and skipped; valid keys still apply. Calls made
 * from inside an update handler are queued for a later microtask, never nested.
 * `getOption` returns the last applied value, not a pending one.
 *
 * Destroy: cancels pending work, moves focus out of the calendar (to the host
 * when the host is focusable, otherwise the focused element is blurred so focus
 * falls back to `document.body`), removes the calendar DOM, restores the host
 * attributes and children captured at mount when `restoreHost` is true
 * (default), drops all handlers and becomes terminal. Further calls are
 * no-ops that log a single warning; `destroy()` itself is idempotent.
 */
import {
  WarCalendar,
  type RegionName,
  type ResolvedWarCalendarOptions,
  type WarCalendarEventMap,
  type WarCalendarOptions,
} from './war-calendar.js';

export type WarCalendarLifecycleEventName =
  | 'beforemount'
  | 'mount'
  | 'beforeupdate'
  | 'update'
  | 'beforedestroy'
  | 'destroy';

export interface LifecycleEventDetail {
  readonly type: WarCalendarLifecycleEventName;
  readonly timestamp: number;
}

export interface OptionChange {
  readonly previous: unknown;
  readonly next: unknown;
}

export interface UpdateEventDetail extends LifecycleEventDetail {
  readonly changed: readonly (keyof WarCalendarOptions)[];
  readonly changes: Readonly<
    Partial<Record<keyof WarCalendarOptions, OptionChange>>
  >;
}

export interface LifecycleErrorDetail {
  readonly error: unknown;
  /** Set when a handler of this event threw. */
  readonly event?: WarCalendarLifecycleEventName | 'regionvisibilitychange';
  /** Set when the error came from a region renderer. */
  readonly region?: RegionName;
  /** Set when an option passed to `setOptions` was invalid. */
  readonly option?: string;
}

export interface WarCalendarLifecycleEventMap {
  beforemount: LifecycleEventDetail;
  mount: LifecycleEventDetail;
  beforeupdate: UpdateEventDetail;
  update: UpdateEventDetail;
  beforedestroy: LifecycleEventDetail;
  destroy: LifecycleEventDetail;
  regionvisibilitychange: WarCalendarEventMap['regionvisibilitychange'];
  error: LifecycleErrorDetail;
}

export type WarCalendarLifecycleListener<
  K extends keyof WarCalendarLifecycleEventMap,
> = (detail: WarCalendarLifecycleEventMap[K]) => void | boolean;

export interface WarCalendarLifecycleOptions extends WarCalendarOptions {
  /** Restore host attributes and children on destroy. Default `true`. */
  restoreHost?: boolean;
}

type Phase = 'idle' | 'mounting' | 'mounted' | 'destroying' | 'destroyed';
type OptionKey = keyof WarCalendarOptions;
type Handler = (detail: unknown) => unknown;

interface Entry {
  readonly fn: Handler;
  readonly once: boolean;
}

interface HostSnapshot {
  readonly attributes: Map<string, string>;
  readonly children: Node[];
}

const HOST_FOCUSABLE =
  'a[href],button,input,select,textarea,summary,[tabindex],[contenteditable=""],[contenteditable="true"]';

function isOptionKey(key: string): key is OptionKey {
  return Object.prototype.hasOwnProperty.call(WarCalendar.defaults, key);
}

function isThenable(value: unknown): value is PromiseLike<unknown> {
  return (
    (typeof value === 'object' || typeof value === 'function') &&
    value !== null &&
    typeof (value as { then?: unknown }).then === 'function'
  );
}

function snapshotHost(el: HTMLElement): HostSnapshot {
  return {
    attributes: new Map<string, string>(
      Array.from(el.attributes, (attr): [string, string] => [
        attr.name,
        attr.value,
      ]),
    ),
    children: [...el.childNodes],
  };
}

function restoreHostState(el: HTMLElement, snapshot: HostSnapshot): void {
  for (const attr of Array.from(el.attributes)) {
    if (!snapshot.attributes.has(attr.name)) el.removeAttribute(attr.name);
  }
  for (const [name, value] of snapshot.attributes) {
    if (el.getAttribute(name) !== value) el.setAttribute(name, value);
  }
  const current = [...el.childNodes];
  const same =
    current.length === snapshot.children.length &&
    current.every((node, index) => node === snapshot.children[index]);
  if (!same) el.replaceChildren(...snapshot.children);
}

export class WarCalendarLifecycle {
  /** Restore host attributes and children on destroy. */
  restoreHost: boolean;
  readonly el: HTMLElement;

  private readonly calendar: WarCalendar;
  private readonly handlers = new Map<string, Set<Entry>>();
  private readonly pending = new Map<string, unknown>();
  private readonly forwards: (() => void)[];
  private phase: Phase = 'idle';
  private holds = 0;
  private scheduled = false;
  private flushing = false;
  private warned = false;
  private snapshot: HostSnapshot | undefined;
  private validator: WarCalendar | undefined;

  constructor(
    el: HTMLElement | string | null | undefined,
    options: WarCalendarLifecycleOptions = {},
  ) {
    const { restoreHost = true, ...rest } = options;
    this.calendar = new WarCalendar(el, rest);
    this.el = this.calendar.el;
    this.restoreHost = restoreHost;
    this.forwards = [
      this.calendar.on('regionvisibilitychange', (detail) => {
        this.emit('regionvisibilitychange', detail);
      }),
      this.calendar.on('error', ({ region, error }) => {
        this.report({ error, region });
      }),
    ];
  }

  get isDestroyed(): boolean {
    return this.phase === 'destroyed';
  }

  get mounted(): boolean {
    return this.phase === 'mounted';
  }

  /** Number of renders performed by the shell; useful to verify batching. */
  get renderCount(): number {
    return this.calendar.layoutPasses;
  }

  getRegionElement(name: string): HTMLElement | null {
    return this.calendar.getRegionElement(name);
  }

  mount(): void {
    if (this.ignored('mount')) return;
    if (this.phase !== 'idle') return;
    this.phase = 'mounting';
    this.snapshot = snapshotHost(this.el);
    this.emit('beforemount', this.stamp('beforemount'));
    if (this.phase !== 'mounting') return;
    this.calendar.mount();
    this.phase = 'mounted';
    this.emit('mount', this.stamp('mount'));
  }

  /** Last applied value of an option; `undefined` after destroy. */
  getOption<K extends keyof ResolvedWarCalendarOptions>(
    key: K,
  ): ResolvedWarCalendarOptions[K] | undefined {
    if (this.phase === 'destroyed') {
      this.warnDestroyed('getOption');
      return undefined;
    }
    return this.calendar.defaults[key];
  }

  setOptions(partial: WarCalendarOptions): void {
    if (this.ignored('setOptions')) return;
    for (const [key, value] of Object.entries(partial ?? {})) {
      if (value !== undefined) this.pending.set(key, value);
    }
    if (this.phase === 'mounted') {
      this.schedule();
      return;
    }
    // Before mount there is nothing to render and no update events to emit.
    this.calendar.setOptions(this.take().values);
  }

  /**
   * Defers rendering until `fn` returns, or until the promise it returns
   * settles, so awaits inside `fn` stay in one batch.
   */
  batch<T>(fn: () => T): T | undefined {
    if (this.ignored('batch')) return undefined;
    this.holds += 1;
    let result: T;
    try {
      result = fn();
    } catch (error) {
      this.release();
      throw error;
    }
    if (isThenable(result)) {
      return Promise.resolve(result).then(
        (value) => {
          this.release();
          return value;
        },
        (error: unknown) => {
          this.release();
          throw error;
        },
      ) as unknown as T;
    }
    this.release();
    return result;
  }

  /** Applies pending option changes synchronously. */
  flush(): void {
    if (
      this.flushing ||
      this.holds > 0 ||
      this.phase !== 'mounted' ||
      this.pending.size === 0
    ) {
      return;
    }
    this.flushing = true;
    try {
      const { values, keys, changes } = this.take();
      if (keys.length === 0) return;
      const before: UpdateEventDetail = {
        type: 'beforeupdate',
        timestamp: Date.now(),
        changed: keys,
        changes,
      };
      if (!this.emit('beforeupdate', before)) return;
      if (this.phase !== 'mounted') return;
      this.calendar.setOptions(values);
      this.calendar.flush();
      this.emit('update', {
        type: 'update',
        timestamp: Date.now(),
        changed: keys,
        changes,
      });
    } finally {
      this.flushing = false;
    }
  }

  on<K extends keyof WarCalendarLifecycleEventMap>(
    type: K,
    listener: WarCalendarLifecycleListener<K>,
  ): () => void {
    return this.add('on', type, listener, false);
  }

  once<K extends keyof WarCalendarLifecycleEventMap>(
    type: K,
    listener: WarCalendarLifecycleListener<K>,
  ): () => void {
    return this.add('once', type, listener, true);
  }

  off<K extends keyof WarCalendarLifecycleEventMap>(
    type: K,
    listener: WarCalendarLifecycleListener<K>,
  ): void {
    if (this.phase === 'destroyed') {
      this.warnDestroyed('off');
      return;
    }
    const set = this.handlers.get(type);
    if (!set) return;
    for (const entry of [...set]) {
      if (entry.fn === (listener as Handler)) set.delete(entry);
    }
  }

  /** Idempotent. Always ends with `destroy` as the last event. */
  destroy(): void {
    if (this.phase === 'destroying' || this.phase === 'destroyed') return;
    this.phase = 'destroying';
    this.emit('beforedestroy', this.stamp('beforedestroy'));
    this.pending.clear();
    this.releaseFocus();
    this.calendar.unmount();
    if (this.restoreHost && this.snapshot) {
      restoreHostState(this.el, this.snapshot);
    }
    this.snapshot = undefined;
    this.validator = undefined;
    for (const stop of this.forwards.splice(0)) stop();
    this.phase = 'destroyed';
    this.emit('destroy', this.stamp('destroy'));
    this.handlers.clear();
  }

  private add(
    method: string,
    type: string,
    listener: unknown,
    once: boolean,
  ): () => void {
    if (this.phase === 'destroyed') {
      this.warnDestroyed(method);
      return () => undefined;
    }
    const entry: Entry = { fn: listener as Handler, once };
    const set = this.handlers.get(type) ?? new Set<Entry>();
    this.handlers.set(type, set);
    set.add(entry);
    return () => {
      set.delete(entry);
    };
  }

  private stamp(type: WarCalendarLifecycleEventName): LifecycleEventDetail {
    return { type, timestamp: Date.now() };
  }

  /** Returns `false` when a handler cancelled the event by returning `false`. */
  private emit<K extends keyof WarCalendarLifecycleEventMap>(
    name: K,
    detail: WarCalendarLifecycleEventMap[K],
  ): boolean {
    const set = this.handlers.get(name);
    if (!set) return true;
    let proceed = true;
    for (const entry of [...set]) {
      if (!set.has(entry)) continue;
      if (this.phase === 'destroyed' && name !== 'destroy') break;
      if (entry.once) set.delete(entry);
      try {
        if (entry.fn(detail) === false) proceed = false;
      } catch (error) {
        if (name === 'error') {
          console.error(error);
        } else {
          this.report({
            error,
            event: name as Exclude<K, 'error'> & LifecycleErrorDetail['event'],
          });
        }
      }
    }
    return proceed;
  }

  private report(detail: LifecycleErrorDetail): void {
    if (this.phase === 'destroyed' || !this.handlers.get('error')?.size) {
      console.error(detail.error);
    } else {
      this.emit('error', detail);
    }
  }

  private schedule(): void {
    if (this.scheduled) return;
    this.scheduled = true;
    queueMicrotask(() => {
      this.scheduled = false;
      this.flush();
    });
  }

  private release(): void {
    this.holds -= 1;
    if (this.holds === 0) this.flush();
  }

  /** Validates and diffs the pending options, then clears them. */
  private take(): {
    values: WarCalendarOptions;
    keys: OptionKey[];
    changes: Partial<Record<OptionKey, OptionChange>>;
  } {
    const current = this.calendar.defaults as unknown as Record<
      string,
      unknown
    >;
    const entries = [...this.pending];
    this.pending.clear();
    const values: Record<string, unknown> = {};
    const keys: OptionKey[] = [];
    const changes: Partial<Record<OptionKey, OptionChange>> = {};
    this.validator ??= new WarCalendar(this.el.ownerDocument.createElement('div'));
    const validator = this.validator;
    for (const [key, next] of entries) {
      if (!isOptionKey(key)) {
        this.report({
          error: new TypeError(`WarCalendar: unknown option "${key}".`),
          option: key,
        });
        continue;
      }
      try {
        // A detached scratch shell reuses the shell's own validation (and its
        // showBody warning) without touching the real calendar.
        validator.setOptions({ [key]: next } as unknown as WarCalendarOptions);
      } catch (error) {
        this.report({ error, option: key });
        continue;
      }
      if (key === 'showBody' || Object.is(current[key], next)) continue;
      values[key] = next;
      keys.push(key);
      changes[key] = { previous: current[key], next };
    }
    return { values: values as unknown as WarCalendarOptions, keys, changes };
  }

  private releaseFocus(): void {
    const root = this.calendar.getRegionElement('body')?.parentElement;
    const active = this.el.ownerDocument.activeElement as HTMLElement | null;
    if (!root || !active || !root.contains(active)) return;
    if (this.el.isConnected && this.el.matches(HOST_FOCUSABLE)) {
      this.el.focus();
    } else {
      active.blur();
    }
  }

  private ignored(method: string): boolean {
    if (this.phase === 'destroyed') {
      this.warnDestroyed(method);
      return true;
    }
    if (this.phase === 'destroying') {
      console.warn(
        `WarCalendar: ${method}() was ignored because the calendar is being destroyed.`,
      );
      return true;
    }
    return false;
  }

  private warnDestroyed(method: string): void {
    if (this.warned) return;
    this.warned = true;
    console.warn(
      `WarCalendar: ${method}() was called after destroy() and was ignored.`,
    );
  }
}