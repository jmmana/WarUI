import { css, html, type CSSResultGroup, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { devWarn } from '../../base/dev-warn.js';
import { defineWarElement } from '../../base/registration.js';
import { enumOr } from '../../base/variants.js';
import { WarElement } from '../../base/war-element.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import {
  REPEAT_RULES,
  crossedThreshold,
  formatParts,
  nextOccurrence,
  parseSpan,
  parseTarget,
  parseThresholds,
  safeZone,
  spokenDuration,
  splitTime,
  workingMs,
} from './countdown-time.js';

export type {
  WarCountdownRepeat,
  WarCountdownTargetValue,
  WarCountdownWorkCalendar,
} from './countdown-time.js';

export type WarCountdownState = 'idle' | 'running' | 'paused' | 'finished';
export type WarCountdownDirection = 'down' | 'up';
export type WarCountdownClock = number | Date | (() => number);

export interface WarCountdownTickDetail {
  remaining: number;
  elapsed: number;
  state: WarCountdownState;
}
export interface WarCountdownStateDetail {
  state: WarCountdownState;
  previous: WarCountdownState;
}
export interface WarCountdownAddDetail {
  ms: number;
  remaining: number;
}
export interface WarCountdownTargetDetail {
  index: number;
  target: number | undefined;
}

const DIRECTIONS = ['down', 'up'] as const;
const DEFAULT_INTERVAL = 1000;

/**
 * Countdown or count-up timer driven by an injectable clock.
 * @tag war-countdown
 * @attr {string} target - Date and time to count to: ISO string (read in `time-zone` when it has no offset), timestamp in ms. The property also accepts a `Date`.
 * @attr {string} duration - Span to count down from after `start()`: milliseconds or a value such as `5m`, `90s`, `2h`.
 * @attr {string} direction - (property `countDirection`) `down` (default) or `up` (elapsed time since `target` or `start()`).
 * @attr {string} time-zone - IANA zone used to read a target without an offset. Unknown zones fall back to the system zone.
 * @attr {string} server-time - Server timestamp or ISO value captured against the local clock when set; the difference is applied as a live offset. Must be supplied by the app.
 * @attr {string} offset - Extra correction in ms (negative allowed) added to the clock.
 * @attr {string} repeat - Restart toward the next occurrence of the target: `daily | weekly | monthly | month-end | yearly`.
 * @attr {string} announce-at - Seconds, comma separated, at which a polite announcement is made (for example `3600,600,60,10,0`). Empty by default: nothing is announced.
 * @attr {string} interval - Tick interval in ms (default 1000).
 * @attr {string} now - Manual clock in ms; when set the real time is ignored and the host drives time.
 * @attr {boolean} autostart - Start a duration or stopwatch when connected.
 * @attr {string} label - Accessible name of the timer.
 * @fires {CustomEvent<{remaining:number,elapsed:number,state:string}>} war-tick - After every update of the value.
 * @fires {CustomEvent<{target:number|undefined}>} war-finish - The countdown reached zero.
 * @fires {CustomEvent<{state:string,previous:string}>} war-state-change - State changed.
 * @fires {CustomEvent<{ms:number,remaining:number}>} war-add - Time was added or removed with `add()`.
 * @fires {CustomEvent<{index:number,target:number}>} war-target-change - The active entry of `targets` changed.
 * @csspart base - Timer element.
 * @csspart value - Formatted time.
 * @csspart announcement - Visually hidden polite live region.
 * @cssprop --war-countdown-foreground - Text colour.
 * @cssprop --war-countdown-font-size - Font size of the value.
 */
export class WarCountdown extends WarElement {
  static override properties = {
    target: {},
    duration: {},
    countDirection: { attribute: 'direction', reflect: true },
    timeZone: { attribute: 'time-zone' },
    serverTime: { attribute: 'server-time' },
    offset: {},
    repeat: { reflect: true },
    announceAt: { attribute: 'announce-at' },
    interval: {},
    now: {
      converter: {
        fromAttribute: (value: string | null) =>
          value === null || value.trim() === '' ? undefined : Number(value),
      },
    },
    autostart: { type: Boolean },
    label: {},
    workCalendar: { attribute: false },
    targets: { attribute: false },
    announcement: { state: true },
  };

  static override styles: CSSResultGroup = [
    WarElement.styles,
    css`
      :host {
        display: inline-block;
      }
      [part='base'] {
        color: var(--war-countdown-foreground, inherit);
        font-size: var(--war-countdown-font-size, inherit);
        font-variant-numeric: tabular-nums;
      }
      [part='announcement'] {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
    `,
  ];

  declare target: string | number | Date | undefined;
  declare duration: number | string | undefined;
  declare countDirection: 'down' | 'up';
  declare timeZone: string | undefined;
  declare serverTime: string | number | Date | undefined;
  declare offset: number | string | undefined;
  declare repeat:
    'daily' | 'weekly' | 'monthly' | 'month-end' | 'yearly' | undefined;
  declare announceAt: string | number[];
  declare interval: number | string;
  declare now: number | Date | (() => number) | undefined;
  declare autostart: boolean;
  declare label: string | undefined;
  declare workCalendar:
    | {
        days?: readonly number[];
        shifts?: readonly string[];
        holidays?: readonly string[];
      }
    | undefined;
  declare targets: readonly (string | number | Date)[] | undefined;
  declare protected announcement: string;

  private readonly i18n = new LocalizeController(this);
  private timer: ReturnType<typeof setTimeout> | undefined;
  private startedAt: number | undefined;
  private shift = 0;
  private pausedAt: number | undefined;
  private serverOffset = 0;
  private current: WarCountdownState = 'idle';
  private remainingMs = 0;
  private elapsedMs = 0;
  private activeInstant: number | undefined;
  private activeIndex = -1;
  private lastSeconds: number | undefined;

  constructor() {
    super();
    this.countDirection = 'down';
    this.announceAt = '';
    this.interval = DEFAULT_INTERVAL;
    this.autostart = false;
    this.announcement = '';
  }

  /** Lifecycle state: `idle`, `running`, `paused` or `finished`. */
  get state(): WarCountdownState {
    return this.current;
  }
  /** Milliseconds left (0 when counting up or finished). */
  get remaining(): number {
    return this.remainingMs;
  }
  /** Milliseconds elapsed since the start moment (0 when counting down toward a target). */
  get elapsed(): number {
    return this.elapsedMs;
  }
  /** Instant the countdown currently aims at, or `undefined`. */
  get activeTarget(): number | undefined {
    return this.activeInstant;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    const doc = this.ownerDocument;
    const onVisible = (): void => {
      if (doc.visibilityState !== 'hidden') this.refresh();
    };
    doc.addEventListener('visibilitychange', onVisible);
    this.disposables.add(() => {
      doc.removeEventListener('visibilitychange', onVisible);
      this.stopTimer();
    });
    if (this.hasUpdated) {
      this.captureServerOffset();
      this.refresh();
    }
  }

  /** Starts a duration or stopwatch, or resumes when paused. */
  start(): void {
    if (this.current === 'paused') this.resume();
    else if (this.current === 'idle' || this.current === 'finished')
      if (this.needsStart() || this.current === 'finished') {
        this.begin();
        this.refresh();
      }
  }

  /** Freezes the displayed time while keeping the schedule exact. */
  pause(): void {
    if (this.current !== 'running') return;
    this.pausedAt = this.clockNow();
    this.refresh();
  }

  /** Continues after `pause()`: the deadline moves by the paused time. */
  resume(): void {
    if (this.pausedAt === undefined) return;
    this.shift += this.clockNow() - this.pausedAt;
    this.pausedAt = undefined;
    this.refresh();
  }

  /** Returns to the start: a duration or stopwatch goes idle, a target restarts. */
  reset(): void {
    this.startedAt = undefined;
    this.shift = 0;
    this.pausedAt = undefined;
    this.lastSeconds = undefined;
    if (this.autostart && this.needsStart()) this.begin();
    this.refresh();
  }

  /** Adds (or, when negative, removes) time. Returns false for an invalid amount. */
  add(ms: number): boolean {
    const amount = typeof ms === 'number' ? parseSpan(ms, true) : undefined;
    if (amount === undefined || typeof ms !== 'number') return false;
    this.shift += this.countDirection === 'up' ? -amount : amount;
    this.refresh();
    this.emit<WarCountdownAddDetail>('add', {
      ms: amount,
      remaining: this.remainingMs,
    });
    return true;
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    const keys = [...changed.keys()].filter((key) => key !== 'announcement');
    if (this.hasUpdated && !keys.length) return;
    if (
      this.hasUpdated &&
      ['target', 'duration', 'targets', 'countDirection'].some((key) =>
        changed.has(key as never),
      )
    )
      this.clearRun();
    if (changed.has('serverTime') || changed.has('now'))
      this.captureServerOffset();
    if (this.autostart && this.needsStart()) this.begin();
    this.evaluate();
    this.settle();
  }

  protected override render() {
    const direction = this.way();
    const ms = direction === 'up' ? this.elapsedMs : this.remainingMs;
    const text = formatParts(splitTime(ms, direction));
    return html`<div
        part="base"
        role="timer"
        aria-live="off"
        aria-atomic="true"
        aria-label=${ifDefined(this.label || undefined)}
        data-state=${this.current}
      >
        <span part="value">${text}</span>
      </div>
      <span
        part="announcement"
        role="status"
        aria-live="polite"
        aria-atomic="true"
        >${this.announcement}</span
      >`;
  }

  private way(): WarCountdownDirection {
    return enumOr(this.countDirection, DIRECTIONS, 'down');
  }

  private intervalMs(): number {
    const value = parseSpan(this.interval);
    return value !== undefined && value >= 10
      ? Math.min(value, 3_600_000)
      : DEFAULT_INTERVAL;
  }

  /** Real or injected clock; a number or Date means the host drives time. */
  private rawClock(): number {
    const clock = this.now;
    let value: number | undefined;
    if (typeof clock === 'function') value = clock();
    else if (clock instanceof Date) value = clock.getTime();
    else if (typeof clock === 'number') value = clock;
    return typeof value === 'number' && Number.isFinite(value)
      ? value
      : Date.now();
  }

  private manualClock(): boolean {
    return typeof this.now === 'number' || this.now instanceof Date;
  }

  private clockNow(): number {
    return (
      this.rawClock() + this.serverOffset + (parseSpan(this.offset, true) ?? 0)
    );
  }

  private captureServerOffset(): void {
    const server = parseTarget(this.serverTime);
    this.serverOffset = server === undefined ? 0 : server - this.rawClock();
    if (this.serverTime !== undefined && server === undefined)
      devWarn('war-countdown', 'server-time is not a valid date or timestamp.');
  }

  private usesStart(): boolean {
    const hasTarget = this.targets?.length || this.target !== undefined;
    return this.way() === 'up'
      ? !hasTarget
      : this.duration !== undefined && !hasTarget;
  }

  private needsStart(): boolean {
    return this.usesStart() && this.startedAt === undefined;
  }

  private begin(): void {
    this.startedAt = this.clockNow();
    this.shift = 0;
    this.pausedAt = undefined;
    this.lastSeconds = undefined;
  }

  private clearRun(): void {
    this.startedAt = undefined;
    this.shift = 0;
    this.pausedAt = undefined;
    this.lastSeconds = undefined;
    this.activeIndex = -1;
  }

  /** The instant the schedule is anchored to, before pauses and `add()`. */
  private anchor(now: number): number | undefined {
    const zone = this.timeZone;
    const at = now - this.shift;
    if (this.targets?.length) {
      const instants = this.targets
        .map((value, index) => ({ index, instant: parseTarget(value, zone) }))
        .filter(
          (e): e is { index: number; instant: number } =>
            e.instant !== undefined,
        )
        .sort((a, b) => a.instant - b.instant);
      const direction = this.way();
      const next =
        direction === 'up'
          ? [...instants].reverse().find((e) => e.instant <= at)
          : instants.find((e) => e.instant > at);
      const picked = next ?? (direction === 'up' ? undefined : instants.at(-1));
      if (picked?.index !== this.activeIndex) {
        this.activeIndex = picked?.index ?? -1;
        this.pendingTargetEvent = true;
      }
      return picked?.instant;
    }
    if (this.target !== undefined) {
      const instant = parseTarget(this.target, zone);
      if (instant === undefined) {
        devWarn('war-countdown', 'target is not a valid date or timestamp.');
        return undefined;
      }
      const rule = enumOr(this.repeat, REPEAT_RULES, undefined);
      if (rule && this.way() === 'down')
        return nextOccurrence(instant, rule, at, safeZone(zone));
      return instant;
    }
    if (this.startedAt === undefined) return undefined;
    const span = parseSpan(this.duration);
    return this.way() === 'up'
      ? this.startedAt
      : span === undefined
        ? undefined
        : this.startedAt + span;
  }

  private pendingTargetEvent = false;

  /** Recomputes value and state from the clock; never accumulates drift. */
  private evaluate(): void {
    const direction = this.way();
    let now = this.pausedAt ?? this.clockNow();
    if (this.startedAt !== undefined)
      now = Math.max(now, this.startedAt + this.shift);
    const anchor = this.anchor(now);
    this.activeInstant = anchor === undefined ? undefined : anchor + this.shift;
    let remaining = 0;
    let elapsed = 0;
    let next: WarCountdownState;
    if (anchor === undefined) {
      const span = parseSpan(this.duration);
      remaining = direction === 'down' && this.usesStart() ? (span ?? 0) : 0;
      next = 'idle';
    } else if (direction === 'up') {
      elapsed = Math.max(0, now - (anchor + this.shift));
      next = this.pausedAt !== undefined ? 'paused' : 'running';
    } else {
      const deadline = anchor + this.shift;
      const calendar = this.workCalendar;
      remaining = calendar
        ? workingMs(now, deadline, calendar, safeZone(this.timeZone))
        : Math.max(0, deadline - now);
      if (this.pausedAt !== undefined) next = 'paused';
      else next = remaining <= 0 ? 'finished' : 'running';
    }
    this.remainingMs = remaining;
    this.elapsedMs = elapsed;
    this.nextState = next;
  }

  private nextState: WarCountdownState = 'idle';

  /** Applies the evaluated state, emits events, announces thresholds and arms the timer. */
  private settle(): void {
    const previous = this.current;
    const next = this.nextState;
    const direction = this.way();
    this.current = next;
    this.setAttribute('data-state', next);
    if (this.pendingTargetEvent) {
      this.pendingTargetEvent = false;
      this.emit<WarCountdownTargetDetail>('target-change', {
        index: this.activeIndex,
        target: this.activeInstant,
      });
    }
    if (next !== previous) {
      this.emit<WarCountdownStateDetail>('state-change', {
        state: next,
        previous,
      });
      if (next === 'finished')
        this.emit('finish', { target: this.activeInstant });
    }
    this.emit<WarCountdownTickDetail>('tick', {
      remaining: this.remainingMs,
      elapsed: this.elapsedMs,
      state: next,
    });
    this.announce(direction, previous);
    this.arm();
  }

  private announce(
    direction: WarCountdownDirection,
    previous: WarCountdownState,
  ): void {
    const thresholds = parseThresholds(this.announceAt);
    const seconds = splitTime(
      direction === 'up' ? this.elapsedMs : this.remainingMs,
      direction,
    ).total;
    const before = this.lastSeconds;
    this.lastSeconds = seconds;
    if (!thresholds.length || before === undefined || this.current === 'paused')
      return;
    const hit = crossedThreshold(thresholds, before, seconds, direction);
    if (hit === undefined) return;
    if (
      direction === 'down' &&
      seconds === 0 &&
      this.current === 'finished' &&
      previous !== 'finished'
    ) {
      this.announcement = this.i18n.message('countdownFinished');
      return;
    }
    const time = spokenDuration(splitTime(hit * 1000, 'up'), this.i18n.locale);
    this.announcement = this.i18n.message(
      direction === 'up' ? 'countdownElapsed' : 'countdownRemaining',
      { time },
    );
  }

  private stopTimer(): void {
    if (this.timer !== undefined) clearTimeout(this.timer);
    this.timer = undefined;
  }

  private arm(): void {
    this.stopTimer();
    if (!this.isConnected || this.current !== 'running' || this.manualClock())
      return;
    const step = this.intervalMs();
    const ms =
      this.way() === 'up'
        ? step - (this.elapsedMs % step)
        : this.workCalendar
          ? step
          : this.remainingMs % step || step;
    this.timer = setTimeout(
      () => {
        this.timer = undefined;
        this.refresh();
      },
      Math.max(1, ms),
    );
  }

  /** Re-evaluates immediately and re-renders. */
  private refresh(): void {
    this.evaluate();
    this.settle();
    this.requestUpdate();
  }
}

defineWarElement('countdown', WarCountdown);

declare global {
  interface HTMLElementTagNameMap {
    'war-countdown': WarCountdown;
  }
}
