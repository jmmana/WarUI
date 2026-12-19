import { getAudioPlayerDueCues, audioPlayerFindCue } from './audio-player-model.js';
import type { WarAudioPlayerSource } from './audio-player-types.js';
import type { AudioPlayerHost } from './audio-player-host.js';
import type { WarAudioPlayer } from './war-audio-player.js';

/** Executes setVisible for WarAudioPlayer. */
export function setVisible(host: AudioPlayerHost, visible: boolean): void {
  host.visible = visible;
  if (visible && host.playing) host.applyFrames();
  else host.updateFrames();
}

/** Executes resolveSrc for WarAudioPlayer. */
export async function resolveSrc(host: AudioPlayerHost): Promise<string> {
  if (host.srcObject) return '';
  if (host.file) {
    if (host.objectUrl) URL.revokeObjectURL?.(host.objectUrl);
    host.objectUrl = URL.createObjectURL?.(host.file) ?? '';
    return host.objectUrl;
  }
  let url =
    host.audioDescriptionActive && host.audioDescriptionSrc
      ? host.audioDescriptionSrc
      : host.src;
  if (!url && host.sources.length) {
    const pick =
      host.sources.find((x) => !x.type || host.media.canPlayType?.(x.type)) ??
      host.sources[0];
    host.sourceIndex = Math.max(
      0,
      host.sources.indexOf(pick as WarAudioPlayerSource),
    );
    host.activeCodec = pick?.type ?? '';
    url = pick?.src ?? '';
  }
  if (url && host.authHeaders) {
    const get =
      host.fetchAudio ??
      (async (u: string, h: Record<string, string>) =>
        (await fetch(u, { headers: h, credentials: 'include' })).blob());
    const blob = await get(url, host.authHeaders);
    if (host.objectUrl) URL.revokeObjectURL?.(host.objectUrl);
    host.objectUrl = URL.createObjectURL?.(blob) ?? url;
    return host.objectUrl;
  }
  return url;
}

/** Executes loadSource for WarAudioPlayer. */
export async function loadSource(host: AudioPlayerHost): Promise<void> {
  if (host.srcObject) {
    host.media.srcObject = host.srcObject;
    host.loaded = 'stream';
    return;
  }
  if (host.lazyLoad && !host.wanted) return;
  const url = await host.resolveSrc();
  if (!url || url === host.loaded) return;
  host.loaded = url;
  host.disposeStream?.();
  host.disposeStream = undefined;
  const keep =
    host.audioDescriptionActive || host.adResume ? host.adResume : 0;
  host.media.src = url;
  host.media.load?.();
  host.disposeStream = host.streamLoader?.(url, host.media) ?? undefined;
  if (keep) host.seek(keep);
  host.adResume = 0;
  if (host.extractMetadata) void host.getMetadata(url);
  host.applyMaybePeaks();
  host.applyMediaSession();
}

/** Executes ensureLoaded for WarAudioPlayer. */
export function applyLoaded(host: AudioPlayerHost): Promise<void> {
  if (!host.loaded) return host.loadSource();
  return Promise.resolve();
}

/** Applies the A-B loop and the clip range at the given time. */
function applyLoopAndClip(host: AudioPlayerHost, t: number): void {
  const m = host.media;
  if (
    host.loopEnd > host.loopStart &&
    host.loopStart >= 0 &&
    t >= host.loopEnd
  )
    host.seek(host.loopStart);
  if (host.clipMode && host.clipEnd > 0 && t >= host.clipEnd) {
    m.pause();
    host.seek(host.clipStart);
  }
}

/** Starts the crossfade to the next track when the end is near. */
function applyCrossfade(host: AudioPlayerHost, t: number, total: number): void {
  if (
    host.crossfadeDuration > 0 &&
    total > 0 &&
    total - t <= host.crossfadeDuration &&
    !host.crossfading &&
    host.hasNext()
  ) {
    host.crossfading = true;
    host.send('crossfade-start', { from: host.activeTrackIndex });
    void host.fadeTo(0, host.crossfadeDuration * 1000).then(() =>
      host.applyAdvance(true),
    );
  }
}

/** Executes onTime for WarAudioPlayer. */
export function handleTime(host: AudioPlayerHost): void {
  const m = host.media;
  const t = m.currentTime || 0;
  const from = host.lastTime;
  host.lastTime = t;
  if (!host.scrubbing) host.currentTime = t;
  if (host.playing) host.listened.add(Math.floor(t));
  host.send('timeupdate', { currentTime: t });
  applyLoopAndClip(host, t);
  // milestones, cue points
  const total = host.duration;
  if (total > 0) {
    const pct = (t / total) * 100;
    for (const mark of host.milestones)
      if (pct >= mark && !host.firedMs.has(mark)) {
        host.firedMs.add(mark);
        host.send('milestone', { percent: mark, time: t });
      }
  }
  for (const c of getAudioPlayerDueCues(host.cuePoints, host.fired, from, t)) {
    host.fired.add(c);
    host.send('cue-point', { time: c });
  }
  if (t < from - 1) host.fired.clear();
  // cues, chapters
  const idx = audioPlayerFindCue(host.cues, t);
  if (idx !== host.cueIndex) {
    host.cueIndex = idx;
    host.send('cue-change', { index: idx, cue: host.cues[idx] ?? null });
    if (idx >= 0 && host.autoScrollTranscript && host.showTranscript)
      host.requestUpdate();
  }
  host.syncChapter();
  applyCrossfade(host, t, total);
  host.applyValue();
  host.requestUpdate();
}

/** Executes onEnded for WarAudioPlayer. */
export function handleEnded(host: AudioPlayerHost): void {
  host.playing = false;
  host.requestUpdate();
  host.applyListen();
  host.send('ended', {});
  host.applySay(host.lbl('stop'));
  if (host.loop === 'one') {
    host.seek(0);
    void host.play();
    return;
  }
  if (host.sleepRemaining === -1) {
    host.sleepRemaining = 0;
    host.send('sleep', { done: true });
    return;
  }
  if (host.playlist.length > 1 && (host.hasNext() || host.loop === 'all')) {
    host.applyAdvance(true);
    return;
  }
  if (host.loop === 'all') {
    host.seek(0);
    void host.play();
  }
  host.updateFrames();
}

/** Executes onError for WarAudioPlayer. */
export function handleError(host: AudioPlayerHost): void {
  const code = host.media.error?.code ?? 0;
  if (host.sources.length > host.sourceIndex + 1) {
    host.sourceIndex++;
    const next = host.sources[host.sourceIndex]!;
    host.activeCodec = next.type ?? '';
    host.send('source-fallback', { src: next.src, type: next.type ?? '' });
    host.loaded = next.src;
    host.media.src = next.src;
    host.media.load?.();
    return;
  }
  if (host.retries < host.autoRetryCount) {
    const wait = (host.constructor as unknown as typeof WarAudioPlayer).testMode
      ? 1
      : (host.constructor as unknown as typeof WarAudioPlayer).retryDelay(host.retries);
    host.retries++;
    host.buffering = true;
    host.later('retry', () => void host.applyReload(), wait);
    return;
  }
  host.playing = false;
  host.buffering = false;
  host.error = host.media.error?.message || `Media error ${code}`;
  host.send('error', { code, message: host.error });
}

/** Executes reload for WarAudioPlayer. */
export async function applyReload(host: AudioPlayerHost): Promise<void> {
  if (host.onRefreshSource) host.src = await host.onRefreshSource(host.src);
  const at = host.currentTime;
  host.loaded = '';
  await host.loadSource();
  if (at) host.seek(at);
  if (host.playing || host.autoplay) void host.play();
}
