import type { WarAudioPlayer } from './war-audio-player.js';
import { ashared } from './audio-player-shared.js';
import { onTime, onEnded, onError, reload } from './audio-player-source.js';
import { getAudioPlayerHost } from './audio-player-host.js';
import { groups } from './audio-player-constants.js';
import { play, pause, toggle, stop, seek, skipBackward, skipForward, setPlaybackRate, setVolume, toggleMute, toggleTimeDisplayMode, setLoopSegment, clearLoopSegment, cycleLoop, jumpToLive, behindLive, atLiveEdge, setSinkId, fadeTo } from './audio-player-playback.js';
import { key, save, restore, clearSavedState, getUniqueListenedSeconds, flushListen, postSync, onSync, openChannel } from './audio-player-persistence.js';
import { makeContext } from './audio-player-graph.js';
import { AudioPlayerBaseBehavior2 } from './audio-player-base-behavior-2.js';

/** Behavior group 3 of the audio-player. */
export class AudioPlayerBaseBehavior3 extends AudioPlayerBaseBehavior2 {
  protected onMedia(type: string, event: Event): void {
    void event;
    const m = getAudioPlayerHost(this).media;
    switch (type) {
      case 'play':
      case 'playing':
        getAudioPlayerHost(this).playing = true;
        getAudioPlayerHost(this).buffering = false;
        if (type === 'play') {
          this.pauseOthers();
          if (getAudioPlayerHost(this).unplayed) {
            getAudioPlayerHost(this).unplayed = false;
            this.send('first-play', {});
          }
          this.send('play', { currentTime: m.currentTime });
          getAudioPlayerHost(this).say(getAudioPlayerHost(this).lbl('play'));
          getAudioPlayerHost(this).startFrames();
          this.lastPlayAt = Date.now() * 1000 + (ashared.syncSeq++ % 1000);
          this.postSync({ type: 'play', id: this.syncId, at: this.lastPlayAt });
        }
        getAudioPlayerHost(this).mediaSession();
        break;
      case 'pause':
        if (!m.ended) {
          getAudioPlayerHost(this).playing = false;
          this.send('pause', { currentTime: m.currentTime });
          getAudioPlayerHost(this).say(getAudioPlayerHost(this).lbl('pause'));
        }
        getAudioPlayerHost(this).stopFrames();
        this.flushListen();
        this.save();
        getAudioPlayerHost(this).mediaSession();
        break;
      case 'ended':
        this.onEnded();
        break;
      case 'timeupdate':
        this.onTime();
        break;
      case 'durationchange':
      case 'loadedmetadata':
        getAudioPlayerHost(this).duration = Number.isFinite(m.duration) ? m.duration : 0;
        if (
          getAudioPlayerHost(this).isLive === false &&
          !Number.isFinite(m.duration) &&
          m.duration === Infinity
        )
          getAudioPlayerHost(this).isLive = true;
        if (type === 'loadedmetadata') this.restore(true);
        break;
      case 'waiting':
        getAudioPlayerHost(this).buffering = true;
        this.send('waiting', {});
        break;
      case 'canplay':
        getAudioPlayerHost(this).buffering = false;
        this.send('canplay', {});
        break;
      case 'progress':
        this.requestUpdate();
        break;
      case 'volumechange':
        getAudioPlayerHost(this).muted = m.muted;
        this.send('volumechange', { volume: getAudioPlayerHost(this).volume, muted: getAudioPlayerHost(this).muted });
        break;
      case 'ratechange':
        if (!getAudioPlayerHost(this).silent) getAudioPlayerHost(this).playbackRate = m.playbackRate;
        this.send('ratechange', { playbackRate: getAudioPlayerHost(this).playbackRate });
        break;
      case 'error':
        this.onError();
        break;
      case 'seeked':
        this.send('seek', { currentTime: m.currentTime });
        break;
    }
  }

  protected onTime(): void { onTime(getAudioPlayerHost(this)); }

  protected onEnded(): void { onEnded(getAudioPlayerHost(this)); }

  protected onError(): void { onError(getAudioPlayerHost(this)); }

  protected async reload(): Promise<void> { return reload(getAudioPlayerHost(this)); }

  /** Clears the error and tries the source again. */
  override retry(): void {
    getAudioPlayerHost(this).retries = 0;
    super.retry();
    void this.reload();
  }

  protected pauseOthers(): void {
    if (!getAudioPlayerHost(this).exclusivePlayback) return;
    for (const other of groups.get(getAudioPlayerHost(this).playbackGroup) ?? [])
      if (other !== (this as unknown as object) && other.playing) other.pause();
  }

  protected joinGroup(): void {
    for (const set of groups.values()) set.delete(this as unknown as WarAudioPlayer);
    const set = groups.get(getAudioPlayerHost(this).playbackGroup) ?? new Set();
    set.add(this as unknown as WarAudioPlayer);
    groups.set(getAudioPlayerHost(this).playbackGroup, set);
  }

  async play(): Promise<void> { return play(getAudioPlayerHost(this)); }

  pause(): void { pause(getAudioPlayerHost(this)); }

  toggle(): void { toggle(getAudioPlayerHost(this)); }

  stop(): void { stop(getAudioPlayerHost(this)); }

  seek(time: number): void { seek(getAudioPlayerHost(this), time); }

  skipBackward(seconds = getAudioPlayerHost(this).skipBackwardSeconds): void { skipBackward(getAudioPlayerHost(this), seconds); }

  skipForward(seconds = getAudioPlayerHost(this).skipForwardSeconds): void { skipForward(getAudioPlayerHost(this), seconds); }

  setPlaybackRate(rate: number): void { setPlaybackRate(getAudioPlayerHost(this), rate); }

  setVolume(value: number): void { setVolume(getAudioPlayerHost(this), value); }

  toggleMute(): void { toggleMute(getAudioPlayerHost(this)); }

  toggleTimeDisplayMode(): void { toggleTimeDisplayMode(getAudioPlayerHost(this)); }

  setLoopSegment(start: number, end: number): void { setLoopSegment(getAudioPlayerHost(this), start, end); }

  clearLoopSegment(): void { clearLoopSegment(getAudioPlayerHost(this)); }

  cycleLoop(): void { cycleLoop(getAudioPlayerHost(this)); }

  jumpToLive(): void { jumpToLive(getAudioPlayerHost(this)); }

  get behindLive(): number { return behindLive(getAudioPlayerHost(this)); }

  get atLiveEdge(): boolean { return atLiveEdge(getAudioPlayerHost(this)); }

  async setSinkId(id: string): Promise<void> { return setSinkId(getAudioPlayerHost(this), id); }

  /** Fades the element volume to a target gain over a time. */
  fadeTo(target: number, ms: number): Promise<void> { return fadeTo(getAudioPlayerHost(this), target, ms); }

  protected syncId = Math.random().toString(36).slice(2);

  protected key(): string { return key(getAudioPlayerHost(this)); }

  protected save(): void { save(getAudioPlayerHost(this)); }

  protected restore(timeToo = false): void { restore(getAudioPlayerHost(this), timeToo); }

  clearSavedState(): void { clearSavedState(getAudioPlayerHost(this)); }

  getUniqueListenedSeconds(): number { return getUniqueListenedSeconds(getAudioPlayerHost(this)); }

  protected flushListen(): void { flushListen(getAudioPlayerHost(this)); }

  protected postSync(message: { type: string; id: string; at: number }): void { postSync(getAudioPlayerHost(this), message); }

  protected lastPlayAt = 0;

  protected onSync = (d: { type?: string; id?: string; at?: number }): void => onSync(getAudioPlayerHost(this), d);

  protected openChannel(): void { openChannel(getAudioPlayerHost(this)); }

  protected makeContext(): AudioContext | undefined { return makeContext(getAudioPlayerHost(this)); }
}
