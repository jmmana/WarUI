import { getAudioPlayerShareUrl } from './audio-player-model.js';
import type { AudioPlayerHost } from './audio-player-host.js';

/** Executes key for WarAudioPlayer. */
export function handleValue(host: AudioPlayerHost): string {
  return `war-audio:${host.storageKey}`;
}

/** Executes clearSavedState for WarAudioPlayer. */
export function applySavedState(host: AudioPlayerHost): void {
  localStorage.removeItem(host.key());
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
