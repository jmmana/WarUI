import type {
  WarToastClock,
  WarToastSnapshot,
  WarToasterStore,
} from './toast-store.js';

export type WarToastPoliteness = 'polite' | 'assertive';

export interface WarToastAnnouncement {
  text: string;
  politeness: WarToastPoliteness;
  at: number;
  toastId?: string;
}

export interface WarToastAnnounceConfig {
  /** Shortest time between two live-region writes. `0` writes at once. */
  minAnnounceGap: number;
  /** When more than this many wait, the polite ones become one summary. `0` turns it off. */
  batchThreshold: number;
  /** Summary text; `{count}` is replaced. */
  batchTemplate: string;
  /** Start the spoken text with the severity, such as "Error:". */
  severityPrefix: boolean;
  /** Words for the prefix per type. */
  severityLabels: Record<string, string>;
  /** Called for each write. */
  onAnnounce?: (announcement: WarToastAnnouncement) => void;
}

export const announceDefaults: WarToastAnnounceConfig = {
  minAnnounceGap: 0,
  batchThreshold: 0,
  batchTemplate: '{count} new notifications',
  severityPrefix: false,
  severityLabels: {
    info: 'Information',
    success: 'Success',
    warning: 'Warning',
    error: 'Error',
    loading: 'Loading',
  },
};

/** What a screen reader says: your `announceText`, or severity, title and description. */
export function composeAnnouncement(
  toast: Pick<WarToastSnapshot, 'message' | 'description' | 'type'> & {
    announceText?: string;
  },
  config: Pick<
    WarToastAnnounceConfig,
    'severityPrefix' | 'severityLabels'
  > = announceDefaults,
): string {
  if (toast.announceText) return toast.announceText;
  const text = (value: unknown) =>
    typeof value === 'string'
      ? value
      : ((value as Node | undefined)?.textContent ?? '');
  const prefix = config.severityPrefix
    ? config.severityLabels[toast.type]
    : undefined;
  const parts = [text(toast.message), text(toast.description)].filter(Boolean);
  return `${prefix ? `${prefix}: ` : ''}${parts.join('. ')}`.trim();
}

type Sink = (announcement: WarToastAnnouncement) => void;

/** Queue in front of the live regions: gaps, batching and assertive-first. */
export class WarToastAnnouncer {
  readonly config: WarToastAnnounceConfig = {
    ...announceDefaults,
    severityLabels: { ...announceDefaults.severityLabels },
  };
  private queue: WarToastAnnouncement[] = [];
  private sinks = new Set<Sink>();
  private lastWrite = Number.NEGATIVE_INFINITY;
  private timer?: ReturnType<typeof setTimeout>;

  constructor(private clock: () => WarToastClock) {}

  configure(input: Partial<WarToastAnnounceConfig>): void {
    const { severityLabels, ...rest } = input;
    Object.assign(this.config, rest);
    if (severityLabels)
      Object.assign(this.config.severityLabels, severityLabels);
  }

  /** Receives every write; the live-region element and test recorders use this. */
  subscribe(sink: Sink): () => void {
    this.sinks.add(sink);
    return () => this.sinks.delete(sink);
  }

  get pending(): number {
    return this.queue.length;
  }

  announce(
    text: string,
    politeness: WarToastPoliteness = 'polite',
    toastId?: string,
  ): void {
    if (!text) return;
    this.queue.push({ text, politeness, at: this.clock().now(), toastId });
    this.drain();
  }

  /** Writes everything waiting now, ignoring the gap. */
  flush(): void {
    this.clock().clearTimeout(this.timer);
    this.timer = undefined;
    while (this.queue.length) this.write();
  }

  private write(): void {
    const { batchThreshold, batchTemplate } = this.config;
    // Assertive messages go first, in arrival order.
    this.queue.sort(
      (a, b) =>
        Number(b.politeness === 'assertive') -
        Number(a.politeness === 'assertive'),
    );
    const polite = this.queue.filter((a) => a.politeness === 'polite');
    let next: WarToastAnnouncement;
    if (
      batchThreshold > 0 &&
      this.queue.length > batchThreshold &&
      polite.length > 1
    ) {
      const first = this.queue[0]!;
      if (first.politeness === 'assertive') next = this.queue.shift()!;
      else {
        next = {
          text: batchTemplate.replace('{count}', String(polite.length)),
          politeness: 'polite',
          at: this.clock().now(),
        };
        this.queue = this.queue.filter((a) => a.politeness !== 'polite');
      }
    } else next = this.queue.shift()!;
    this.lastWrite = this.clock().now();
    this.config.onAnnounce?.(next);
    for (const sink of this.sinks) sink(next);
  }

  private drain(): void {
    if (this.timer !== undefined) return;
    const wait =
      this.lastWrite + this.config.minAnnounceGap - this.clock().now();
    if (wait <= 0) {
      this.write();
      if (this.queue.length) this.schedule();
      return;
    }
    this.schedule(wait);
  }

  private schedule(wait = this.config.minAnnounceGap): void {
    if (this.timer !== undefined) return;
    this.timer = this.clock().setTimeout(
      () => {
        this.timer = undefined;
        if (this.queue.length) this.write();
        if (this.queue.length) this.schedule();
      },
      Math.max(0, wait),
    );
  }
}

export interface WarToastAnnouncementRecorder {
  readonly entries: readonly WarToastAnnouncement[];
  /** Write what is still queued, then return all entries. */
  flush(): readonly WarToastAnnouncement[];
  clear(): void;
  stop(): void;
}

/** Collects what would be spoken, for tests. */
export function createAnnouncementRecorder(
  store: WarToasterStore,
): WarToastAnnouncementRecorder {
  const entries: WarToastAnnouncement[] = [];
  const off = store.announcer.subscribe((a) => entries.push(a));
  return {
    entries,
    flush() {
      store.announcer.flush();
      return entries;
    },
    clear() {
      entries.length = 0;
    },
    stop: off,
  };
}

/** Same data under the capture name: `{ records, stopCapture }`. */
export function captureAnnouncements(store: WarToasterStore): {
  records: readonly WarToastAnnouncement[];
  stopCapture(): void;
  clear(): void;
} {
  const recorder = createAnnouncementRecorder(store);
  return {
    records: recorder.entries,
    stopCapture: () => recorder.stop(),
    clear: () => recorder.clear(),
  };
}
