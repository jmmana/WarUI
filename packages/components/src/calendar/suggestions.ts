/** Other times offered in the message of a refused move (CALE-A15-F20). */
import type { EventApi } from './events.js';
import { resolveLocale } from './month.js';
import type { CalendarRuleNotice } from './rule-notice.js';
import { formatText } from './rule-text.js';
import type { CalendarAttemptedChange, CalendarRefusedChange, CalendarRejection, CalendarRuleGuardHost, CalendarSlot } from './rule-types.js';
import { isDateDisabled } from './selection.js';
import { createTurns } from './slice-turn.js';

/** Days searched on each side of the refused time. */
const SEARCH_DAYS = 7;

export class CalendarRuleSuggestions {
  private isKeyboard = false;
  private readonly listened = new WeakSet<HTMLElement>();

  constructor(
    private readonly host: CalendarRuleGuardHost,
    private readonly notice: CalendarRuleNotice,
    private readonly getReasons: (change: CalendarAttemptedChange, source: EventApi | null) => CalendarRejection[],
    private readonly createReason: (rule: string) => CalendarRejection,
  ) {}

  /** Watches whether the last move came from the keyboard. */
  refresh(): void {
    const root = this.host.root();
    if (!root || this.listened.has(root)) return;
    this.listened.add(root);
    root.addEventListener('keydown', () => (this.isKeyboard = true), true);
    root.addEventListener('pointerdown', () => (this.isKeyboard = false), true);
  }

  /** The message of a refusal, with buttons for other times when `suggestions` asks for them. */
  renderRefusal({ change, event, reasons }: CalendarRefusedChange): void {
    const text = reasons.map((reason) => reason.message).join(' ');
    const isAsked = !!this.host.options().suggestions?.enabled && !!change && !!event && (change.kind === 'move' || change.kind === 'update');
    if (!isAsked || reasons.some((reason) => reason.rule === 'locked')) return this.notice.render(text, event?.id);
    this.renderOffer(text, event, change);
  }

  /** The message at once; the other times follow, found in slices so the page stays usable. */
  private renderOffer(text: string, event: EventApi, change: CalendarAttemptedChange): void {
    const search = this.getSuggestions(event, change);
    const first = search.next();
    if (first.done) return this.renderChoices(text, event, change, first.value);
    this.notice.render(text, event.id, [], false, true);
    void this.resolveSearch(search, first.value, { text, event, change });
  }

  /** Ends a long search; its result is dropped when another message or change came meanwhile. */
  private async resolveSearch(
    search: Generator<Promise<void>, CalendarSlot[]>,
    turn: Promise<void>,
    { text, event, change }: { text: string; event: EventApi; change: CalendarAttemptedChange },
  ): Promise<void> {
    const { version } = this.notice;
    const data = this.getDataKey();
    let next: Promise<void> = turn;
    for (;;) {
      await next;
      if (version !== this.notice.version) return;
      const step = search.next();
      if (step.done) {
        if (data === this.getDataKey()) this.renderChoices(text, event, change, step.value);
        return;
      }
      next = step.value;
    }
  }

  private getDataKey(): string {
    return this.host.getEvents(null).map((e) => `${e.id} ${e.start.getTime()} ${e.renderEnd.getTime()} ${e.resourceIds.join()}`).join('|');
  }

  private renderChoices(text: string, event: EventApi, change: CalendarAttemptedChange, found: readonly CalendarSlot[]): void {
    const message = found.length ? text : `${text} ${this.createReason('no-suggestions').message}`;
    this.notice.render(message, event.id, found.map((slot) => ({ label: this.formatSlot(slot), press: () => this.handleAccept(event.id, change, slot) })), this.isKeyboard, true);
  }

  /** The resources tried for each time: the attempted ones first, then each other one if the strategy allows. */
  private getTargets(own: readonly string[]): (readonly string[])[] {
    const all = this.host.resources().map((r) => r.id);
    if ((this.host.options().suggestions?.strategy ?? 'same-resource') === 'same-resource' || !all.length) return [own];
    return [own, ...all.filter((id) => !own.includes(id)).map((id) => [id])];
  }

  /** The nearest times the event could move to, closest first; yields when the page needs a turn. */
  private *getSuggestions(event: EventApi, change: CalendarAttemptedChange): Generator<Promise<void>, CalendarSlot[]> {
    const pause = createTurns();
    const o = this.host.options();
    const count = Math.min(5, Math.max(1, o.suggestions?.count ?? 3));
    const isOnePerTime = o.suggestions?.strategy === 'nearest-time';
    const step = (o.snapMinutes ?? 30) * 60_000;
    const length = change.end.getTime() - change.start.getTime();
    const targets = this.getTargets(change.resourceIds);
    const out: CalendarSlot[] = [];
    for (let n = 0; n <= (SEARCH_DAYS * 86_400_000) / step && out.length < count; n++) {
      for (const offset of n ? [-n * step, n * step] : [0]) {
        const start = new Date(change.start.getTime() + offset);
        const end = new Date(start.getTime() + length);
        const free: (readonly string[])[] = [];
        for (const resourceIds of targets) {
          if (this.isValid(event, { ...change, start, end, resourceIds })) free.push(resourceIds);
          const turn = pause();
          if (turn) yield turn;
        }
        out.push(...(isOnePerTime ? free.slice(0, 1) : free).map((ids) => ({ start, end, resourceId: ids[0] ?? null })));
      }
    }
    return out.slice(0, count);
  }

  private isValid(event: EventApi, change: CalendarAttemptedChange): boolean {
    const o = this.host.options();
    const isSame = change.start.getTime() === event.start.getTime() && change.resourceIds.join() === event.resourceIds.join();
    if (isSame || isDateDisabled(o, change.start) || isDateDisabled(o, new Date(change.end.getTime() - 1))) return false;
    return !this.getReasons(change, event).length;
  }

  /** Checks the suggestion again, because the data may have changed, and applies it. */
  private handleAccept(id: string, refused: CalendarAttemptedChange, slot: CalendarSlot): void {
    const event = this.host.getEvent(id);
    if (!event) return this.notice.destroy();
    const resourceIds = slot.resourceId === null || refused.resourceIds.includes(slot.resourceId) ? [...refused.resourceIds] : [slot.resourceId];
    const change = { ...refused, start: new Date(slot.start), end: new Date(slot.end), resourceIds };
    const apply = (isAllowed: boolean): void => {
      // Asked again after an asynchronous answer: the time may have been taken meanwhile.
      if (!isAllowed || !this.isValid(event, change)) return this.renderOffer(this.createReason('taken').message, event, refused);
      const updated = this.host.updateEvent(id, { start: change.start, end: change.end, resourceIds });
      if (!updated) return;
      this.notice.render(formatText(this.host.options().messages, 'moved', '{title} moved to {time}.', { title: updated.title, time: this.formatSlot(slot) }), id);
      this.host.emit('suggestionAccepted', { event: updated, suggestion: slot } as never);
    };
    const answer = this.host.options().eventAllow?.({ id, start: change.start, end: change.end, previousStart: event.start, previousEnd: event.end, kind: 'move', copy: false }) ?? true;
    if (typeof answer === 'boolean') apply(answer);
    else void answer.then((isAllowed) => apply(isAllowed !== false), () => apply(false));
  }

  private formatSlot(slot: CalendarSlot): string {
    const { locale } = this.host.options();
    const shown = this.host.getShown({ start: slot.start, end: slot.start, renderEnd: slot.start } as EventApi).start;
    const when = new Intl.DateTimeFormat(locale ? resolveLocale(locale) : undefined, { weekday: 'short', hour: 'numeric', minute: '2-digit' }).format(shown);
    const resource = this.host.resources().find((r) => r.id === slot.resourceId);
    return resource ? `${when}, ${resource.title ?? resource.id}` : when;
  }
}
