import type { WarPivotGridPoliteness } from './pivot-a11-types.js';

/* --------------------------- F11 announcer -------------------------- */

export interface WarPivotGridAnnouncement {
  message: string;
  politeness: WarPivotGridPoliteness;
}


/**
 * One debounced announcer: several requests within the window produce one
 * message that reflects the last state. `beforeAnnounce` may change or cancel.
 */
export class WarPivotGridAnnouncer {
  private timer: ReturnType<typeof setTimeout> | undefined;
  private progress: ReturnType<typeof setTimeout> | undefined;
  private pending: WarPivotGridAnnouncement | undefined;
  private isProgressSent = false;
  readonly log: WarPivotGridAnnouncement[] = [];
  enabled = true;
  debounceMs = 150;
  progressMs = 2000;
  before:
    | ((a: WarPivotGridAnnouncement) => WarPivotGridAnnouncement | false | void)
    | undefined;
  constructor(private readonly write: (a: WarPivotGridAnnouncement) => void) {}

  announce(
    message: string,
    politeness: WarPivotGridPoliteness = 'polite',
    immediate = false,
  ): void {
    if (!this.enabled || !message) return;
    if (politeness === 'assertive' || immediate) {
      clearTimeout(this.timer);
      this.pending = undefined;
      this.handleAnnouncement({ message, politeness });
      return;
    }
    this.pending = { message, politeness };
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      const p = this.pending;
      this.pending = undefined;
      if (p) this.handleAnnouncement(p);
    }, this.debounceMs);
  }

  private handleAnnouncement(a: WarPivotGridAnnouncement): void {
    let out: WarPivotGridAnnouncement = a;
    if (this.before) {
      const r = this.before({ ...a });
      if (r === false) return;
      if (r) out = r;
    }
    if (!out.message) return;
    this.log.push(out);
    this.write(out);
  }

  /** A calculation started: at most one still-working message after the threshold. */
  startWork(message: string): void {
    this.isProgressSent = false;
    clearTimeout(this.progress);
    this.progress = setTimeout(() => {
      if (!this.isProgressSent) {
        this.isProgressSent = true;
        this.announce(message, 'polite', true);
      }
    }, this.progressMs);
  }

  endWork(): void {
    clearTimeout(this.progress);
    this.progress = undefined;
  }

  dispose(): void {
    clearTimeout(this.timer);
    clearTimeout(this.progress);
  }
}
