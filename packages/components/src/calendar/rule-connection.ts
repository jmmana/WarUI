/**
 * The part of the rules that is always there: it knows whether an option asks for them, downloads
 * them and passes calls on (CALE-A15-F02, F04, F22).
 */
import type { CalendarRuleGuard } from './rule-guard.js';
import type { CalendarRuleGuardHost } from './rule-types.js';
import type { ExtraOptions } from './extra-options.js';

export class CalendarRuleConnection {
  private guard: CalendarRuleGuard | undefined;

  constructor(private readonly host: CalendarRuleGuardHost) {}

  private isAsked(): boolean {
    const o = this.host.options();
    if (o.rejectionFeedback || o.formatRejection || o.messages || o.constraints?.length || o.revertOnReject) return true;
    return this.host.resources().some((r) => r.eventOverlap !== undefined || r.capacity !== undefined);
  }

  /** The rules are downloaded only when an option asks for them. */
  async load(): Promise<void> {
    if (this.guard || !this.isAsked()) return;
    const { CalendarRuleGuard: Guard } = await import('./rule-guard.js');
    this.guard ??= new Guard(this.host);
  }

  getOptions<T extends ExtraOptions>(options: T): T {
    if (!this.isAsked()) return options;
    if (this.guard) return this.guard.getOptions(options);
    // A change made while the rules are still arriving waits for them.
    return { ...options, eventAllow: (change) => this.load().then(() => this.guard?.resolveVerdict(change) ?? true) };
  }

  /** `false` stops a create or an update of the editor. */
  handleFire(type: string, detail: Record<string, unknown>): boolean {
    return !this.isAsked() || (this.guard?.handleFire(type, detail) ?? true);
  }

  destroy(): void {
    this.guard?.destroy();
  }

  isMuting(): boolean {
    return this.guard?.isMuting() ?? false;
  }
}
