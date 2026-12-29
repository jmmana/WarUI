/**
 * Rules that can refuse a change and say why, downloaded only when an option asks for them
 * (CALE-A15-F02, F04, F22).
 */
import { getHeldEvents, getResourceLoad } from './conflict-layer.js';
import { validateRange, type Constraints } from './edit-math.js';
import type { EventApi } from './events.js';
import type { EditChange, ExtraOptions } from './extra-options.js';
import { resolveLocale } from './month.js';
import { CalendarRuleNotice, renderRevert } from './rule-notice.js';
import type { CalendarAttemptedChange, CalendarConstraint, CalendarConstraintContext, CalendarRefusedChange, CalendarRejection, CalendarRuleGuardHost } from './rule-types.js';

export type * from './rule-types.js';

const MESSAGES: Readonly<Record<string, string>> = {
  overlap: '{who} is already booked {from}–{to}.',
  capacity: '{who} has {remaining} of {capacity} left at that time.',
  'invalid-load': 'The load of an event must be a positive number.',
  'business-hours': 'That time is outside business hours.',
  'min-duration': 'The event must last at least {minutes} minutes.',
  'max-duration': 'The event can last at most {minutes} minutes.',
  'disabled-date': 'That day is not available.',
  'read-only': 'The calendar is read only.',
  'not-allowed': 'That change is not allowed.',
  custom: 'The change breaks the rule "{rule}".',
};
/** Reasons that `eventrejected` already had; a constraint keeps `not-allowed` there. */
const KNOWN = new Set(['overlap', 'business-hours', 'min-duration', 'max-duration', 'disabled-date', 'read-only']);
const SLOW_RULE_MS = 16;

export class CalendarRuleGuard {
  private pending: { change: CalendarAttemptedChange; reasons: CalendarRejection[] } | undefined;
  private isSilencing = false;
  private readonly notice: CalendarRuleNotice;

  constructor(private readonly host: CalendarRuleGuardHost) {
    this.notice = new CalendarRuleNotice(host);
  }

  /** The interaction options with the built-in rules moved here, so every broken rule is listed. */
  getOptions<T extends ExtraOptions>(options: T): T {
    return { ...options, eventOverlap: true, eventMinDuration: null, eventMaxDuration: null, eventConstrainToBusinessHours: false, eventAllow: (change: EditChange) => this.resolveVerdict(change) };
  }

  /** `false` when a move, resize or copy breaks a rule; then the answer of `beforeeventchange` and `eventAllow`. */
  resolveVerdict(change: EditChange): boolean | Promise<boolean> {
    const event = this.host.getEvent(change.id);
    const attempted: CalendarAttemptedChange = {
      kind: change.copy ? 'create' : change.kind,
      id: change.copy ? null : change.id,
      start: change.start,
      end: change.end!,
      allDay: event?.allDay ?? false,
      resourceIds: event?.resourceIds ?? [],
    };
    const reasons = this.getReasons(attempted, event);
    if (!reasons.length && !this.host.emit('beforeeventchange', { change: attempted, event } as never)) reasons.push(this.createReason('not-allowed', {}));
    if (reasons.length) return this.handleRefusal(attempted, reasons);
    const user = this.host.options().eventAllow;
    const verdict = user ? user(change) : true;
    if (verdict === true) return true;
    const refused = (): boolean => this.handleRefusal(attempted, [this.createReason('not-allowed', {})]);
    if (verdict === false) return refused();
    return verdict.then((allowed) => (allowed !== false ? true : refused()), refused);
  }

  /** Sees what the calendar is about to emit; `false` stops a create or an update of the editor. */
  handleFire(type: string, detail: Record<string, unknown>): boolean {
    if (type === 'eventrejected') {
      const { reason } = detail as { reason: string };
      const pending = this.pending ?? { change: null, reasons: [this.createReason(reason, {})] };
      this.pending = undefined;
      const first = pending.reasons[0]!.rule;
      if (reason === 'not-allowed' && KNOWN.has(first)) detail['reason'] = first;
      this.renderRefusal({ change: pending.change, event: detail['event'] as EventApi, reasons: pending.reasons });
      return true;
    }
    if (type !== 'beforeeventcreate' && type !== 'beforeeventupdate') return true;
    const event = (detail['event'] as EventApi | undefined) ?? null;
    const next = (detail['patch'] ?? detail) as { start: Date; end: Date; allDay: boolean };
    const change: CalendarAttemptedChange = {
      kind: event ? 'update' : 'create',
      id: event?.id ?? null,
      start: next.start,
      end: next.end,
      allDay: next.allDay,
      resourceIds: event?.resourceIds ?? [],
    };
    // Saving a title must not be refused for the time the event already has.
    if (event && event.start.getTime() === change.start.getTime() && event.renderEnd.getTime() === change.end.getTime()) return true;
    const reasons = this.getReasons(change, event);
    if (!reasons.length) return true;
    this.renderRefusal({ change, event, reasons });
    return false;
  }

  /** True once after a refusal: the general "rejected" announcement must not follow the message. */
  isMuting(): boolean {
    const isSilent = this.isSilencing;
    this.isSilencing = false;
    return isSilent;
  }

  /** Every broken rule, the most severe first. */
  getReasons(change: CalendarAttemptedChange, source: EventApi | null = null): CalendarRejection[] {
    const o = this.host.options();
    const reasons: CalendarRejection[] = [];
    const blocker = this.getBlocker(change);
    if (blocker) reasons.push(this.createReason('overlap', blocker));
    reasons.push(...this.getCapacityReasons(change, source));
    const isBroken = (rule: Partial<Constraints>): boolean =>
      validateRange(change.start, change.end, { minDuration: null, maxDuration: null, business: null, overlap: true, others: [], id: '', allDay: change.allDay, ...rule }) !== null;
    if (o.eventConstrainToBusinessHours && isBroken({ business: o })) reasons.push(this.createReason('business-hours', {}));
    if (o.eventMinDuration !== null && isBroken({ minDuration: o.eventMinDuration })) reasons.push(this.createReason('min-duration', { minutes: o.eventMinDuration }));
    if (o.eventMaxDuration !== null && isBroken({ maxDuration: o.eventMaxDuration })) reasons.push(this.createReason('max-duration', { minutes: o.eventMaxDuration }));
    return [...reasons, ...this.getConstraintReasons(change)];
  }

  /** Who holds the time, when a resource of the change does not allow overlaps. */
  private getBlocker(change: CalendarAttemptedChange): Record<string, string> | null {
    const global = this.host.options().eventOverlap;
    const resources = this.host.resources();
    const isPerResource = resources.some((r) => r.eventOverlap !== undefined || r.capacity !== undefined);
    for (const other of this.host.getEvents({ start: change.start, end: change.end })) {
      if (other.id === change.id || other.start >= change.end || other.renderEnd <= change.start) continue;
      const shared = change.resourceIds.filter((id) => other.resourceIds.includes(id));
      // A resource with a capacity is judged by its load, not by overlaps.
      const taken = shared.find((id) => {
        const resource = resources.find((r) => r.id === id);
        return resource?.capacity === undefined && !(resource?.eventOverlap ?? global);
      });
      const isApart = isPerResource && change.resourceIds.length > 0 && other.resourceIds.length > 0;
      if (shared.length ? taken === undefined : global || isApart) continue;
      const who = resources.find((r) => r.id === taken)?.title ?? other.title;
      const shown = this.host.getShown(other);
      return { who, from: this.formatTime(shown.start), to: this.formatTime(shown.renderEnd) };
    }
    return null;
  }

  /** The load of the changed event against what is left of each of its resources. */
  private getCapacityReasons(change: CalendarAttemptedChange, source: EventApi | null): CalendarRejection[] {
    const { loadField } = this.host.options();
    const resources = this.host.resources();
    const limited = resources.filter((r) => r.capacity !== undefined && change.resourceIds.includes(r.id));
    if (!limited.length) return [];
    const load = Number(source?.extendedProps[loadField] ?? 1);
    if (!(load > 0)) return [this.createReason('invalid-load', {})];
    const events = this.host.getEvents({ start: change.start, end: change.end }).filter((e) => e.id !== change.id);
    return limited.flatMap((resource) => {
      const { peak } = getResourceLoad({ events, resources, loadField, scope: 'resource' }, resource.id, change.start, change.end);
      const capacity = resource.capacity!;
      return peak + load > capacity ? [this.createReason('capacity', { who: resource.title, remaining: Math.max(0, capacity - peak), capacity })] : [];
    });
  }

  private getConstraintReasons(change: CalendarAttemptedChange): CalendarRejection[] {
    const constraints = this.host.options().constraints ?? [];
    if (!constraints.length) return [];
    const events = getHeldEvents(this.host.getEvents(null), this.host.getEvents()).map((e) =>
      Object.freeze({ id: e.id, title: e.title, start: new Date(e.start), end: new Date(e.renderEnd), allDay: e.allDay, resourceIds: Object.freeze([...e.resourceIds]), extendedProps: Object.freeze({ ...e.extendedProps }) }),
    );
    const resource = this.host.resources().find((r) => r.id === change.resourceIds[0]);
    return constraints.flatMap((constraint) => {
      const context: CalendarConstraintContext = Object.freeze({
        change: Object.freeze({ ...change, start: new Date(change.start), end: new Date(change.end), resourceIds: Object.freeze([...change.resourceIds]) }),
        events: Object.freeze([...events]),
        resource: resource ? Object.freeze({ ...resource }) : null,
      });
      const began = performance.now();
      let answer: ReturnType<CalendarConstraint['validate']>;
      try {
        answer = constraint.validate(context);
      } catch (error) {
        console.error(`WarCalendar: constraint "${constraint.id}" threw; the change is refused.`, error);
        answer = false;
      }
      if (performance.now() - began > SLOW_RULE_MS) console.warn(`WarCalendar: constraint "${constraint.id}" is slow.`);
      if (answer !== false && (typeof answer !== 'object' || answer === null)) return [];
      const found = answer === false ? {} : answer;
      return [this.createReason(constraint.id, found.params ?? {}, found.message ?? constraint.message)];
    });
  }

  /** The reason with its text: `messages`, then the rule's own, then English; `formatRejection` has the last word. */
  private createReason(rule: string, params: Record<string, string | number>, own?: string): CalendarRejection {
    const o = this.host.options();
    const given: unknown = o.messages?.[rule];
    if (given !== undefined && typeof given !== 'string') console.error(`WarCalendar: messages["${rule}"] is not a string.`);
    const template = [given, own, MESSAGES[rule]].find((text) => typeof text === 'string') ?? MESSAGES['custom']!;
    const values: Record<string, string | number> = { rule, ...params };
    const message = template.replace(/\{(\w+)\}/g, (all, key: string) => String(values[key] ?? all));
    const reason = { rule, message, params };
    return { ...reason, message: this.formatReason(reason) ?? message };
  }

  /** The text of `formatRejection`; one that fails leaves the built-in message and the change refused. */
  private formatReason(reason: CalendarRejection): string | null {
    try {
      const text: unknown = this.host.options().formatRejection?.(reason);
      return typeof text === 'string' ? text : null;
    } catch (error) {
      console.error('WarCalendar: formatRejection threw.', error);
      return null;
    }
  }

  /** Takes away the message, its listener and its timers. */
  destroy(): void {
    this.notice.destroy();
  }

  private formatTime(date: Date): string {
    const { locale } = this.host.options();
    return new Intl.DateTimeFormat(locale ? resolveLocale(locale) : undefined, { hour: 'numeric', minute: '2-digit' }).format(date);
  }

  private handleRefusal(change: CalendarAttemptedChange, reasons: CalendarRejection[]): false {
    this.pending = { change, reasons };
    if (this.host.options().revertOnReject === 'animate') renderRevert(this.host, change);
    return false;
  }

  /** Emits `eventchangerejected`, announces the message and shows it. */
  private renderRefusal(refused: CalendarRefusedChange): void {
    this.isSilencing = true;
    this.host.emit('eventchangerejected', refused as never);
    this.notice.render(refused.reasons.map((reason) => reason.message).join(' '), refused.event?.id);
  }
}
