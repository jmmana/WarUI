import { audioPlayerClamp } from './audio-player-model.js';
import type { AudioPlayerHost } from './audio-player-host.js';
import type { WarAudioPlayer } from './war-audio-player.js';

/** Executes seekFraction for WarAudioPlayer. */
export function seekFraction(host: AudioPlayerHost, f: number): void {
  if (host.duration > 0) host.seek(audioPlayerClamp(f, 0, 1) * host.duration);
}

/** Executes fractionAt for WarAudioPlayer. */
export function fractionAt(host: AudioPlayerHost, event: PointerEvent): number {
  const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
  const f = rect.width ? (event.clientX - rect.left) / rect.width : 0;
  return audioPlayerClamp(
    host.mirrorTimeline && host.resolvedDir === 'rtl' ? 1 - f : f,
    0,
    1,
  );
}

/** Handles onScrubDown callback for WarAudioPlayer. */
export function onScrubDown(host: AudioPlayerHost, event: PointerEvent): void {
  host.scrubbing = true;
  host.wasPlayingBeforeScrub = host.playing;
  (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
  host.preview(host.fractionAt(event));
}

/** Handles onScrubMove callback for WarAudioPlayer. */
export function onScrubMove(host: AudioPlayerHost, event: PointerEvent): void {
  const f = host.fractionAt(event);
  host.hovering = f;
  if (host.scrubbing) host.preview(f);
  else host.requestUpdate();
}

/** Handles onScrubUp callback for WarAudioPlayer. */
export function onScrubUp(host: AudioPlayerHost, event: PointerEvent): void {
  if (!host.scrubbing) return;
  const f = host.fractionAt(event);
  host.scrubbing = false;
  host.seekFraction(f);
  void host.wasPlayingBeforeScrub;
}

/** Executes preview for WarAudioPlayer. */
export function preview(host: AudioPlayerHost, f: number): void {
  host.currentTime = f * host.duration;
  if (host.scrubMode === 'live') host.media.currentTime = host.currentTime;
}

/** Handles onScrubKey callback for WarAudioPlayer. */
export function onScrubKey(host: AudioPlayerHost, event: KeyboardEvent): void {
  const step = host.keyboardSeekStep;
  const map: Record<string, () => void> = {
    ArrowRight: () =>
      host.seek(
        host.currentTime +
          (host.resolvedDir === 'rtl' && host.mirrorTimeline ? -step : step),
      ),
    ArrowLeft: () =>
      host.seek(
        host.currentTime -
          (host.resolvedDir === 'rtl' && host.mirrorTimeline ? -step : step),
      ),
    ArrowUp: () => host.seek(host.currentTime + step),
    ArrowDown: () => host.seek(host.currentTime - step),
    PageUp: () => host.seek(host.currentTime + step * 2),
    PageDown: () => host.seek(host.currentTime - step * 2),
    Home: () => host.seek(0),
    End: () => host.seek(host.duration),
  };
  const run = map[event.key];
  if (run) {
    event.preventDefault();
    event.stopPropagation();
    run();
  }
}

/** Handles onKey callback for WarAudioPlayer. */
export function onKey(host: AudioPlayerHost, event: KeyboardEvent): void {
  const target = event.composedPath()[0] as HTMLElement | undefined;
  if (event.key === 'Escape' && (host.menu || host.showShortcutsHelp)) {
    host.menu = '';
    host.showShortcutsHelp = false;
    host.shadowRoot?.querySelector<HTMLElement>('[data-opener]')?.focus();
    host.requestUpdate();
    return;
  }
  if (!host.enableHotkeys || event.ctrlKey || event.metaKey || event.altKey)
    return;
  if (
    target?.matches?.('input, select, textarea') ||
    target?.getAttribute?.('role') === 'slider'
  )
    return;
  if (
    target?.tagName === 'BUTTON' &&
    (event.key === ' ' || event.key === 'Enter')
  )
    return;
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  const map: Record<string, () => void> = {
    ' ': () => host.toggle(),
    k: () => host.toggle(),
    j: () => host.skipBackward(),
    l: () => host.skipForward(),
    ArrowLeft: () => host.seek(host.currentTime - host.keyboardSeekStep),
    ArrowRight: () => host.seek(host.currentTime + host.keyboardSeekStep),
    ArrowUp: () => host.setVolume(host.volume + 0.1),
    ArrowDown: () => host.setVolume(host.volume - 0.1),
    m: () => host.toggleMute(),
    Home: () => host.seek(0),
    End: () => host.seek(host.duration),
    '?': () => (host.showShortcutsHelp = !host.showShortcutsHelp),
    '>': () => host.setPlaybackRate(host.playbackRate + 0.25),
    '<': () => host.setPlaybackRate(host.playbackRate - 0.25),
  };
  const run = map[key];
  if (run) {
    event.preventDefault();
    run();
  }
}

/** Handles onDrop callback for WarAudioPlayer. */
export function onDrop(host: AudioPlayerHost, event: DragEvent): void {
  if (!host.allowFileDrop) return;
  event.preventDefault();
  const f = event.dataTransfer?.files?.[0];
  if (f) {
    host.file = f;
    host.trackTitle ||= f.name ?? '';
    host.send('file-drop', { name: f.name ?? '', size: f.size });
  }
}
