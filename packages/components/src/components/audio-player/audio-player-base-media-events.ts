import { audioPlayerDueCues, audioPlayerFindCue } from './audio-player-model.js';
import { getAudioPlayerHost } from './audio-player-host.js';
import { audioPlayerShared } from './audio-player-shared.js';
import { groups } from './audio-player-shared.js';
import type { WarAudioPlayer } from './war-audio-player.js';
import { AudioPlayerLifecycleBase } from './audio-player-base-lifecycle.js';

/** Holds the audio element event handlers, retry and playback groups. */
export abstract class AudioPlayerMediaEventsBase extends AudioPlayerLifecycleBase {
  /** Handles the media play and playing events. */
  private onPlayEvent(type: string, m: HTMLAudioElement): void {
    const host = getAudioPlayerHost(this);
      this.playing = true;
      this.buffering = false;
      if (type === 'play') {
        this.pauseOthers();
        if (this.unplayed) {
          this.unplayed = false;
          this.send('first-play', {});
        }
        this.send('play', { currentTime: m.currentTime });
        host.say(this.lbl('play'));
        host.startFrames();
        host.lastPlayAt = Date.now() * 1000 + (audioPlayerShared.syncSeq++ % 1000);
        host.postSync({ type: 'play', id: host.syncId, at: host.lastPlayAt });
      }
      host.mediaSession();
  }

  /** Handles the media pause event. */
  private onPauseEvent(m: HTMLAudioElement): void {
    const host = getAudioPlayerHost(this);
      if (!m.ended) {
        this.playing = false;
        this.send('pause', { currentTime: m.currentTime });
        host.say(this.lbl('pause'));
      }
      host.stopFrames();
      host.flushListen();
      host.save();
      host.mediaSession();
  }

  /** Handles the media duration and metadata events. */
  private onDurationEvent(type: string, m: HTMLAudioElement): void {
    const host = getAudioPlayerHost(this);
      this.duration = Number.isFinite(m.duration) ? m.duration : 0;
      if (
        this.isLive === false &&
        !Number.isFinite(m.duration) &&
        m.duration === Infinity
      )
        this.isLive = true;
      if (type === 'loadedmetadata') host.restore(true);
  }

  /** Fires the milestone and cue-point events that became due. */
  private fireProgressMarks(t: number, from: number): void {
    const host = getAudioPlayerHost(this);
    const total = this.duration;
    if (total > 0) {
      const pct = (t / total) * 100;
      for (const mark of this.milestones)
        if (pct >= mark && !host.firedMs.has(mark)) {
          host.firedMs.add(mark);
          this.send('milestone', { percent: mark, time: t });
        }
    }
    for (const c of audioPlayerDueCues(this.cuePoints, host.fired, from, t)) {
      host.fired.add(c);
      this.send('cue-point', { time: c });
    }
    if (t < from - 1) host.fired.clear();
  }

  /** Starts the crossfade to the next track when the end is near. */
  private startCrossfadeIfDue(t: number, total: number): void {
    const host = getAudioPlayerHost(this);
    if (
      this.crossfadeDuration > 0 &&
      total > 0 &&
      total - t <= this.crossfadeDuration &&
      !host.crossfading &&
      host.hasNext()
    ) {
      host.crossfading = true;
      this.send('crossfade-start', { from: this.activeTrackIndex });
      void host.fadeTo(0, this.crossfadeDuration * 1000).then(() =>
        host.advance(true),
      );
    }
  }

  // ---------- media events ----------
  private onMedia(type: string, event: Event): void {
    const host = getAudioPlayerHost(this);
    void event;
    const m = this.media;
    switch (type) {
      case 'play':
      case 'playing':
        this.onPlayEvent(type, m);
        break;
      case 'pause':
        this.onPauseEvent(m);
        break;
      case 'ended':
        this.onEnded();
        break;
      case 'timeupdate':
        this.onTime();
        break;
      case 'durationchange':
      case 'loadedmetadata':
        this.onDurationEvent(type, m);
        break;
      case 'waiting':
        this.buffering = true;
        this.send('waiting', {});
        break;
      case 'canplay':
        this.buffering = false;
        this.send('canplay', {});
        break;
      case 'progress':
        this.requestUpdate();
        break;
      case 'volumechange':
        this.muted = m.muted;
        this.send('volumechange', { volume: this.volume, muted: this.muted });
        break;
      case 'ratechange':
        if (!this.silent) this.playbackRate = m.playbackRate;
        this.send('ratechange', { playbackRate: this.playbackRate });
        break;
      case 'error':
        this.onError();
        break;
      case 'seeked':
        this.send('seek', { currentTime: m.currentTime });
        break;
    }
  }

  private onTime(): void {
    const host = getAudioPlayerHost(this);
    const m = this.media;
    const t = m.currentTime || 0;
    const from = host.lastTime;
    host.lastTime = t;
    if (!host.scrubbing) this.currentTime = t;
    if (this.playing) host.listened.add(Math.floor(t));
    this.send('timeupdate', { currentTime: t });
    // A-B loop and clip range
    if (
      this.loopEnd > this.loopStart &&
      this.loopStart >= 0 &&
      t >= this.loopEnd
    )
      host.seek(this.loopStart);
    if (this.clipMode && this.clipEnd > 0 && t >= this.clipEnd) {
      m.pause();
      host.seek(this.clipStart);
    }
    this.fireProgressMarks(t, from);
    // cues, chapters
    const idx = audioPlayerFindCue(this.cues, t);
    if (idx !== host.cueIndex) {
      host.cueIndex = idx;
      this.send('cue-change', { index: idx, cue: this.cues[idx] ?? null });
      if (idx >= 0 && this.autoScrollTranscript && this.showTranscript)
        this.requestUpdate();
    }
    host.syncChapter();
    this.startCrossfadeIfDue(t, this.duration);
    host.save();
    this.requestUpdate();
  }

  private onEnded(): void {
    const host = getAudioPlayerHost(this);
    this.playing = false;
    this.requestUpdate();
    host.flushListen();
    this.send('ended', {});
    host.say(this.lbl('stop'));
    if (this.loop === 'one') {
      host.seek(0);
      void host.play();
      return;
    }
    if (this.sleepRemaining === -1) {
      this.sleepRemaining = 0;
      this.send('sleep', { done: true });
      return;
    }
    if (this.playlist.length > 1 && (host.hasNext() || this.loop === 'all')) {
      host.advance(true);
      return;
    }
    if (this.loop === 'all') {
      host.seek(0);
      void host.play();
    }
    host.stopFrames();
  }

  private onError(): void {
    const host = getAudioPlayerHost(this);
    const code = this.media.error?.code ?? 0;
    if (this.sources.length > host.sourceIndex + 1) {
      host.sourceIndex++;
      const next = this.sources[host.sourceIndex]!;
      this.activeCodec = next.type ?? '';
      this.send('source-fallback', { src: next.src, type: next.type ?? '' });
      host.loaded = next.src;
      this.media.src = next.src;
      this.media.load?.();
      return;
    }
    if (this.retries < this.autoRetryCount) {
      const wait = (this.constructor as typeof WarAudioPlayer).testMode
        ? 1
        : (this.constructor as typeof WarAudioPlayer).retryDelay(this.retries);
      this.retries++;
      this.buffering = true;
      this.later('retry', () => void this.reload(), wait);
      return;
    }
    this.playing = false;
    this.buffering = false;
    this.error = this.media.error?.message || `Media error ${code}`;
    this.send('error', { code, message: this.error });
  }

  private async reload(): Promise<void> {
    const host = getAudioPlayerHost(this);
    if (this.onRefreshSource) this.src = await this.onRefreshSource(this.src);
    const at = this.currentTime;
    host.loaded = '';
    await this.loadSource();
    if (at) host.seek(at);
    if (this.playing || this.autoplay) void host.play();
  }

  /** Clears the error and tries the source again. */
  override retry(): void {
    this.retries = 0;
    super.retry();
    void this.reload();
  }


  // ---------- transport ----------
  private pauseOthers(): void {
    if (!this.exclusivePlayback) return;
    for (const other of groups.get(this.playbackGroup) ?? [])
      if (other !== (this as unknown as WarAudioPlayer) && other.playing) other.pause();
  }

  private joinGroup(): void {
    for (const set of groups.values()) set.delete(this as unknown as WarAudioPlayer);
    const set = groups.get(this.playbackGroup) ?? new Set();
    set.add(this as unknown as WarAudioPlayer);
    groups.set(this.playbackGroup, set);
  }
}
