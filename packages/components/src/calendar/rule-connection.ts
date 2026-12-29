/**
 * The part of the rules that is always there: it knows whether an option asks for them, downloads
 * them and passes calls on (CALE-A15-F02, F04, F22).
 */
import type { CalendarRuleGuard } from './rule-guard.js';
import type { CalendarRuleGuardHost } from './rule-types.js';
import type { ExtraOptions } from './extra-options.js';
import type { EventInput } from './events.js';

/** The fields that say when or where an event is. */
const PLACING = ['start', 'end', 'allDay', 'duration', 'recurrence', 'rrule', 'exdates', 'resourceId', 'resourceIds'];

export class CalendarRuleConnection {
  private guard: CalendarRuleGuard | undefined;

  constructor(readonly host: CalendarRuleGuardHost) {}

  private isAsked(): boolean {
    const o = this.host.options();
    const asked = [o.rejectionFeedback, o.formatRejection, o.messages, o.constraints?.length, o.revertOnReject, o.blackouts?.length, o.lockMode, o.clampDuration, o.showBuffers, o.dependencies?.length, o.dragFeedback, o.suggestions?.enabled, o.freeBusy?.enabled];
    if (asked.some(Boolean) || [o.bufferBefore, o.bufferAfter, o.minNotice, o.maxHorizon].some((v) => v !== null)) return true;
    const own = ['eventOverlap', 'capacity', 'bufferBefore', 'bufferAfter', 'availability', 'rules'] as const;
    return this.host.resources().some((r) => own.some((key) => r[key] !== undefined));
  }

  /** The rules are downloaded only when an option asks for them; called after each layout. */
  async load(): Promise<void> {
    if (!this.guard && !this.isAsked()) return;
    // The strips replace the events: they leave the page at once, titles included, before any download.
    if (this.host.options().freeBusy?.enabled) for (const e of this.host.root()?.querySelectorAll('[data-event-id]') ?? []) e.remove();
    // Once downloaded, the marks are drawn in the same turn as the layout.
    (this.guard ?? (await this.getGuard())).refresh();
  }

  /** The rules, downloaded if they were not yet. */
  async getGuard(): Promise<CalendarRuleGuard> {
    if (!this.guard) {
      const { CalendarRuleGuard: Guard } = await import('./rule-guard.js');
      this.guard ??= new Guard(this.host);
    }
    return this.guard;
  }

  /**
   * Whether an add or an update by code gives a load that is not a positive number; then the refusal
   * is reported as every other one. An event without a load, or one that keeps its old value, passes.
   */
  isLoadRefused(input: Partial<EventInput>, id: string | null, isFieldSet: boolean): boolean {
    // Without rules and a `loadField` of the page, `load` is the app's own data, kept as before.
    if (!isFieldSet && !this.isAsked()) return false;
    const { loadField } = this.host.options();
    const load = input.extendedProps?.[loadField] ?? (input as Record<string, unknown>)[loadField];
    if (load === undefined || load === null || Number(load) > 0 || (id !== null && load === this.host.getEvent(id)?.extendedProps[loadField])) return false;
    void this.getGuard().then((guard) => guard.handleInvalidLoad(input, id));
    return true;
  }

  /** Whether `lockMode` holds this event. */
  isEventLocked(id: string): boolean {
    return !!this.host.options().lockMode && this.host.getEvent(id)?.extendedProps['locked'] === true;
  }

  /** Whether code may not change this event without `force`; `position-only` lets what does not place it be edited. */
  isProtected(id: string, patch: Readonly<Record<string, unknown>> | null): boolean {
    if (!this.isEventLocked(id)) return false;
    if (this.host.options().lockMode === 'full' || !patch) return true;
    const props = patch['extendedProps'] as Record<string, unknown> | undefined;
    const held = this.host.getEvent(id)!.extendedProps;
    return PLACING.some((key) => key in patch) || (!!props && ['rrule', 'exdates'].some((key) => props[key] !== held[key]));
  }

  getOptions<T extends ExtraOptions>(options: T): T {
    if (!this.isAsked()) return options;
    if (this.guard) return this.guard.getOptions(options);
    // A change made while the rules are still arriving waits for them.
    return { ...options, eventAllow: (change) => this.load().then(() => this.guard?.resolveVerdict(change) ?? true) };
  }

  /** `false` stops a create, an update or a delete of the editor. */
  handleFire(type: string, detail: Record<string, unknown>): boolean {
    if (!this.isAsked()) return true;
    if (this.guard) return this.guard.handleFire(type, detail);
    // The editor cannot wait: what arrives before the rules is held back, and the form stays open to save again.
    if (!type.startsWith('beforeevent')) return true;
    void this.load();
    return false;
  }

  destroy(): void {
    this.guard?.destroy();
  }

  isMuting(): boolean {
    return this.guard?.isMuting() ?? false;
  }
}
