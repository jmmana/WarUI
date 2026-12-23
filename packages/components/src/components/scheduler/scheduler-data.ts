import { wallToInstant } from '@warlockcode/warui-core/datetime/zone';
import type { WarSchedulerEvent } from '@warlockcode/warui-core/scheduler/types';
import type { SchedulerContext } from './scheduler-context.js';
import type { WarScheduler } from './war-scheduler.js';

/** The events shown: the `events` array, or what the provider returned. */
export class SchedulerData {
  private loaded: readonly WarSchedulerEvent[] = [];
  private request?: AbortController;
  private key = '';
  isLoading = false;
  hasError = false;

  constructor(private readonly host: WarScheduler) {}

  get events(): readonly WarSchedulerEvent[] {
    if (this.host.provider) return this.loaded;
    return this.host.events ?? [];
  }

  /** Asks the provider for the range, unless it already has. */
  sync(ctx: SchedulerContext): void {
    const provider = this.host.provider;
    if (!provider) return;
    const iso = (wall: number) =>
      new Date(wallToInstant(wall, ctx.zone)).toISOString();
    const start = iso(ctx.range.start);
    const end = iso(ctx.range.end);
    const key = `${start}|${end}`;
    if (key === this.key) return;
    this.key = key;
    void this.load(start, end);
  }

  /** Forgets the range, so that the next render asks again. */
  reset(): void {
    this.key = '';
    this.host.requestUpdate();
  }

  stop(): void {
    this.request?.abort();
    this.key = '';
  }

  /** Puts `next` where the event `id` is. */
  replace(id: string, next: readonly WarSchedulerEvent[]): void {
    const swap = (list: readonly WarSchedulerEvent[]) =>
      list.flatMap((event) => (event.id === id ? next : [event]));
    if (this.host.provider) this.loaded = swap(this.loaded);
    else this.host.events = swap(this.host.events);
    this.host.requestUpdate();
  }

  private async load(start: string, end: string): Promise<void> {
    this.request?.abort();
    const request = new AbortController();
    this.request = request;
    this.isLoading = true;
    this.hasError = false;
    this.host.requestUpdate();
    try {
      const { signal } = request;
      const events = await this.host.provider!({ start, end, signal });
      if (this.request !== request || signal.aborted) return;
      this.loaded = events;
    } catch (error) {
      if (this.request !== request || request.signal.aborted) return;
      this.hasError = true;
      this.host.dispatchEvent(
        new CustomEvent('war-load-error', {
          detail: { error },
          bubbles: true,
          composed: true,
        }),
      );
    }
    this.isLoading = false;
    this.host.requestUpdate();
  }
}
