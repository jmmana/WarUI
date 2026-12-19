import { getAudioPlayerClamp, getAudioPlayerGain } from './audio-player-model.js';
import type { AudioPlayerHost } from './audio-player-host.js';
import type { WarAudioPlayer } from './war-audio-player.js';

/** Computes paused for WarAudioPlayer. */
export function isPaused(host: AudioPlayerHost): boolean {
  return !host.playing;
}

/** Computes ended for WarAudioPlayer. */
export function isEnded(host: AudioPlayerHost): boolean {
  return host.media.ended === true;
}

/** Computes state for WarAudioPlayer. */
export function getState(host: AudioPlayerHost): 'idle' | 'loading' | 'playing' | 'paused' | 'ended' | 'error' {
  if (host.error) return 'error';
  if (host.buffering && (host.playing || host.autoplay)) return 'loading';
  if (host.ended) return 'ended';
  if (host.playing) return 'playing';
  return host.currentTime > 0 ? 'paused' : 'idle';
}

/** Computes buffered for WarAudioPlayer. */
export function getBuffered(host: AudioPlayerHost): [number, number][] {
  const out: [number, number][] = [];
  const r = host.media.buffered;
  for (let i = 0; r && i < r.length; i++) out.push([r.start(i), r.end(i)]);
  return out;
}

/** Computes effectiveVolume for WarAudioPlayer. */
export function getEffectiveVolume(host: AudioPlayerHost): number {
  return host.muted ? 0 : host.volume;
}

/** Computes autoplayBlocked for WarAudioPlayer. */
export function isAutoplayBlocked(host: AudioPlayerHost): boolean {
  return host.autoplayBlockedState;
}

/** Executes play for WarAudioPlayer. */
export async function applyPlay(host: AudioPlayerHost): Promise<void> {
  host.joinGroup();
  host.wanted = true;
  await host.applyLoaded();
  try {
    await host.media.play();
    host.autoplayBlockedState = false;
    if (host.fadeDuration > 0) {
      host.media.volume = 0;
      void host.fadeTo(
        getAudioPlayerGain(host.volume, host.volumeCurve),
        host.fadeDuration * 1000,
      );
    }
  } catch (e) {
    const name = (e as { name?: string }).name;
    if (name === 'NotAllowedError') {
      host.playing = false;
      host.autoplayBlockedState = true;
      host.send('autoplay-blocked', { policy: host.autoplayPolicy });
      if (host.autoplayPolicy === 'muted-fallback') {
        host.muted = true;
        host.media.muted = true;
        try {
          await host.media.play();
        } catch {
          /* stays blocked */
        }
      }
    } else if (name !== 'AbortError') host.fail(e);
  }
}

/** Executes pause for WarAudioPlayer. */
export function applyPause(host: AudioPlayerHost): void {
  if (host.fadeDuration > 0 && host.playing) {
    void host.fadeTo(0, host.fadeDuration * 1000).then(() => {
      host.media.pause();
      host.media.volume = getAudioPlayerGain(host.volume, host.volumeCurve);
    });
    return;
  }
  host.media.pause();
}

/** Executes toggle for WarAudioPlayer. */
export function toggle(host: AudioPlayerHost): void {
  if (host.playing) host.pause();
  else void host.play();
}

/** Executes stop for WarAudioPlayer. */
export function applyStop(host: AudioPlayerHost): void {
  host.media.pause();
  host.seek(0);
  host.playing = false;
  host.send('pause', { currentTime: 0, stopped: true });
}

/** Executes seek for WarAudioPlayer. */
export function applySeek(host: AudioPlayerHost, time: number): void {
  const max = host.duration > 0 ? host.duration : Infinity;
  let t = getAudioPlayerClamp(Number(time) || 0, 0, max);
  if (host.clipMode && host.clipEnd > 0)
    t = getAudioPlayerClamp(t, host.clipStart, host.clipEnd);
  host.media.currentTime = t;
  host.currentTime = t;
  host.lastTime = t;
  host.send('seek', { currentTime: t });
  host.requestUpdate();
}

/** Executes skipBackward for WarAudioPlayer. */
export function applySkipBackward(host: AudioPlayerHost, seconds = host.skipBackwardSeconds): void {
  host.seek(host.currentTime - seconds);
  host.applySay(`-${host.getNf(seconds)}`);
}

/** Executes skipForward for WarAudioPlayer. */
export function applySkipForward(host: AudioPlayerHost, seconds = host.skipForwardSeconds): void {
  host.seek(host.currentTime + seconds);
  host.applySay(`+${host.getNf(seconds)}`);
}

/** Executes setPlaybackRate for WarAudioPlayer. */
export function setPlaybackRate(host: AudioPlayerHost, rate: number): void {
  host.playbackRate = getAudioPlayerClamp(rate, 0.25, 4);
  host.media.playbackRate = host.playbackRate;
  host.applySay(`${host.getNf(host.playbackRate)}x`);
  host.applyValue();
}

/** Executes setVolume for WarAudioPlayer. */
export function setVolume(host: AudioPlayerHost, value: number): void {
  host.volume = getAudioPlayerClamp(value, 0, 1);
  host.media.volume = getAudioPlayerGain(host.volume, host.volumeCurve);
  if (host.volume > 0 && host.muted) host.muted = false;
  host.applyValue();
}

/** Executes toggleMute for WarAudioPlayer. */
export function toggleMute(host: AudioPlayerHost): void {
  host.muted = !host.muted;
  host.media.muted = host.muted;
  host.autoplayBlockedState = false;
  host.applySay(host.lbl(host.muted ? 'mute' : 'unmute'));
  host.applyValue();
}

/** Executes toggleTimeDisplayMode for WarAudioPlayer. */
export function toggleTimeDisplayMode(host: AudioPlayerHost): void {
  const modes = [
    'elapsed-total',
    'elapsed-remaining',
    'remaining-only',
  ] as const;
  host.timeDisplayMode =
    modes[(modes.indexOf(host.timeDisplayMode) + 1) % 3]!;
}

/** Executes setLoopSegment for WarAudioPlayer. */
export function setLoopSegment(host: AudioPlayerHost, start: number, end: number): void {
  host.loopStart = Math.min(start, end);
  host.loopEnd = Math.max(start, end);
  host.send('loop-change', { start: host.loopStart, end: host.loopEnd });
}

/** Executes clearLoopSegment for WarAudioPlayer. */
export function applyLoopSegment(host: AudioPlayerHost): void {
  host.loopStart = -1;
  host.loopEnd = -1;
  host.send('loop-change', { start: -1, end: -1 });
}

/** Executes cycleLoop for WarAudioPlayer. */
export function applyCycleLoop(host: AudioPlayerHost): void {
  const modes = ['none', 'one', 'all'] as const;
  host.loop = modes[(modes.indexOf(host.loop) + 1) % 3]!;
  host.send('loop-change', { loop: host.loop });
}

/** Executes jumpToLive for WarAudioPlayer. */
export function applyJumpToLive(host: AudioPlayerHost): void {
  const s = host.media.seekable;
  const end = s && s.length ? s.end(s.length - 1) : host.duration;
  host.seek(end);
}

/** Computes behindLive for WarAudioPlayer. */
export function getBehindLive(host: AudioPlayerHost): number {
  const s = host.media.seekable;
  const end = s && s.length ? s.end(s.length - 1) : host.duration;
  return Math.max(0, end - host.currentTime);
}

/** Computes atLiveEdge for WarAudioPlayer. */
export function isAtLiveEdge(host: AudioPlayerHost): boolean {
  return host.behindLive <= host.liveEdgeTolerance;
}

/** Executes setSinkId for WarAudioPlayer. */
export async function setSinkId(host: AudioPlayerHost, id: string): Promise<void> {
  const m = host.media as HTMLAudioElement & {
    setSinkId?: (id: string) => Promise<void>;
  };
  host.sinkId = id;
  if (m.setSinkId) await m.setSinkId(id);
  host.send('output-device-change', { sinkId: id });
}

/** Executes fadeTo for WarAudioPlayer. */
export function applyFadeTo(host: AudioPlayerHost, target: number, ms: number): Promise<void> {
  return new Promise((resolve) => {
    const start = host.media.volume;
    const steps = (host.constructor as unknown as typeof WarAudioPlayer).testMode
      ? 1
      : Math.max(1, Math.round(ms / 50));
    let i = 0;
    const tick = () => {
      i++;
      host.media.volume = getAudioPlayerClamp(
        start + ((target - start) * i) / steps,
        0,
        1,
      );
      if (i >= steps) resolve();
      else host.later('fade', tick, ms / steps);
    };
    tick();
  });
}
