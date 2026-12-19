import { getAudioPlayerShareUrl } from './audio-player-model.js';
import { localBus } from './audio-player-constants.js';
import type { AudioPlayerHost } from './audio-player-host.js';

/** Executes key for WarAudioPlayer. */
export function handleValue(host: AudioPlayerHost): string {
  return `war-audio:${host.storageKey}`;
}

/** Executes save for WarAudioPlayer. */
export function applyValue(host: AudioPlayerHost): void {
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
    localStorage.setItem(host.handleValue(), JSON.stringify(data));
  } catch {
    /* storage unavailable */
  }
}

/** Executes restore for WarAudioPlayer. */
export function applyRestore(host: AudioPlayerHost, timeToo = false): void {
  if (!host.storageKey) return;
  try {
    const d = JSON.parse(
      localStorage.getItem(host.handleValue()) ?? 'null',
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

/** Executes clearSavedState for WarAudioPlayer. */
export function applySavedState(host: AudioPlayerHost): void {
  localStorage.removeItem(host.handleValue());
}

/** Executes getUniqueListenedSeconds for WarAudioPlayer. */
export function getUniqueListenedSeconds(host: AudioPlayerHost): number {
  return host.listened.size;
}

/** Executes flushListen for WarAudioPlayer. */
export function applyListen(host: AudioPlayerHost): void {
  const seconds = host.listened.size;
  if (seconds !== host.listenAt) {
    host.listenAt = seconds;
    host.send('listen-time', { seconds, duration: host.duration });
  }
}

/** Executes postSync for WarAudioPlayer. */
export function applyPostSync(host: AudioPlayerHost, message: { type: string; id: string; at: number }): void {
  if (!host.crossTabSync) return;
  if (host.channel) host.channel.postMessage(message);
  else
    for (const listener of localBus.get(host.syncChannel) ?? [])
      if (listener !== host.handleSync) listener(message);
}

/** Handles onSync callback for WarAudioPlayer. */
export function handleSync(host: AudioPlayerHost, d: { type?: string; id?: string; at?: number }): void {
  if (
    d.type === 'play' &&
    d.id !== host.syncId &&
    host.playing &&
    (d.at ?? 0) > host.lastPlayAt
  )
    host.media.pause();
}

/** Executes openChannel for WarAudioPlayer. */
export function openChannel(host: AudioPlayerHost): void {
  host.channel?.close();
  host.channel = undefined;
  for (const set of localBus.values()) set.delete(host.handleSync);
  if (!host.crossTabSync) return;
  if (typeof BroadcastChannel === 'undefined') {
    const set = localBus.get(host.syncChannel) ?? new Set();
    set.add(host.handleSync);
    localBus.set(host.syncChannel, set);
    return;
  }
  host.channel = new BroadcastChannel(host.syncChannel);
  host.channel.onmessage = (event: MessageEvent) =>
    host.handleSync(event.data as { type?: string; id?: string; at?: number });
}

/** Executes addBookmark for WarAudioPlayer. */
export function applyBookmark(host: AudioPlayerHost, time = host.currentTime, label = ''): void {
  host.bookmarks = [...host.bookmarks, { time, label }];
  host.send('bookmark-add', { time, label });
}

/** Executes getShareUrl for WarAudioPlayer. */
export function getShareUrl(host: AudioPlayerHost, time = host.currentTime): string {
  return getAudioPlayerShareUrl(
    host.ownerDocument.defaultView?.location.href ?? 'https://example.test/',
    host.syncUrlParam || 't',
    time,
  );
}

/** Executes syncUrl for WarAudioPlayer. */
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

/** Executes mediaSession for WarAudioPlayer. */
export function applyMediaSession(host: AudioPlayerHost): void {
  const ms = (navigator as Navigator & { mediaSession?: MediaSession })
    .mediaSession;
  if (!host.enableMediaSession || !ms) return;
  const M = (
    globalThis as { MediaMetadata?: new (i: object) => MediaMetadata }
  ).MediaMetadata;
  if (M)
    ms.metadata = new M({
      title: host.trackTitle,
      artist: host.artist,
      album: host.album,
      artwork: host.artwork ? [{ src: host.artwork }] : [],
    });
  ms.playbackState = host.playing ? 'playing' : 'paused';
  const set = (a: MediaSessionAction, fn: () => void) => {
    try {
      ms.setActionHandler(a, fn);
    } catch {
      /* unsupported */
    }
  };
  set('play', () => void host.play());
  set('pause', () => host.pause());
  set('seekbackward', () => host.skipBackward());
  set('seekforward', () => host.skipForward());
  set('previoustrack', () => host.previousTrack());
  set('nexttrack', () => host.nextTrack());
}
