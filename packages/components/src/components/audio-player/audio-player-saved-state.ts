/** Stored settings and position, cross-tab sync and the time in the address; loads with those options. */
import { localBus } from './audio-player-constants.js';
import type { AudioPlayerHost } from './audio-player-host.js';

/** Writes position and settings under `storageKey`, at most once a second while playing. */
export function updateStoredState(host: AudioPlayerHost): void {
  if (!host.storageKey) return;
  const now = host.clock ? host.clock() : Date.now();
  if (now - host.savedAt < 1000 && host.playing) return;
  host.savedAt = now;
  const data: Record<string, unknown> = {};
  if (host.persistPosition) data.time = host.currentTime;
  if (host.persistSettings)
    Object.assign(data, {
      volume: host.volume,
      muted: host.muted,
      rate: host.playbackRate,
    });
  try {
    localStorage.setItem(host.key(), JSON.stringify(data));
  } catch {
    /* storage unavailable */
  }
}

/** Reads the stored settings, and the position when asked. */
export function applyStoredState(host: AudioPlayerHost, timeToo = false): void {
  if (!host.storageKey) return;
  try {
    const d = JSON.parse(
      localStorage.getItem(host.key()) ?? 'null',
    ) as Record<string, number | boolean> | null;
    if (!d) return;
    if (host.persistSettings) {
      if (typeof d.volume === 'number') host.volume = d.volume;
      if (typeof d.muted === 'boolean') host.muted = d.muted;
      if (typeof d.rate === 'number') host.playbackRate = d.rate;
    }
    if (
      timeToo &&
      host.persistPosition &&
      typeof d.time === 'number' &&
      d.time > 0
    )
      host.seek(d.time);
  } catch {
    /* bad data */
  }
}

/** Tells the other players that this one changed. */
export function emitSyncMessage(host: AudioPlayerHost, message: { type: string; id: string; at: number }): void {
  if (!host.crossTabSync) return;
  if (host.channel) host.channel.postMessage(message);
  else
    for (const listener of localBus.get(host.syncChannel) ?? [])
      if (listener !== host.onSync) listener(message);
}

/** Pauses when another player started later. */
export function handleSync(host: AudioPlayerHost, d: { type?: string; id?: string; at?: number }): void {
  if (
    d.type === 'play' &&
    d.id !== host.syncId &&
    host.playing &&
    (d.at ?? 0) > host.lastPlayAt
  )
    host.media.pause();
}

/** Listens on the sync channel, or stops listening. */
export function openChannel(host: AudioPlayerHost): void {
  host.channel?.close();
  host.channel = undefined;
  for (const set of localBus.values()) set.delete(host.onSync);
  if (!host.crossTabSync) return;
  if (typeof BroadcastChannel === 'undefined') {
    const set = localBus.get(host.syncChannel) ?? new Set();
    set.add(host.onSync);
    localBus.set(host.syncChannel, set);
    return;
  }
  host.channel = new BroadcastChannel(host.syncChannel);
  host.channel.onmessage = (event: MessageEvent) =>
    host.onSync(event.data as { type?: string; id?: string; at?: number });
}

/** Starts at the time named in the address. */
export function syncUrl(host: AudioPlayerHost): void {
  if (!host.syncUrlParam) return;
  const v = new URL(
    host.ownerDocument.defaultView?.location.href ?? 'https://example.test/',
  ).searchParams.get(host.syncUrlParam);
  if (v && Number(v) >= 0) {
    host.currentTime = Number(v);
    host.media.currentTime = Number(v);
  }
}
