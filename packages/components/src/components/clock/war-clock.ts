import { html, type PropertyValues } from 'lit';
import { resolveLocale } from '@warlockcode/warui-core/i18n/locale';
import { en } from '@warlockcode/warui-core/i18n/messages/clock';
import { defineFeatures } from '../../base/features.js';
import { closestAttribute, watchLocale } from '../../base/locale-watch.js';
import { lookupMessage, registerMessages } from '../../base/messages.js';
import { defineWarElement } from '../../base/registration.js';
import { createSharedObservers } from '../../base/reliability-kit.js';
import { WarElement } from '../../base/war-element.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { createTickSubscription } from '../../controllers/shared-ticker.js';
import { getFaceOptions } from './clock-face.js';
import { renderClock, type ClockView } from './clock-render.js';
import { clockStyles } from './clock-styles.js';
import { isSameEverywhere } from './clock-server.js';
import { parseZones } from './clock-zones.js';
import { getClockReading, resolveInstant } from './clock-time.js';
import type {
  WarClockFace,
  WarClockHourCycle,
  WarClockNumerals,
  WarClockSecondHand,
  WarClockSize,
  WarClockTicks,
  WarClockZone,
  WarClockZoneDisplay,
} from './clock-types.js';

registerMessages('clock', 'en', en);

export type * from './clock-types.js';

const observers = createSharedObservers();

/**
 * Digital or analog clock for any IANA time zone, or a board of several.
 * Spanish texts: `@warlockcode/warui/components/clock/locales/es`.
 * @tag war-clock
 *
 * @fires war-tick - The shown second (or minute) changed; `detail.time` is a `Date`.
 * @csspart list - Board of clocks.
 * @csspart clock - One clock.
 * @csspart label - Caption.
 * @csspart time - Digital time (only for screen readers on an analog face).
 * @csspart hour - Hour digits (also `minute`, `second` and `period`).
 * @csspart date - Date line.
 * @csspart zone - Zone name or offset.
 * @csspart difference - Day and hours against the local zone.
 * @csspart day-night - Sun or moon icon.
 * @csspart face - Square that holds the analog face.
 * @csspart dial - Analog dial (also `tick`, `numeral` and `center`).
 * @csspart hand - Any hand (also `hour-hand`, `minute-hand`, `second-hand`).
 * @cssprop --war-clock-size - Width of the analog face.
 * @cssprop --war-clock-time-size - Font size of the digital time.
 * @cssprop --war-clock-column - Smallest column of a board.
 * @cssprop --war-clock-gap - Space between the clocks of a board.
 * @cssprop --war-clock-face-background - Dial fill.
 * @cssprop --war-clock-face-border - Dial border.
 * @cssprop --war-clock-hand-color - Hour and minute hands.
 * @cssprop --war-clock-second-color - Second hand and center.
 * @cssprop --war-clock-tick-color - Ticks.
 * @cssprop --war-clock-night-background - Fill of a clock in the night.
 * @cssprop --war-clock-night-color - Text of a clock in the night.
 */
export class WarClock extends WarElement {
  static override styles = [WarElement.styles, clockStyles];

  static override features = defineFeatures({
    analog: {
      props: { face: 'digital' },
      load: () => import('./features/analog.js'),
    },
  });

  static override properties = {
    face: { type: String, reflect: true },
    size: { type: String, reflect: true },
    timeZone: { type: String, attribute: 'time-zone' },
    localZone: { type: String, attribute: 'local-zone' },
    label: { type: String },
    zones: { converter: parseZones },
    hourCycle: { type: String, attribute: 'hour-cycle' },
    showSeconds: { type: Boolean, attribute: 'show-seconds' },
    showDate: { type: Boolean, attribute: 'show-date' },
    zoneDisplay: { type: String, attribute: 'zone-display' },
    showDifference: { type: Boolean, attribute: 'show-difference' },
    showDayNight: { type: Boolean, attribute: 'show-day-night' },
    value: { type: String },
    clockOffset: { type: Number, attribute: 'clock-offset' },
    paused: { type: Boolean, reflect: true },
    numerals: { type: String },
    ticks: { type: String },
    secondHand: { type: String, attribute: 'second-hand' },
  };

  declare face: WarClockFace;
  declare size: WarClockSize;
  /** IANA zone; empty is the device's zone. */
  declare timeZone: string;
  /** Zone that differences are counted from; empty is the device's zone. */
  declare localZone: string;
  declare label: string;
  /** Shows a board with one clock per entry. */
  declare zones: (string | WarClockZone)[];
  declare hourCycle: WarClockHourCycle | undefined;
  declare showSeconds: boolean;
  declare showDate: boolean;
  declare zoneDisplay: WarClockZoneDisplay;
  declare showDifference: boolean;
  declare showDayNight: boolean;
  /** A fixed time (`Date`, epoch ms or ISO text); the clock does not tick. */
  declare value: Date | number | string | null;
  /** Ms added to the device clock, such as `serverNow - Date.now()`. */
  declare clockOffset: number;
  declare paused: boolean;
  declare numerals: WarClockNumerals;
  declare ticks: WarClockTicks;
  declare secondHand: WarClockSecondHand;

  #isLive = false;
  #isOnScreen = true;
  #pausedAt: number | undefined;
  #stopTicks: (() => void) | undefined;
  #tickUnit = 0;
  #resumes = 0;
  #lastUnit: number | undefined;

  constructor() {
    super();
    this.face = 'digital';
    this.size = 'md';
    this.timeZone = '';
    this.localZone = '';
    this.label = '';
    this.zones = [];
    this.hourCycle = undefined;
    this.showSeconds = false;
    this.showDate = false;
    this.zoneDisplay = 'none';
    this.showDifference = false;
    this.showDayNight = false;
    this.value = null;
    this.clockOffset = 0;
    this.paused = false;
    this.numerals = 'arabic';
    this.ticks = 'all';
    this.secondHand = 'step';
  }

  /** The instant the clock shows. */
  getTime(): Date {
    return new Date(this.#getInstant());
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.disposables.add(watchLocale(this, () => this.requestUpdate()));
    this.disposables.add(
      observers.observeVisibility(this, (isOnScreen) => {
        if (isOnScreen === this.#isOnScreen) return;
        this.#isOnScreen = isOnScreen;
        if (isOnScreen) this.#resumes++;
        this.requestUpdate();
      }),
    );
    this.disposables.add(() => this.#closeTicks());
    if (this.#isLive) this.requestUpdate();
  }

  protected override firstUpdated(): void {
    this.#isLive = true;
    // After this update, so that the first picture stays the server's one.
    queueMicrotask(() => this.requestUpdate());
  }

  protected override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    if (changed.has('paused'))
      this.#pausedAt = this.paused ? Date.now() + this.clockOffset : undefined;
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    if (!this.#isLive) return;
    this.#syncTicks();
    const unit = Math.floor(this.#getInstant() / this.#getUnit());
    if (unit === this.#lastUnit) return;
    const isFirst = this.#lastUnit === undefined;
    this.#lastUnit = unit;
    if (!isFirst) this.emit('tick', { time: this.getTime() });
  }

  #getUnit(): number {
    return this.showSeconds ? 1000 : 60_000;
  }

  #hasValue(): boolean {
    return this.value !== null && this.value !== '';
  }

  /** The fixed value, else the paused instant, else the device clock. */
  #getInstant(): number {
    return this.#hasValue()
      ? resolveInstant(this.value!, this.timeZone)
      : (this.#pausedAt ?? Date.now() + this.clockOffset);
  }

  #closeTicks(): void {
    this.#stopTicks?.();
    this.#stopTicks = undefined;
  }

  /** A jump (sleep, new device time) puts the sweeping hand in step again. */
  #handleTick(unit: number): void {
    const next = (this.#lastUnit ?? 0) + 1;
    if (Math.floor(this.#getInstant() / unit) !== next) this.#resumes++;
    this.requestUpdate();
  }

  /** Ticks only while there is something on screen that moves. */
  #syncTicks(): void {
    const isTicking =
      this.isConnected && this.#isOnScreen && !this.paused && !this.#hasValue();
    const unit = this.#getUnit();
    if (this.#stopTicks && (!isTicking || unit !== this.#tickUnit))
      this.#closeTicks();
    if (!isTicking || this.#stopTicks) return;
    this.#tickUnit = unit;
    this.#stopTicks = createTickSubscription(this.ownerDocument, {
      unit,
      getOffset: () => this.clockOffset,
      handleTick: () => this.#handleTick(unit),
    });
  }

  /** Before the clock is live, only what every machine would write. */
  #getReading(timeZone: string, locale: string) {
    if (!this.#isLive && !isSameEverywhere(this, timeZone)) return undefined;
    const instant = this.#getInstant();
    if (Number.isNaN(instant)) return undefined;
    return getClockReading(instant, {
      timeZone,
      localZone: this.localZone,
      locale,
      hourCycle: this.hourCycle,
      showSeconds: this.showSeconds,
    });
  }

  override render() {
    const locale = resolveLocale(
      WarUIConfig.get().locale,
      closestAttribute(this, 'lang'),
    );
    const view: ClockView = {
      host: this,
      // Read by the lines of a clock that has a reading.
      instant: this.#getInstant(),
      locale,
      isLive: this.#isLive,
      renderFace: (reading) =>
        this.renderFeature(
          'analog',
          reading,
          getFaceOptions(this, reading, locale, this.#resumes),
        ),
    };
    const render = (zone: WarClockZone, isBoard: boolean) =>
      renderClock(view, zone, this.#getReading(zone.timeZone, locale), isBoard);
    if (!this.zones.length)
      return render({ timeZone: this.timeZone, label: this.label }, false);
    return html`<div
      part="list"
      role="list"
      aria-label=${this.label || lookupMessage('clockBoard', locale)}
    >
      ${this.zones.map(
        (entry) =>
          html`<div role="listitem">
            ${render(typeof entry === 'string' ? { timeZone: entry } : entry, true)}
          </div>`,
      )}
    </div>`;
  }
}

defineWarElement('clock', WarClock);

declare global {
  interface HTMLElementTagNameMap {
    'war-clock': WarClock;
  }
}
