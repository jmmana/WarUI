import {
  css,
  html,
  nothing,
  type CSSResultGroup,
  type PropertyValues,
} from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { keyed } from 'lit/directives/keyed.js';
import { devWarn } from '../../base/dev-warn.js';
import { defineWarElement } from '../../base/registration.js';
import { enumOr } from '../../base/variants.js';
import { WarElement } from '../../base/war-element.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import {
  crossedAll,
  googleCalendarUrl,
  icsDataUrl,
} from './countdown-actions.js';
import { joinParts, mergeBurst } from './countdown-a11y.js';
import {
  breakdown,
  pad,
  parseFraction,
  parseUnits,
  renderTemplate,
  templateNeeds,
  trimEmpty,
  unitLabel,
} from './countdown-display.js';
import {
  REPEAT_RULES,
  crossedThreshold,
  formatParts,
  nextOccurrence,
  parseSpan,
  parseTarget,
  parseThresholds,
  type WarCountdownParts,
  safeZone,
  spokenDuration,
  splitTime,
  workingMs,
} from './countdown-time.js';
import { en as countdownEnglish } from '@warlockcode/warui-core/i18n/messages/countdown';
import { registerMessages } from '../../base/messages.js';

registerMessages('countdown', 'en', countdownEnglish);

export type {
  WarCountdownRepeat,
  WarCountdownTargetValue,
  WarCountdownWorkCalendar,
} from './countdown-time.js';

export type WarCountdownState = 'idle' | 'running' | 'paused' | 'finished';
export type WarCountdownDirection = 'down' | 'up';
export type WarCountdownClock = number | Date | (() => number);

export interface WarCountdownTickDetail {
  parts: WarCountdownParts;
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
    format: { reflect: true },
    units: {},
    hideEmpty: { type: Boolean, attribute: 'hide-empty' },
    labels: { type: Boolean },
    labelStyle: { attribute: 'label-style' },
    separator: {},
    fraction: {},
    template: {},
    digitAnimation: { attribute: 'digit-animation', reflect: true },
    progress: { reflect: true },
    layout: { reflect: true },
    finishedText: { attribute: 'finished-text' },
    warningAt: { attribute: 'warning-at' },
    dangerAt: { attribute: 'danger-at' },
    compact: { type: Boolean, reflect: true },
    description: { reflect: true },
    textAlt: { attribute: 'text-alt', reflect: true },
    verbosity: { reflect: true },
    motion: { reflect: true },
    keys: { type: Boolean, reflect: true },
    keyStep: { attribute: 'key-step' },
    hint: { reflect: true },
    focusFallback: { attribute: 'focus-fallback' },
    hintOpen: { state: true },
    hideWhenFinished: { type: Boolean, attribute: 'hide-when-finished' },
    earlyAccess: { attribute: 'early-access' },
    resetOnActivity: { type: Boolean, attribute: 'reset-on-activity' },
    page: { type: Boolean, reflect: true },
    progressFrom: { attribute: 'progress-from' },
    showPercent: { type: Boolean, attribute: 'show-percent' },
    printText: { attribute: 'print-text' },
    milestones: {},
    reminders: {},
    cueAt: { attribute: 'cue-at' },
    startAt: { attribute: 'start-at' },
    startWhen: { attribute: 'start-when' },
    persistKey: { attribute: 'persist-key' },
    persistStorage: { attribute: 'persist-storage' },
    syncKey: { attribute: 'sync-key' },
    pauseWhenHidden: { type: Boolean, attribute: 'pause-when-hidden' },
    calendarTitle: { attribute: 'calendar-title' },
    calendarDetails: { attribute: 'calendar-details' },
    calendarDuration: { attribute: 'calendar-duration' },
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
      :host(:focus-visible) {
        outline: var(--war-focus-ring-width, 2px) solid
          var(--war-color-focus-ring, currentColor);
        outline-offset: 2px;
      }
      .sr {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      [part='hint'] {
        display: block;
        padding: var(--war-space-xs) var(--war-space-sm);
        border-radius: var(--war-radius-sm);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        font-size: var(--war-font-size-sm);
      }
      [part='hint'][hidden] {
        display: none;
      }
      [part='text-alt']:not(.sr) {
        display: block;
        font-size: var(--war-font-size-sm);
      }
      [part='urgency-mark'] {
        margin-inline-start: 0.25em;
        font-weight: 700;
      }
      [part='unit'] {
        flex-wrap: wrap;
      }
      :host([motion='reduce']) *,
      :host([motion='reduce']) *::before {
        animation: none !important;
        transition: none !important;
      }
      @media (pointer: coarse) {
        [part='action'] ::slotted(button),
        [part='action'] ::slotted(a) {
          min-inline-size: 2.75rem;
          min-block-size: 2.75rem;
        }
      }
      @media (forced-colors: active) {
        [part='base'] {
          color: CanvasText;
        }
        [part='base'][data-urgency] {
          border: 2px solid CanvasText;
          text-decoration: underline;
        }
        [part='base'][data-urgency='danger'] {
          border-style: double;
        }
        [data-layout='cards'] [part='unit'] {
          border-color: CanvasText;
        }
        [part='progress'] {
          border: 1px solid CanvasText;
        }
        [part='hint'] {
          border: 1px solid CanvasText;
          background: Canvas;
          color: CanvasText;
        }
        :host(:focus-visible) {
          outline: 3px solid Highlight;
          outline-offset: 3px;
        }
      }
      [part='print-text'] {
        display: none;
      }
      @media print {
        [part='print-text'] {
          display: inline;
        }
        [part='base'][data-print-text] [part='value'] {
          display: none;
        }
      }
      :host([page]) {
        display: grid;
        place-items: center;
        min-block-size: 100dvh;
        inline-size: 100%;
        font-size: var(--war-countdown-page-font-size, 3rem);
        text-align: center;
      }
      :host([hidden]) {
        display: none;
      }
      [part='percent'] {
        font-size: 0.8em;
        margin-inline-end: 0.4em;
      }
      [part='unit'] {
        display: inline-flex;
        flex-direction: column;
        align-items: center;
      }
      :host(:not([layout='cards'])) [part='unit'] {
        flex-direction: row;
        gap: 0.2em;
      }
      [part='separator'] {
        padding-inline: 0.1em;
      }
      [part='unit-label'] {
        font-size: 0.6em;
        opacity: 0.75;
      }
      [data-layout='cards'] [part='value'] {
        display: inline-flex;
        gap: var(--war-space-xs);
      }
      [data-layout='cards'] [part='unit'] {
        min-inline-size: 3.5ch;
        padding: var(--war-space-xs);
        border: var(--war-border-width) solid currentColor;
        border-radius: var(--war-radius-md);
      }
      [part='base'][data-urgency='warning'] {
        color: var(--war-color-warning);
      }
      [part='base'][data-urgency='danger'] {
        color: var(--war-color-danger);
      }
      [part='base'][data-state='finished'] [part='finished'] {
        font-weight: 600;
      }
      :host([compact]) {
        display: inline;
        font-size: inherit;
      }
      :host([compact]) [part='base'] {
        display: inline;
      }
      [part='progress'][data-kind='bar'] {
        display: block;
        block-size: 0.25em;
        margin-block-start: 0.25em;
        border-radius: 999px;
        background: var(--war-color-surface-variant, currentColor);
        overflow: hidden;
      }
      [part='progress-fill'] {
        display: block;
        block-size: 100%;
        background: currentColor;
        transition: inline-size var(--war-countdown-animation-duration, 200ms)
          linear;
      }
      [part='progress'][data-kind='ring'] {
        inline-size: 2.5em;
        block-size: 2.5em;
        transform: rotate(-90deg);
      }
      [part='progress'] circle {
        fill: none;
        stroke-width: 3;
      }
      [part='progress'] .track {
        stroke: var(--war-color-surface-variant, currentColor);
        opacity: 0.4;
      }
      [part='progress'] .fill {
        stroke: currentColor;
      }
      .digit {
        display: inline-block;
      }
      .anim.roll .digit {
        animation: war-countdown-roll
          var(--war-countdown-animation-duration, 200ms) ease-out;
      }
      .anim.flip .digit {
        animation: war-countdown-flip
          var(--war-countdown-animation-duration, 200ms) ease-out;
      }
      @keyframes war-countdown-roll {
        from {
          transform: translateY(-60%);
          opacity: 0;
        }
      }
      @keyframes war-countdown-flip {
        from {
          transform: rotateX(90deg);
          opacity: 0;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .digit {
          animation: none !important;
        }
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
  declare format: 'clock' | 'units' | 'text';
  declare units: string | undefined;
  declare hideEmpty: boolean;
  declare labels: boolean;
  declare labelStyle: 'short' | 'long' | 'narrow';
  declare separator: string;
  declare fraction: number | string;
  declare template: string | undefined;
  declare digitAnimation: 'none' | 'flip' | 'roll';
  declare progress: 'none' | 'ring' | 'bar';
  declare layout: 'inline' | 'cards';
  declare finishedText: string | undefined;
  declare warningAt: number | string | undefined;
  declare dangerAt: number | string | undefined;
  declare compact: boolean;
  declare description: string | undefined;
  declare textAlt: 'visible' | 'sr' | undefined;
  declare verbosity: 'off' | 'brief' | 'verbose';
  declare motion: 'auto' | 'reduce' | 'full';
  declare keys: boolean;
  declare keyStep: number | string | undefined;
  declare hint: string | undefined;
  declare focusFallback: string | undefined;
  declare private hintOpen: boolean;
  private burst: string[] = [];
  private changeLog: string[] = [];
  private hadFocus = false;
  private burstTimer: ReturnType<typeof setTimeout> | undefined;
  declare hideWhenFinished: boolean;
  declare earlyAccess: number | string | undefined;
  declare resetOnActivity: boolean;
  declare page: boolean;
  declare progressFrom: string | number | Date | undefined;
  declare showPercent: boolean;
  declare printText: string | undefined;
  private phase: 'waiting' | 'early' | 'live' | undefined;
  private lastActivity = 0;
  declare milestones: string | number[];
  declare reminders: string | number[];
  declare cueAt: string | number[];
  declare startAt: string | number | Date | undefined;
  declare startWhen: 'load' | 'visible' | 'manual' | undefined;
  declare persistKey: string | undefined;
  declare persistStorage: 'local' | 'session';
  declare syncKey: string | undefined;
  declare pauseWhenHidden: boolean;
  declare calendarTitle: string | undefined;
  declare calendarDetails: string | undefined;
  declare calendarDuration: number | string;
  private fired = new Set<string>();
  private hiddenPause = false;
  private lastSnapshot = '';
  private channel: BroadcastChannel | undefined;
  private startTimer: ReturnType<typeof setTimeout> | undefined;
  private peakMs = 0;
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
    this.format = 'clock';
    this.hideEmpty = false;
    this.labels = false;
    this.labelStyle = 'short';
    this.separator = ':';
    this.fraction = 0;
    this.digitAnimation = 'none';
    this.progress = 'none';
    this.layout = 'inline';
    this.compact = false;
    this.verbosity = 'brief';
    this.motion = 'auto';
    this.keys = false;
    this.hintOpen = false;
    this.hideWhenFinished = false;
    this.resetOnActivity = false;
    this.page = false;
    this.showPercent = false;
    this.milestones = '';
    this.reminders = '';
    this.cueAt = '';
    this.persistStorage = 'local';
    this.pauseWhenHidden = false;
    this.calendarDuration = '1h';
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
      if (doc.visibilityState === 'hidden') {
        if (this.pauseWhenHidden && this.current === 'running') {
          this.hiddenPause = true;
          this.pause();
        }
        return;
      }
      if (this.hiddenPause) {
        this.hiddenPause = false;
        this.resume();
      } else this.refresh();
    };
    doc.addEventListener('visibilitychange', onVisible);
    this.disposables.add(() => {
      doc.removeEventListener('visibilitychange', onVisible);
      this.stopTimer();
    });
    const onActivity = (): void => {
      if (!this.resetOnActivity || this.current !== 'running') return;
      const now = Date.now();
      if (now - this.lastActivity < 1000) return;
      this.lastActivity = now;
      const warn = parseSpan(this.warningAt) ?? 0;
      if (this.remainingMs > warn) this.restart();
    };
    for (const name of ['pointerdown', 'keydown', 'scroll'])
      doc.addEventListener(name, onActivity, { passive: true });
    this.disposables.add(() => {
      for (const name of ['pointerdown', 'keydown', 'scroll'])
        doc.removeEventListener(name, onActivity);
    });
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape' && this.hintOpen) {
        this.hintOpen = false;
        return;
      }
      if (!this.keys || event.altKey || event.ctrlKey || event.metaKey) return;
      const k = event.key.toLowerCase();
      if (k === ' ' || k === 'enter') {
        event.preventDefault();
        if (this.current === 'running') this.pause();
        else this.start();
      } else if (k === 'r') {
        event.preventDefault();
        this.reset();
      } else if (k === 'i' || k === '?') {
        event.preventDefault();
        this.announceNow();
      } else if ((k === '+' || k === '-') && this.keyStep !== undefined) {
        const step = parseSpan(this.keyStep);
        if (step !== undefined) {
          event.preventDefault();
          this.add(k === '+' ? step : -step);
        }
      }
    };
    const open = (): void => {
      this.hintOpen = true;
    };
    const close = (): void => {
      this.hintOpen = false;
    };
    const focusIn = (): void => {
      this.hadFocus = true;
      open();
    };
    const focusOut = (): void => {
      this.hadFocus = false;
      close();
    };
    this.addEventListener('keydown', onKey);
    this.addEventListener('mouseenter', open);
    this.addEventListener('mouseleave', close);
    this.addEventListener('focusin', focusIn);
    this.addEventListener('focusout', focusOut);
    this.disposables.add(() => {
      this.removeEventListener('keydown', onKey);
      this.removeEventListener('mouseenter', open);
      this.removeEventListener('mouseleave', close);
      this.removeEventListener('focusin', focusIn);
      this.removeEventListener('focusout', focusOut);
      clearTimeout(this.burstTimer);
      if (this.hadFocus && this.focusFallback) {
        try {
          doc.querySelector<HTMLElement>(this.focusFallback)?.focus();
        } catch {
          /* invalid selector: leave focus alone */
        }
      }
    });
    this.openSync();
    this.restore();
    this.scheduleStart();
    this.disposables.add(() => {
      this.channel?.close();
      this.channel = undefined;
      clearTimeout(this.startTimer);
      this.observer?.disconnect();
    });
    if (this.hasUpdated) {
      this.captureServerOffset();
      this.refresh();
    }
  }

  private observer: IntersectionObserver | undefined;

  /** Starts per the explicit rule: `start-at` instant first, then `start-when="visible"`; otherwise manual or `autostart`. */
  private scheduleStart(): void {
    clearTimeout(this.startTimer);
    this.observer?.disconnect();
    if (!this.usesStart()) return;
    const at = parseTarget(this.startAt, this.timeZone);
    if (at !== undefined) {
      const wait = at - this.clockNow();
      if (wait <= 0) this.start();
      else
        this.startTimer = setTimeout(
          () => this.start(),
          Math.min(wait, 2 ** 31 - 1),
        );
      return;
    }
    if (
      this.startWhen === 'visible' &&
      typeof IntersectionObserver === 'function'
    ) {
      this.observer = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          this.observer?.disconnect();
          this.start();
        }
      });
      this.observer.observe(this);
    } else if (this.startWhen === 'load') this.start();
  }

  private storage(): Storage | undefined {
    try {
      const view = this.ownerDocument.defaultView;
      return this.persistStorage === 'session'
        ? view?.sessionStorage
        : view?.localStorage;
    } catch {
      return undefined;
    }
  }

  private snapshot(): string {
    return this.startedAt === undefined
      ? ''
      : JSON.stringify({
          s: this.startedAt,
          h: this.shift,
          p: this.pausedAt ?? null,
        });
  }

  private apply(raw: string): void {
    this.lastSnapshot = raw;
    if (!raw) {
      this.startedAt = undefined;
      this.shift = 0;
      this.pausedAt = undefined;
      this.lastSeconds = undefined;
      this.fired.clear();
    } else {
      try {
        const v = JSON.parse(raw) as { s: number; h: number; p: number | null };
        if (![v.s, v.h].every(Number.isFinite)) return;
        this.startedAt = v.s;
        this.shift = v.h;
        this.pausedAt = typeof v.p === 'number' ? v.p : undefined;
      } catch {
        return;
      }
    }
    this.refresh();
  }

  /** Restores a stored run (absolute start time) after a reload. */
  private restore(): void {
    const key = this.persistKey;
    if (!key || !this.usesStart() || this.startedAt !== undefined) return;
    const raw = this.storage()?.getItem(`war-countdown:${key}`);
    if (raw) this.apply(raw);
  }

  private openSync(): void {
    this.channel?.close();
    this.channel = undefined;
    const key = this.syncKey;
    if (!key || typeof BroadcastChannel !== 'function') return;
    this.channel = new BroadcastChannel(`war-countdown:${key}`);
    this.channel.onmessage = (event: MessageEvent<string>) => {
      if (typeof event.data === 'string' && event.data !== this.lastSnapshot)
        this.apply(event.data);
    };
  }

  /** Writes the run to storage and other tabs whenever it changes. */
  private publish(): void {
    const raw = this.snapshot();
    if (raw === this.lastSnapshot) return;
    this.lastSnapshot = raw;
    const key = this.persistKey;
    if (key) {
      try {
        const store = this.storage();
        if (raw) store?.setItem(`war-countdown:${key}`, raw);
        else store?.removeItem(`war-countdown:${key}`);
      } catch {
        /* storage is optional */
      }
    }
    this.channel?.postMessage(raw);
  }

  /** Fires `war-milestone`, `war-reminder` and `war-cue` once per threshold, even when time jumped past several. */
  private fireThresholds(
    before: number | undefined,
    seconds: number,
    direction: WarCountdownDirection,
  ): void {
    if (before === undefined || this.current === 'paused') return;
    for (const [kind, list] of [
      ['milestone', this.milestones],
      ['reminder', this.reminders],
      ['cue', this.cueAt],
    ] as const) {
      const thresholds = parseThresholds(list);
      for (const at of crossedAll(thresholds, before, seconds, direction)) {
        const id = `${kind}:${at}`;
        if (this.fired.has(id)) continue;
        this.fired.add(id);
        this.emit(kind, {
          at,
          remaining: this.remainingMs,
          elapsed: this.elapsedMs,
        });
      }
    }
  }

  /** Calendar link for the active target: `google` URL or an `ics` data URL. */
  calendarLink(kind: 'google' | 'ics' = 'google'): string | undefined {
    const start = this.activeInstant;
    if (start === undefined) return undefined;
    const entry = {
      title:
        this.calendarTitle ||
        this.label ||
        this.i18n.message('countdownCalendarTitle'),
      details: this.calendarDetails,
      start,
      durationMs: parseSpan(this.calendarDuration) ?? 3_600_000,
    };
    return kind === 'ics' ? icsDataUrl(entry) : googleCalendarUrl(entry);
  }

  /** Replaces the target and restarts the run. Safe before the element is connected. */
  setTarget(value: string | number | Date | undefined): void {
    this.target = value;
    this.clearRun();
    this.fired.clear();
    this.refresh();
  }

  /** Milliseconds left (or elapsed for a stopwatch), evaluated now. */
  getRemaining(): number {
    this.evaluate();
    return this.way() === 'up' ? this.elapsedMs : this.remainingMs;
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
    this.emit('pause', { at: Date.now(), remaining: this.remainingMs });
  }

  /** Continues after `pause()`: the deadline moves by the paused time. */
  resume(): void {
    if (this.pausedAt === undefined) return;
    this.shift += this.clockNow() - this.pausedAt;
    this.pausedAt = undefined;
    this.refresh();
    this.emit('resume', { at: Date.now(), remaining: this.remainingMs });
  }

  /** Returns to the start: a duration or stopwatch goes idle, a target restarts. */
  reset(): void {
    this.startedAt = undefined;
    this.shift = 0;
    this.pausedAt = undefined;
    this.lastSeconds = undefined;
    this.fired.clear();
    if (this.autostart && this.needsStart()) this.begin();
    this.refresh();
    this.emit('reset', { at: Date.now() });
  }

  /** Resets and starts again, for resend timers and session extensions. */
  restart(): void {
    this.reset();
    this.start();
  }

  /** Auction rule: adds `extendMs` when the time left is within `windowMs`. Returns true when it extended. */
  extendIfWithin(windowMs: number, extendMs: number): boolean {
    if (this.current !== 'running' || this.way() !== 'down') return false;
    const within = parseSpan(windowMs);
    const by = parseSpan(extendMs);
    if (within === undefined || by === undefined || this.remainingMs > within)
      return false;
    if (!this.add(by)) return false;
    this.emit('extend', { by, remaining: this.remainingMs });
    return true;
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

  protected override updated(changed: PropertyValues<this>): void {
    if (changed.has('keys')) {
      if (this.keys) this.setAttribute('tabindex', '0');
      else if (this.getAttribute('tabindex') === '0')
        this.removeAttribute('tabindex');
    }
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
    if (this.hasUpdated && changed.has('syncKey')) this.openSync();
    if (this.hasUpdated && (changed.has('startAt') || changed.has('startWhen')))
      this.scheduleStart();
    if (changed.has('serverTime') || changed.has('now'))
      this.captureServerOffset();
    if (this.autostart && this.needsStart()) this.begin();
    this.evaluate();
    this.settle();
  }

  protected override render() {
    const direction = this.way();
    const ms = direction === 'up' ? this.elapsedMs : this.remainingMs;
    const finished = this.current === 'finished' && direction === 'down';
    const hasFinished = !!this.finishedText || this.hasFinishedSlot();
    const urgency = this.urgency();
    const total = this.totalMs();
    const left =
      direction === 'down' && total > 0 ? Math.min(ms / total, 1) : 0;
    const share =
      this.progressFrom !== undefined && total > 0 ? 1 - left : left;
    return html`<div
        part="base"
        role="timer"
        aria-live="off"
        aria-atomic="true"
        aria-label=${ifDefined(this.label || undefined)}
        aria-describedby=${ifDefined(this.description || this.hint ? [this.description ? 'desc' : '', this.hint ? 'hint' : ''].filter(Boolean).join(' ') : undefined)}
        data-state=${this.current}
        data-print-text=${ifDefined(this.printText ? '' : undefined)}
        data-urgency=${ifDefined(urgency)}
        data-layout=${this.layout === 'cards' ? 'cards' : 'inline'}
      >
        ${
          finished && hasFinished
            ? html`<span part="finished"
                ><slot name="finished">${this.finishedText}</slot></span
              >`
            : this.renderValue(ms, direction)
        }
        ${
          this.printText
            ? html`<span part="print-text">${this.printText}</span>`
            : nothing
        }
        ${
          finished
            ? html`<span part="action"><slot name="action"></slot></span>`
            : nothing
        }
        ${
          this.page
            ? html`<slot name="background"></slot>${
                  finished ? html`<slot name="reveal"></slot>` : nothing
                }`
            : nothing
        }
        ${this.renderProgress(share)}
        ${
          urgency
            ? html`<span part="urgency-mark" aria-hidden="true"
                >${urgency === 'danger' ? '!!' : '!'}</span
              >`
            : nothing
        }
      </div>
      ${
        this.description
          ? html`<span id="desc" class="sr">${this.description}</span>`
          : nothing
      }
      ${
        this.hint
          ? html`<span
              id="hint"
              part="hint"
              role="tooltip"
              ?hidden=${!this.hintOpen}
              >${this.hint}</span
            >`
          : nothing
      }
      ${
        this.textAlt
          ? html`<span
              part="text-alt"
              class=${this.textAlt === 'sr' ? 'sr' : ''}
              >${this.describe()}</span
            >`
          : nothing
      }
      <span
        part="announcement"
        role="status"
        aria-live="polite"
        aria-atomic="true"
        >${this.announcement}</span
      >`;
  }

  private hasFinishedSlot(): boolean {
    return !!this.querySelector(':scope > [slot="finished"]');
  }

  private urgency(): 'danger' | 'warning' | undefined {
    if (this.current !== 'running' || this.way() !== 'down') return undefined;
    const danger = parseSpan(this.dangerAt);
    const warning = parseSpan(this.warningAt);
    if (danger !== undefined && this.remainingMs <= danger) return 'danger';
    if (warning !== undefined && this.remainingMs <= warning) return 'warning';
    return undefined;
  }

  private totalMs(): number {
    const from = parseTarget(this.progressFrom, this.timeZone);
    if (from !== undefined && this.activeInstant !== undefined)
      return Math.max(this.activeInstant - from, 0);
    const span = parseSpan(this.duration);
    return this.usesStart() && span !== undefined ? span : this.peakMs;
  }

  private renderProgress(share: number) {
    const mode = enumOr(this.progress, ['ring', 'bar'] as const, undefined);
    if (!mode) return nothing;
    const percent = Math.round(share * 1000) / 10;
    const label = this.showPercent
      ? html`<span part="percent">${Math.round(percent)}%</span>`
      : nothing;
    return html`${label}${
      mode === 'bar'
        ? html`<span part="progress" data-kind="bar" aria-hidden="true"
            ><span part="progress-fill" style="inline-size:${percent}%"></span
          ></span>`
        : html`<svg
            part="progress"
            data-kind="ring"
            viewBox="0 0 36 36"
            aria-hidden="true"
          >
            <circle
              class="track"
              cx="18"
              cy="18"
              r="16"
              pathLength="100"
            ></circle>
            <circle
              class="fill"
              cx="18"
              cy="18"
              r="16"
              pathLength="100"
              stroke-dasharray="${percent} 100"
            ></circle>
          </svg>`
    }`;
  }

  private renderValue(ms: number, direction: WarCountdownDirection) {
    const template = (this.template ?? '').trim();
    const mode = enumOr(
      this.format,
      ['clock', 'units', 'text'] as const,
      'clock',
    );
    const locale = this.i18n.locale;
    if (template) {
      const need = templateNeeds(template);
      const result = breakdown(ms, direction, need.units, need.fraction);
      return html`<span part="value"
        >${renderTemplate(template, result)}</span
      >`;
    }
    const fraction = parseFraction(this.fraction);
    if (mode === 'text') {
      const parts = splitTime(
        direction === 'down' ? Math.ceil(ms / 1000) * 1000 : ms,
        direction,
      );
      const time = spokenDuration(parts, locale);
      return html`<span part="value"
        >${this.i18n.message(
          direction === 'down'
            ? 'countdownTextRemaining'
            : 'countdownTextElapsed',
          { time },
        )}</span
      >`;
    }
    const plain =
      mode === 'clock' &&
      !this.compact &&
      !this.labels &&
      !this.hideEmpty &&
      fraction === 0 &&
      this.digitAnimation === 'none' &&
      this.layout !== 'cards' &&
      this.units === undefined &&
      this.separator === ':';
    if (plain)
      return html`<span part="value"
        >${formatParts(splitTime(ms, direction))}</span
      >`;
    const units = parseUnits(
      this.units ?? (mode === 'clock' ? 'h,m,s' : undefined),
    );
    const withDays =
      mode === 'clock' && this.units === undefined && ms >= 86_400_000
        ? parseUnits('d,h,m,s')
        : units;
    let cells = breakdown(ms, direction, withDays, fraction);
    const visible =
      this.hideEmpty || this.compact ? trimEmpty(cells.cells) : cells.cells;
    cells = { ...cells, cells: visible };
    const style = enumOr(
      this.labelStyle,
      ['short', 'long', 'narrow'] as const,
      'short',
    );
    const cards = this.layout === 'cards';
    const sep = this.separator.slice(0, 3);
    const animate = enumOr(
      this.digitAnimation,
      ['flip', 'roll'] as const,
      undefined,
    );
    const reduced =
      this.motion === 'reduce' ||
      (this.motion !== 'full' &&
        this.ownerDocument.defaultView?.matchMedia?.(
          '(prefers-reduced-motion: reduce)',
        )?.matches);
    return html`<span part="value" data-compact=${this.compact ? '' : nothing}
      >${visible.map((cell, index) => {
        const text = pad(cell.value, cell.unit, !this.compact || index > 0);
        const digits = html`<span
          part="digits"
          class=${animate && !reduced ? `anim ${animate}` : ''}
          >${animate ? keyed(text, html`<span class="digit">${text}</span>`) : text}</span
        >`;
        return html`${index > 0 && !cards ? html`<span part="separator" aria-hidden="true">${sep}</span>` : nothing}<span
            part="unit"
            role="group"
            aria-label=${`${this.t('countdownSegment', {
              value: cell.value,
              unit: unitLabel(locale, cell.unit, 'long', cell.value),
            })}, ${this.t('countdownPosition', {
              position: index + 1,
              size: visible.length,
            })}`}
            data-unit=${cell.unit}
            >${digits}${
              this.labels || cards
                ? html`<span part="unit-label"
                    >${unitLabel(locale, cell.unit, style, cell.value)}</span
                  >`
                : nothing
            }</span
          >`;
      })}${
        cells.fraction
          ? html`<span part="fraction"
              ><span aria-hidden="true">.</span>${cells.fraction}</span
            >`
          : nothing
      }</span
    >`;
  }

  private way(): WarCountdownDirection {
    return enumOr(this.countDirection, DIRECTIONS, 'down');
  }

  private intervalMs(): number {
    const value = parseSpan(this.interval);
    const base =
      value !== undefined && value >= 10
        ? Math.min(value, 3_600_000)
        : DEFAULT_INTERVAL;
    const cap = [base, 100, 50, 33][parseFraction(this.fraction)] ?? base;
    return Math.min(base, cap);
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
    this.emit('start', { at: Date.now() });
  }

  private clearRun(): void {
    this.startedAt = undefined;
    this.shift = 0;
    this.pausedAt = undefined;
    this.lastSeconds = undefined;
    this.activeIndex = -1;
    this.peakMs = 0;
    this.fired.clear();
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
    // A stopwatch never shows negative elapsed time. A countdown must not clamp:
    // adding time moves the deadline, not the clock.
    if (direction === 'up' && this.startedAt !== undefined)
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
    if (next === 'idle' || remaining > this.peakMs) this.peakMs = remaining;
    this.remainingMs = remaining;
    this.elapsedMs = elapsed;
    this.nextState = next;
  }

  private nextState: WarCountdownState = 'idle';

  /** `waiting`, `early` (within `early-access` of the target) or `live` (finished). */
  private updatePhase(direction: WarCountdownDirection): void {
    if (direction !== 'down') return;
    const early = parseSpan(this.earlyAccess);
    const next =
      this.current === 'finished'
        ? 'live'
        : early !== undefined &&
            this.current === 'running' &&
            this.remainingMs <= early
          ? 'early'
          : 'waiting';
    if (next === this.phase) return;
    const previous = this.phase;
    this.phase = next;
    this.setAttribute('data-phase', next);
    if (previous !== undefined)
      this.emit('phase-change', { phase: next, previous });
  }

  /** Applies the evaluated state, emits events, announces thresholds and arms the timer. */
  private settle(): void {
    const previous = this.current;
    const next = this.nextState;
    const direction = this.way();
    this.current = next;
    this.setAttribute('data-state', next);
    this.toggleAttribute(
      'hidden',
      this.hideWhenFinished && next === 'finished',
    );
    this.updatePhase(direction);
    if (this.pendingTargetEvent) {
      this.pendingTargetEvent = false;
      this.emit<WarCountdownTargetDetail>('target-change', {
        index: this.activeIndex,
        target: this.activeInstant,
      });
    }
    if (next !== previous) {
      const word = this.t(
        `countdownState${next[0]!.toUpperCase()}${next.slice(1)}`,
      );
      this.note(word);
      if (this.verbosity === 'verbose') this.say(word);
      this.emit<WarCountdownStateDetail>('state-change', {
        state: next,
        previous,
      });
      if (next === 'finished')
        this.emit('finish', { target: this.activeInstant });
    }
    this.emit<WarCountdownTickDetail>('tick', {
      parts: splitTime(
        direction === 'up' ? this.elapsedMs : this.remainingMs,
        direction,
      ),
      remaining: this.remainingMs,
      elapsed: this.elapsedMs,
      state: next,
    });
    this.announce(direction, previous);
    this.publish();
    this.arm();
  }

  private t(key: string, values?: Record<string, string | number>): string {
    return this.i18n.message(key, values);
  }

  /** Queues a polite message; a burst within 150 ms is spoken once. Never when verbosity is off. */
  private say(text: string): void {
    if (this.verbosity === 'off' || !text) return;
    this.burst.push(text);
    clearTimeout(this.burstTimer);
    this.burstTimer = setTimeout(() => {
      this.announcement = mergeBurst(this.burst);
      this.burst = [];
    }, 150);
  }

  /** The countdown as readable text: name, time in words, state and description. */
  describe(): string {
    const direction = this.way();
    const ms = direction === 'up' ? this.elapsedMs : this.remainingMs;
    const time = spokenDuration(splitTime(ms, direction), this.i18n.locale);
    return joinParts([
      this.label,
      this.current === 'finished'
        ? this.t('countdownFinished')
        : this.t(
            direction === 'up' ? 'countdownElapsed' : 'countdownRemaining',
            { time },
          ),
      this.t(
        `countdownState${this.current[0]!.toUpperCase()}${this.current.slice(1)}`,
      ),
      this.description,
    ]);
  }

  /** Speaks the time now, on demand (also the `I` key). */
  announceNow(): string {
    const text = this.describe();
    this.announcement = '';
    queueMicrotask(() => {
      this.announcement = text;
    });
    return text;
  }

  /** What changed since the last request, in words; clears the record and fires `war-change-summary`. */
  describeChanges(): string {
    const label = this.label ?? '';
    const summary = this.changeLog.length
      ? this.t('countdownChanges', {
          label,
          changes: this.changeLog.join(', '),
        })
      : this.t('countdownNoChanges', { label });
    this.changeLog = [];
    this.emit('change-summary', { summary });
    return summary;
  }

  private note(text: string): void {
    this.changeLog.push(text);
    if (this.changeLog.length > 20) this.changeLog.shift();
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
    this.fireThresholds(before, seconds, direction);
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
