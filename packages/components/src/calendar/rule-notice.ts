/** How a refused change is announced and shown, downloaded with the rules (CALE-A15-F02, F04). */
import { setPlacementUnder } from './conflict-layer.js';
import type { CalendarAttemptedChange, CalendarRuleGuardHost } from './rule-types.js';

const RIGHT_TO_LEFT = new Set(['ar', 'fa', 'he', 'ur']);

/** The element of an event, compared by value so an id needs no escaping. */
function getEventElement(root: HTMLElement, id: string): HTMLElement | undefined {
  return [...root.querySelectorAll<HTMLElement>('[data-event-id]')].find((element) => element.dataset['eventId'] === id);
}

/** Slides the event back from where it was dropped. */
export function renderRevert(host: CalendarRuleGuardHost, change: CalendarAttemptedChange): void {
  const event = change.id === null ? null : host.getEvent(change.id);
  const root = host.root();
  const element = event && root && getEventElement(root, event.id);
  if (!element || element.ownerDocument.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  const minutesOfDay = (date: Date): number => date.getHours() * 60 + date.getMinutes();
  const days = Math.round((new Date(change.start).setHours(0, 0, 0, 0) - new Date(event.start).setHours(0, 0, 0, 0)) / 86_400_000);
  const dx = days * (element.closest<HTMLElement>('[data-date]')?.offsetWidth ?? 0);
  const dy = (minutesOfDay(change.start) - minutesOfDay(event.start)) * host.pixelsPerMinute();
  element.animate?.([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'translate(0, 0)' }], { duration: 200, easing: 'ease-out' });
}

/** The alert region every refusal is announced in, and the toast or tooltip that shows it. */
export class CalendarRuleNotice {
  private alert: HTMLElement | undefined;
  private note: HTMLElement | undefined;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private speech: ReturnType<typeof setTimeout> | undefined;
  private said = '';
  /** Grows with every message and with Escape; a search started for an older one is dropped. */
  version = 0;
  private readonly handleEscape = (e: KeyboardEvent): void => {
    if (e.key !== 'Escape') return;
    this.version++;
    this.closeNote();
  };

  constructor(private readonly host: CalendarRuleGuardHost) {}

  /** Announces `text`, and shows it unless the mode is `none`. With choices or `isShown` it is always shown; with choices it stays. */
  render(text: string, eventId: string | undefined, choices: readonly { label: string; press: () => void }[] = [], isFocused = false, isShown = false): void {
    const root = this.host.root();
    if (!root) return;
    if (!this.alert?.isConnected) {
      this.alert = root.ownerDocument.createElement('div');
      this.alert.className = 'war-calendar__rejection-alert';
      this.alert.setAttribute('role', 'alert');
      this.alert.style.cssText = 'position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap';
      root.append(this.alert);
    }
    this.version++;
    // The buttons that arrive under a message already read do not read it again.
    if (!choices.length || text !== this.said) this.renderSpeech(text);
    this.renderNote(root, text, eventId, choices, isShown || !!choices.length);
    if (isFocused) this.note?.querySelector('button')?.focus();
  }

  private renderSpeech(text: string): void {
    const alert = this.alert!;
    this.said = text;
    // Emptied first so the same message is read again; many refusals in a row end in one.
    alert.textContent = '';
    clearTimeout(this.speech);
    this.speech = setTimeout(() => {
      alert.textContent = text;
    }, 50);
  }

  private renderNote(root: HTMLElement, text: string, eventId: string | undefined, choices: readonly { label: string; press: () => void }[], isShown: boolean): void {
    this.closeNote();
    const o = this.host.options();
    const asked = o.rejectionFeedback?.mode ?? (o.rejectionFeedback ? 'toast' : 'none');
    const mode = asked === 'none' && isShown ? 'toast' : asked;
    if (mode === 'none') return;
    const note = root.ownerDocument.createElement('div');
    note.className = `war-calendar__rejection war-calendar__rejection--${mode}`;
    // The alert region already speaks it; buttons must stay reachable.
    if (!choices.length) note.setAttribute('aria-hidden', 'true');
    note.textContent = text;
    for (const choice of choices) {
      const button = root.ownerDocument.createElement('button');
      button.type = 'button';
      button.textContent = choice.label;
      button.style.cssText = 'display:block;margin-block-start:0.25rem';
      button.addEventListener('click', choice.press);
      note.append(button);
    }
    note.dir = RIGHT_TO_LEFT.has((o.locale ?? '').split('-')[0]!.toLowerCase()) ? 'rtl' : 'auto';
    note.style.cssText =
      'position:absolute;z-index:20;inline-size:max-content;max-inline-size:min(24rem,100%);box-sizing:border-box;padding:0.5rem 0.75rem;font-size:0.875rem;border:2px solid currentColor;border-radius:var(--war-radius-sm, 0.25rem);background:var(--war-color-surface, Canvas);color:var(--war-color-on-surface, CanvasText)';
    root.append(note);
    const target = mode === 'tooltip' && eventId !== undefined ? getEventElement(root, eventId) : undefined;
    if (target) setPlacementUnder(root, target, note);
    else {
      note.style.insetBlockEnd = '0.5rem';
      note.style.insetInlineEnd = '0.5rem';
    }
    this.note = note;
    root.ownerDocument.addEventListener('keydown', this.handleEscape);
    if (!choices.length) this.timer = setTimeout(() => this.closeNote(), o.rejectionFeedback?.duration ?? 4000);
  }

  /** Removes the message and what was still going to be announced. */
  destroy(): void {
    this.version++;
    clearTimeout(this.speech);
    this.closeNote();
  }

  /** Removes the visible message. */
  closeNote(): void {
    clearTimeout(this.timer);
    this.note?.ownerDocument.removeEventListener('keydown', this.handleEscape);
    this.note?.remove();
    this.note = undefined;
  }
}
