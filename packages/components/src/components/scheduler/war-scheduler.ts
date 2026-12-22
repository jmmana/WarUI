import { html, type PropertyValues } from 'lit';
import { wallToInstant } from '@warlockcode/warui-core/datetime/zone';
import { DAY_MS } from '@warlockcode/warui-core/scheduler/civil';
import { en } from '@warlockcode/warui-core/i18n/messages/scheduler';
import { defineFeatures } from '../../base/features.js';
import { watchLocale } from '../../base/locale-watch.js';
import { registerMessages } from '../../base/messages.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import type * as Recurrence from './features/recurrence.js';
import { setShownPeriod, setShownDate } from './scheduler-actions.js';
import { createContext, type SchedulerContext } from './scheduler-context.js';
import { handleClick, handleKeydown } from './scheduler-input.js';
import {
  loadEditing,
  setUpScheduler,
  syncScheduler,
} from './scheduler-lifecycle.js';
import { getNeededFeatures, loadSchedulerFeature } from './scheduler-load.js';
import { getState } from './scheduler-state.js';
import { schedulerGridStyles } from './scheduler-grid-styles.js';
import { schedulerStyles } from './scheduler-styles.js';
import { renderDetails, renderToolbar } from './scheduler-toolbar.js';
import type {
  WarSchedulerBlockedTime,
  WarSchedulerBusinessHours,
  WarSchedulerCategory,
  WarSchedulerDate,
  WarSchedulerEvent,
  WarSchedulerProvider,
  WarSchedulerResource,
  WarSchedulerView,
} from './scheduler-types.js';
import { renderBody } from './scheduler-view.js';

registerMessages('scheduler', 'en', en);

export type * from './scheduler-types.js';

/**
 * Appointment calendar with day, week, work week, month and agenda views,
 * resources, time zones and repeated events. The application keeps the data
 * and owns the editing form. Spanish texts: `@warlockcode/warui/locales/es`.
 * @tag war-scheduler
 *
 * @slot details - Details or editing form, shown in a dialog after `war-event-click` or `war-slot-select` unless canceled.
 * @slot toolbar - Extra controls after the view switch.
 * @csspart toolbar - Navigation and view switch.
 * @csspart title - Heading of the shown period.
 * @csspart grid - The day, week or month grid.
 * @csspart column-header - Heading of a day or resource.
 * @csspart slot - One bookable cell of the time grid.
 * @csspart event - One event.
 * @csspart now - Current time line.
 * @csspart day - One day of the month view.
 * @csspart more - "+N more" button of the month view.
 * @csspart agenda - The agenda list.
 * @csspart message - Loading and error messages.
 * @csspart retry - Retry button.
 * @csspart details - Dialog around the `details` slot.
 * @cssprop --war-scheduler-height - Height of the scrolling area; 36rem.
 * @cssprop --war-scheduler-slot-height - Height of one time slot; 1.75rem.
 * @cssprop --war-scheduler-column-min - Narrowest day column before scrolling sideways; 5.5rem.
 * @fires {CustomEvent<{date: string, previous: string}>} war-date-change - Cancelable; the user is about to show another date.
 * @fires {CustomEvent<{view: string, previous: string}>} war-view-change - Cancelable; the user is about to show another view.
 * @fires {CustomEvent<WarSchedulerRangeDetail>} war-range-change - The shown range changed.
 * @fires {CustomEvent<WarSchedulerSlotDetail>} war-slot-select - Cancelable; free time was chosen to create an event.
 * @fires {CustomEvent<WarSchedulerEventDetail>} war-event-click - Cancelable; an event was chosen. Canceling keeps the details dialog closed.
 * @fires {CustomEvent<WarSchedulerChangeDetail>} war-event-change - Cancelable; an event is about to be moved or resized.
 * @fires {CustomEvent<{date: string}>} war-more-click - Cancelable; "+N more" was chosen. Canceling stays in the month.
 * @fires {CustomEvent<void>} war-details-close - The details dialog closed.
 * @fires {CustomEvent<{error: unknown}>} war-load-error - The provider failed.
 */
export class WarScheduler extends WarElement {
  static override styles = [
    WarElement.styles,
    schedulerStyles,
    schedulerGridStyles,
  ];

  static override features = defineFeatures({
    recurrence: { props: {}, load: () => import('./features/recurrence.js') },
    resources: { props: {}, load: () => import('./features/resources.js') },
    month: { props: {}, load: () => import('./features/month.js') },
    agenda: { props: {}, load: () => import('./features/agenda.js') },
    drag: { props: {}, load: () => import('./features/drag.js') },
  });

  static override properties = {
    view: { type: String, reflect: true },
    date: { type: String },
    views: { attribute: false },
    events: { attribute: false },
    provider: { attribute: false },
    resources: { attribute: false },
    categories: { attribute: false },
    timeZone: { type: String, attribute: 'time-zone' },
    firstDay: { type: Number, attribute: 'first-day' },
    workDays: { attribute: false },
    slotMinutes: { type: Number, attribute: 'slot-minutes' },
    minTime: { type: String, attribute: 'min-time' },
    maxTime: { type: String, attribute: 'max-time' },
    scrollTime: { type: String, attribute: 'scroll-time' },
    businessHours: { attribute: false },
    businessHoursOnly: { type: Boolean, attribute: 'business-hours-only' },
    blockedTimes: { attribute: false },
    readonly: { type: Boolean, reflect: true },
    agendaDays: { type: Number, attribute: 'agenda-days' },
    maxEventsPerDay: { type: Number, attribute: 'max-events-per-day' },
    now: { attribute: false },
    label: { type: String },
  };

  declare view: WarSchedulerView;
  /** Shown date as `YYYY-MM-DD`; today when empty. */
  declare date: string;
  /** Views the switch offers. */
  declare views: readonly WarSchedulerView[];
  declare events: readonly WarSchedulerEvent[];
  /** Asked for the events of each shown range, instead of `events`. */
  declare provider: WarSchedulerProvider | null;
  /** In the day view each resource is a column. */
  declare resources: readonly WarSchedulerResource[];
  declare categories: readonly WarSchedulerCategory[];
  /** IANA zone the times are shown in; the browser's when empty. */
  declare timeZone: string;
  /** First day of the week, 0 = Sunday; the locale's when unset. */
  declare firstDay: number | undefined;
  /** Days of the work week, 0 = Sunday. */
  declare workDays: readonly number[];
  declare slotMinutes: number;
  /** First shown time, `HH:mm`. */
  declare minTime: string;
  /** Last shown time, `HH:mm`. */
  declare maxTime: string;
  /** Time scrolled to when a time grid appears. */
  declare scrollTime: string;
  declare businessHours: WarSchedulerBusinessHours | null;
  /** Refuses bookings outside `businessHours`, instead of only shading. */
  declare businessHoursOnly: boolean;
  declare blockedTimes: readonly WarSchedulerBlockedTime[];
  declare readonly: boolean;
  declare agendaDays: number;
  /** Events a month day shows before "+N more". */
  declare maxEventsPerDay: number;
  /** Overrides the clock, for tests and demos. */
  declare now: WarSchedulerDate | null;
  /** Accessible name. */
  declare label: string;

  constructor() {
    super();
    this.view = 'week';
    this.date = '';
    this.views = ['day', 'week', 'work-week', 'month', 'agenda'];
    this.events = [];
    this.provider = null;
    this.resources = [];
    this.categories = [];
    this.timeZone = '';
    this.firstDay = undefined;
    this.workDays = [1, 2, 3, 4, 5];
    this.slotMinutes = 30;
    this.minTime = '00:00';
    this.maxTime = '24:00';
    this.scrollTime = '08:00';
    this.businessHours = null;
    this.businessHoursOnly = false;
    this.blockedTimes = [];
    this.readonly = false;
    this.agendaDays = 30;
    this.maxEventsPerDay = 3;
    this.now = null;
    this.label = '';
    setUpScheduler(this);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    const timer = setInterval(() => this.requestUpdate(), 60_000);
    this.disposables.add(() => clearInterval(timer));
    this.disposables.add(watchLocale(this, () => this.requestUpdate()));
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    getState(this).data.stop();
  }

  /** Shows the period before. */
  previous(): void {
    this.#getContext();
    setShownPeriod(this, -1);
  }

  /** Shows the next period. */
  next(): void {
    this.#getContext();
    setShownPeriod(this, 1);
  }

  /** Shows today. */
  today(): void {
    const { now } = this.#getContext();
    setShownDate(this, now - (now % DAY_MS));
  }

  /** Asks the provider again for the shown range. */
  refetch(): void {
    getState(this).data.reset();
  }

  /** The shown instants as ISO UTC strings, `end` excluded. */
  getRange(): { start: string; end: string } {
    const { range, zone } = this.#getContext();
    const iso = (wall: number) =>
      new Date(wallToInstant(wall, zone)).toISOString();
    return { start: iso(range.start), end: iso(range.end) };
  }

  /** Removes the highlight of the chosen time. */
  clearSelection(): void {
    getState(this).selection = undefined;
    this.requestUpdate();
  }

  /** Closes the details dialog. */
  closeDetails(): void {
    const state = getState(this);
    if (!state.isDetailsOpen) return;
    state.isDetailsOpen = false;
    this.emit('details-close', undefined);
    this.requestUpdate();
  }

  /** The last render's context, made now when there is none yet. */
  #getContext(): SchedulerContext {
    const expand = this.feature<typeof Recurrence>('recurrence')?.expand;
    const context = createContext(this, expand, false);
    getState(this).context = context;
    return context;
  }

  protected override getUpdateComplete(): Promise<boolean> {
    return this.getFeaturesSettled(super.getUpdateComplete());
  }

  protected override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    const state = getState(this);
    if (changed.has('provider') && this.hasUpdated) state.data.stop();
    const expand = this.feature<typeof Recurrence>('recurrence')?.expand;
    state.context = createContext(this, expand, typeof document !== 'undefined' && this.direction === 'rtl');
    for (const name of getNeededFeatures(this, state.context))
      if (!this.feature(name) && !state.hasFailed)
        void loadSchedulerFeature(this, name);
  }

  protected override firstUpdated(): void {
    loadEditing(this);
    // The first render matches the server's; the time line comes after.
    queueMicrotask(() => this.requestUpdate());
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    syncScheduler(this);
  }

  readonly #getFeature = <T>(name: string): T | undefined =>
    this.feature<T>(name);

  override render() {
    const ctx = getState(this).context!;
    return html`<div
      role="group"
      aria-label=${this.label || ctx.text('schedulerLabel')}
    >
      ${renderToolbar(this, ctx)}
      <div
        class="frame"
        @click=${(e: MouseEvent) => handleClick(this, e, this.#getFeature)}
        @keydown=${(e: KeyboardEvent) => handleKeydown(this, e, this.#getFeature)}
      >
        ${renderBody(this, this.#getFeature)}
      </div>
      <span id="hint" class="sr-only">${ctx.text('schedulerHint')}</span>
      ${renderDetails(this, ctx)}
    </div>`;
  }
}

defineWarElement('scheduler', WarScheduler);

declare global {
  interface HTMLElementTagNameMap {
    'war-scheduler': WarScheduler;
  }
}
