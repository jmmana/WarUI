import { getAudioPlayerGain, getAudioPlayerSafeFilename } from './audio-player-model.js';
import type { AudioPlayerHost } from './audio-player-host.js';
import type { WarAudioPlayer } from './war-audio-player.js';

/** Executes reportStreamQuality for WarAudioPlayer. */
export function applyReportStreamQuality(host: AudioPlayerHost, quality: string): void {
  host.send('stream-quality-change', { quality });
}

/** Executes download for WarAudioPlayer. */
export function applyDownload(host: AudioPlayerHost): void {
  const ext = (host.src.split('?')[0] ?? '').split('.').pop() || 'mp3';
  const name =
    host.downloadFilename ||
    getAudioPlayerSafeFilename(host.displayTitle, ext.length <= 5 ? ext : 'mp3');
  const a = host.ownerDocument.createElement('a');
  a.href = host.objectUrl || host.src;
  a.download = name;
  if (!(host.constructor as unknown as typeof WarAudioPlayer).testMode) a.click();
  host.send('download', { filename: name, src: host.src });
}

/** Executes setSleepTimer for WarAudioPlayer. */
export function setSleepTimer(host: AudioPlayerHost, value: number | 'end-of-track' | null): void {
  host.cancelLater('sleep');
  if (value === null || value === 0) {
    host.sleepRemaining = 0;
    host.sleepTimerMinutes = 0;
    return;
  }
  if (value === 'end-of-track') {
    host.sleepRemaining = -1;
    return;
  }
  host.sleepTimerMinutes = value;
  host.sleepRemaining = value * 60;
  const tick = () => {
    host.sleepRemaining--;
    if (host.sleepRemaining <= 0) {
      host.sleepRemaining = 0;
      void host.fadeTo(0, 3000).then(() => {
        host.media.pause();
        host.media.volume = getAudioPlayerGain(host.volume, host.volumeCurve);
        host.send('sleep', { done: true });
      });
    } else host.later('sleep', tick, (host.constructor as unknown as typeof WarAudioPlayer).testMode ? 1 : 1000);
    host.requestUpdate();
  };
  host.later('sleep', tick, (host.constructor as unknown as typeof WarAudioPlayer).testMode ? 1 : 1000);
}

/** Executes setClip for WarAudioPlayer. */
export function setClip(host: AudioPlayerHost, start: number, end: number): void {
  let a = Math.max(0, Math.min(start, end));
  let b = Math.max(start, end);
  if (b - a < host.minClipDuration) b = a + host.minClipDuration;
  if (host.maxClipDuration > 0 && b - a > host.maxClipDuration)
    b = a + host.maxClipDuration;
  if (host.duration > 0) {
    b = Math.min(b, host.duration);
    a = Math.min(a, b - host.minClipDuration);
  }
  host.clipStart = a;
  host.clipEnd = b;
  host.send('clip-change', { start: a, end: b });
}

/** Executes inspect for WarAudioPlayer. */
export function getInspect(host: AudioPlayerHost): string[] {
  const out: string[] = [];
  if (!host.src && !host.srcObject && !host.file && !host.sources.length)
    out.push('No audio source');
  if (
    host.src &&
    /^https?:/.test(host.src) &&
    !host.crossOrigin &&
    (host.visualizer === 'spectrum' || host.autoGeneratePeaks)
  )
    out.push(
      'Cross-origin source without crossOrigin: analysis may be blocked',
    );
  for (const s of host.sources)
    if (s.type && !host.media.canPlayType?.(s.type))
      out.push(`Codec not supported: ${s.type}`);
  if (host.error) out.push(`Media error: ${host.error}`);
  return out;
}
