import { audioPlayerGain, audioPlayerClamp } from './audio-player-model.js';
import { getAudioPlayerHost } from './audio-player-host.js';
import type { WarAudioPlayer } from './war-audio-player.js';
import { AudioPlayerMediaEventsBase } from './audio-player-base-media-events.js';

/** Holds the public playback, volume, loop and live controls. */
export abstract class AudioPlayerPlaybackBase extends AudioPlayerMediaEventsBase {
  async play(): Promise<void> {
    const host = getAudioPlayerHost(this);
    host.joinGroup();
    host.wanted = true;
    await host.ensureLoaded();
    try {
      await this.media.play();
      host.autoplayBlockedState = false;
      if (this.fadeDuration > 0) {
        this.media.volume = 0;
        void this.fadeTo(
          audioPlayerGain(this.volume, this.volumeCurve),
          this.fadeDuration * 1000,
        );
      }
    } catch (e) {
      const name = (e as { name?: string }).name;
      if (name === 'NotAllowedError') {
        this.playing = false;
        host.autoplayBlockedState = true;
        this.send('autoplay-blocked', { policy: this.autoplayPolicy });
        if (this.autoplayPolicy === 'muted-fallback') {
          this.muted = true;
          this.media.muted = true;
          try {
            await this.media.play();
          } catch {
            /* stays blocked */
          }
        }
      } else if (name !== 'AbortError') this.fail(e);
    }
  }

  pause(): void {
    if (this.fadeDuration > 0 && this.playing) {
      void this.fadeTo(0, this.fadeDuration * 1000).then(() => {
        this.media.pause();
        this.media.volume = audioPlayerGain(this.volume, this.volumeCurve);
      });
      return;
    }
    this.media.pause();
  }

  toggle(): void {
    if (this.playing) this.pause();
    else void this.play();
  }

  stop(): void {
    this.media.pause();
    this.seek(0);
    this.playing = false;
    this.send('pause', { currentTime: 0, stopped: true });
  }

  seek(time: number): void {
    const host = getAudioPlayerHost(this);
    const max = this.duration > 0 ? this.duration : Infinity;
    let t = audioPlayerClamp(Number(time) || 0, 0, max);
    if (this.clipMode && this.clipEnd > 0)
      t = audioPlayerClamp(t, this.clipStart, this.clipEnd);
    this.media.currentTime = t;
    this.currentTime = t;
    host.lastTime = t;
    this.send('seek', { currentTime: t });
    this.requestUpdate();
  }

  skipBackward(seconds = this.skipBackwardSeconds): void {
    const host = getAudioPlayerHost(this);
    this.seek(this.currentTime - seconds);
    host.say(`-${host.nf(seconds)}`);
  }

  skipForward(seconds = this.skipForwardSeconds): void {
    const host = getAudioPlayerHost(this);
    this.seek(this.currentTime + seconds);
    host.say(`+${host.nf(seconds)}`);
  }

  setPlaybackRate(rate: number): void {
    const host = getAudioPlayerHost(this);
    this.playbackRate = audioPlayerClamp(rate, 0.25, 4);
    this.media.playbackRate = this.playbackRate;
    host.say(`${host.nf(this.playbackRate)}x`);
    host.save();
  }

  setVolume(value: number): void {
    const host = getAudioPlayerHost(this);
    this.volume = audioPlayerClamp(value, 0, 1);
    this.media.volume = audioPlayerGain(this.volume, this.volumeCurve);
    if (this.volume > 0 && this.muted) this.muted = false;
    host.save();
  }

  toggleMute(): void {
    const host = getAudioPlayerHost(this);
    this.muted = !this.muted;
    this.media.muted = this.muted;
    host.autoplayBlockedState = false;
    host.say(this.lbl(this.muted ? 'mute' : 'unmute'));
    host.save();
  }

  toggleTimeDisplayMode(): void {
    const modes = [
      'elapsed-total',
      'elapsed-remaining',
      'remaining-only',
    ] as const;
    this.timeDisplayMode =
      modes[(modes.indexOf(this.timeDisplayMode) + 1) % 3]!;
  }

  setLoopSegment(start: number, end: number): void {
    this.loopStart = Math.min(start, end);
    this.loopEnd = Math.max(start, end);
    this.send('loop-change', { start: this.loopStart, end: this.loopEnd });
  }

  clearLoopSegment(): void {
    this.loopStart = -1;
    this.loopEnd = -1;
    this.send('loop-change', { start: -1, end: -1 });
  }

  cycleLoop(): void {
    const modes = ['none', 'one', 'all'] as const;
    this.loop = modes[(modes.indexOf(this.loop) + 1) % 3]!;
    this.send('loop-change', { loop: this.loop });
  }

  jumpToLive(): void {
    const s = this.media.seekable;
    const end = s && s.length ? s.end(s.length - 1) : this.duration;
    this.seek(end);
  }

  get behindLive(): number {
    const s = this.media.seekable;
    const end = s && s.length ? s.end(s.length - 1) : this.duration;
    return Math.max(0, end - this.currentTime);
  }

  get atLiveEdge(): boolean {
    return this.behindLive <= this.liveEdgeTolerance;
  }

  async setSinkId(id: string): Promise<void> {
    const m = this.media as HTMLAudioElement & {
      setSinkId?: (id: string) => Promise<void>;
    };
    this.sinkId = id;
    if (m.setSinkId) await m.setSinkId(id);
    this.send('output-device-change', { sinkId: id });
  }

  /** Fades the element volume to a target gain over a time. */
  fadeTo(target: number, ms: number): Promise<void> {
    return new Promise((resolve) => {
      const start = this.media.volume;
      const steps = (this.constructor as typeof WarAudioPlayer).testMode
        ? 1
        : Math.max(1, Math.round(ms / 50));
      let i = 0;
      const tick = () => {
        i++;
        this.media.volume = audioPlayerClamp(
          start + ((target - start) * i) / steps,
          0,
          1,
        );
        if (i >= steps) resolve();
        else this.later('fade', tick, ms / steps);
      };
      tick();
    });
  }
}
