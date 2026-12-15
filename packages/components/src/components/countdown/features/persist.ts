import type { WarCountdown } from '../war-countdown.js';

/** The run state the core keeps private, shared with persist and sync. */
interface Internals {
  persistKey: string | undefined;
  persistStorage: 'local' | 'session';
  syncKey: string | undefined;
  ownerDocument: Document;
  startedAt: number | undefined;
  shift: number;
  pausedAt: number | undefined;
  lastSnapshot: string;
  channel: BroadcastChannel | undefined;
  usesStart(): boolean;
  apply(raw: string): void;
}

function storage(self: Internals): Storage | undefined {
  try {
    const view = self.ownerDocument.defaultView;
    return self.persistStorage === 'session'
      ? view?.sessionStorage
      : view?.localStorage;
  } catch {
    return undefined;
  }
}

function snapshot(self: Internals): string {
  return self.startedAt === undefined
    ? ''
    : JSON.stringify({
        s: self.startedAt,
        h: self.shift,
        p: self.pausedAt ?? null,
      });
}

/** Restores a stored run (absolute start time) after a reload. */
export function restore(host: WarCountdown): void {
  const self = host as unknown as Internals;
  const key = self.persistKey;
  if (!key || !self.usesStart() || self.startedAt !== undefined) return;
  const raw = storage(self)?.getItem(`war-countdown:${key}`);
  if (raw) self.apply(raw);
}

export function openSync(host: WarCountdown): void {
  const self = host as unknown as Internals;
  self.channel?.close();
  self.channel = undefined;
  const key = self.syncKey;
  if (!key || typeof BroadcastChannel !== 'function') return;
  self.channel = new BroadcastChannel(`war-countdown:${key}`);
  self.channel.onmessage = (event: MessageEvent<string>) => {
    if (typeof event.data === 'string' && event.data !== self.lastSnapshot)
      self.apply(event.data);
  };
}

/** Writes the run to storage and other tabs whenever it changes. */
export function publish(host: WarCountdown): void {
  const self = host as unknown as Internals;
  const raw = snapshot(self);
  if (raw === self.lastSnapshot) return;
  self.lastSnapshot = raw;
  const key = self.persistKey;
  if (key) {
    try {
      const store = storage(self);
      if (raw) store?.setItem(`war-countdown:${key}`, raw);
      else store?.removeItem(`war-countdown:${key}`);
    } catch {
      /* storage is optional */
    }
  }
  self.channel?.postMessage(raw);
}
