import type { WarAudioPlayer } from './war-audio-player.js';
import { handleTime, handleEnded, handleError, applyReload } from './audio-player-source.js';
import { getAudioPlayerHost } from './audio-player-host.js';
import { handleDuration, handlePaused, handlePlaying } from './audio-player-media-events.js';
import { groups } from './audio-player-constants.js';
import { applyPlay, applyPause, toggle, applyStop, applySeek, applySkipBackward, applySkipForward, setPlaybackRate, setVolume, toggleMute, toggleTimeDisplayMode, setLoopSegment, applyLoopSegment, applyCycleLoop, applyJumpToLive, getBehindLive, isAtLiveEdge, setSinkId, applyFadeTo } from './audio-player-playback.js';
import { handleValue, applySavedState, getUniqueListenedSeconds, applyListen } from './audio-player-persistence.js';
import { loadFeature } from '../../base/features.js';
import type * as Memory from './features/memory.js';
import { createContext } from './audio-player-graph.js';
import { AudioPlayerBaseBehavior2 } from './audio-player-base-behavior-2.js';

/** Behavior group 3 of the audio-player. */
export class AudioPlayerBaseBehavior3 extends AudioPlayerBaseBehavior2 {
  protected onMedia(type: string, event: Event): void {
    void event;
    const m = getAudioPlayerHost(this).media;
    switch (type) {
      case 'play':
      case 'playing':
        handlePlaying(getAudioPlayerHost(this), type, m);
        break;
      case 'pause':
        handlePaused(getAudioPlayerHost(this), m);
        break;
      case 'ended':
        this.onEnded();
        break;
      case 'timeupdate':
        this.onTime();
        break;
      case 'durationchange':
      case 'loadedmetadata':
        handleDuration(getAudioPlayerHost(this), type, m);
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

  protected onTime(): void { handleTime(getAudioPlayerHost(this)); }

  protected onEnded(): void { handleEnded(getAudioPlayerHost(this)); }

  protected onError(): void { handleError(getAudioPlayerHost(this)); }

  protected async reload(): Promise<void> { return applyReload(getAudioPlayerHost(this)); }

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

  async play(): Promise<void> { return applyPlay(getAudioPlayerHost(this)); }

  pause(): void { applyPause(getAudioPlayerHost(this)); }

  toggle(): void { toggle(getAudioPlayerHost(this)); }

  stop(): void { applyStop(getAudioPlayerHost(this)); }

  seek(time: number): void { applySeek(getAudioPlayerHost(this), time); }

  skipBackward(seconds = getAudioPlayerHost(this).skipBackwardSeconds): void { applySkipBackward(getAudioPlayerHost(this), seconds); }

  skipForward(seconds = getAudioPlayerHost(this).skipForwardSeconds): void { applySkipForward(getAudioPlayerHost(this), seconds); }

  setPlaybackRate(rate: number): void { setPlaybackRate(getAudioPlayerHost(this), rate); }

  setVolume(value: number): void { setVolume(getAudioPlayerHost(this), value); }

  toggleMute(): void { toggleMute(getAudioPlayerHost(this)); }

  toggleTimeDisplayMode(): void { toggleTimeDisplayMode(getAudioPlayerHost(this)); }

  setLoopSegment(start: number, end: number): void { setLoopSegment(getAudioPlayerHost(this), start, end); }

  clearLoopSegment(): void { applyLoopSegment(getAudioPlayerHost(this)); }

  cycleLoop(): void { applyCycleLoop(getAudioPlayerHost(this)); }

  jumpToLive(): void { applyJumpToLive(getAudioPlayerHost(this)); }

  get behindLive(): number { return getBehindLive(getAudioPlayerHost(this)); }

  get atLiveEdge(): boolean { return isAtLiveEdge(getAudioPlayerHost(this)); }

  async setSinkId(id: string): Promise<void> { return setSinkId(getAudioPlayerHost(this), id); }

  /** Fades the element volume to a target gain over a time. */
  fadeTo(target: number, ms: number): Promise<void> { return applyFadeTo(getAudioPlayerHost(this), target, ms); }

  protected syncId = Math.random().toString(36).slice(2);

  protected key(): string { return handleValue(getAudioPlayerHost(this)); }

  protected save(): void { this.feature<typeof Memory>('memory')?.updateStoredState(getAudioPlayerHost(this)); }

  protected restore(timeToo = false): void {
    const host = getAudioPlayerHost(this);
    if (host.storageKey) this.withMemory((memory) => memory.applyStoredState(host, timeToo));
  }

  /** Runs a step of the memory feature: at once when it is loaded, else when it arrives. */
  protected withMemory(step: (memory: typeof Memory) => void): void {
    const loaded = this.feature<typeof Memory>('memory');
    if (loaded) step(loaded);
    else void loadFeature<typeof Memory>(this, 'memory').then((memory) => memory && this.isConnected && step(memory));
  }

  clearSavedState(): void { applySavedState(getAudioPlayerHost(this)); }

  getUniqueListenedSeconds(): number { return getUniqueListenedSeconds(getAudioPlayerHost(this)); }

  protected flushListen(): void { applyListen(getAudioPlayerHost(this)); }

  protected postSync(message: { type: string; id: string; at: number }): void { this.feature<typeof Memory>('memory')?.emitSyncMessage(getAudioPlayerHost(this), message); }

  protected lastPlayAt = 0;

  protected onSync = (d: { type?: string; id?: string; at?: number }): void => this.feature<typeof Memory>('memory')?.handleSync(getAudioPlayerHost(this), d);

  protected openChannel(): void {
    const host = getAudioPlayerHost(this);
    // Turning it off only happens after it was on, so the code is there to close the channel.
    if (host.crossTabSync) this.withMemory((memory) => memory.openChannel(host));
    else this.feature<typeof Memory>('memory')?.openChannel(host);
  }

  protected makeContext(): AudioContext | undefined { return createContext(getAudioPlayerHost(this)); }
}
