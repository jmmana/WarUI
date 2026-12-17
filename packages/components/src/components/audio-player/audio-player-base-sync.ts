import { getAudioPlayerHost } from './audio-player-host.js';
import { localBus } from './audio-player-shared.js';
import { AudioPlayerPlaybackBase } from './audio-player-base-playback.js';

/** Holds the saved state, listening stats and cross-tab sync. */
export abstract class AudioPlayerSyncBase extends AudioPlayerPlaybackBase {
  // ---------- persistence, listening, sync ----------
  private syncId = Math.random().toString(36).slice(2);

  private key(): string {
    return `war-audio:${this.storageKey}`;
  }

  private save(): void {
    const host = getAudioPlayerHost(this);
    if (!this.storageKey) return;
    const now = this.clock ? this.clock() : Date.now();
    if (now - host.savedAt < 1000 && this.playing) return;
    host.savedAt = now;
    const data: Record<string, unknown> = {};
    if (this.persistPosition) data.time = this.currentTime;
    if (this.persistSettings)
      Object.assign(data, {
        volume: this.volume,
        muted: this.muted,
        rate: this.playbackRate,
      });
    try {
      localStorage.setItem(this.key(), JSON.stringify(data));
    } catch {
      /* storage unavailable */
    }
  }

  private restore(timeToo = false): void {
    if (!this.storageKey) return;
    try {
      const d = JSON.parse(
        localStorage.getItem(this.key()) ?? 'null',
      ) as Record<string, number | boolean> | null;
      if (!d) return;
      if (this.persistSettings) {
        if (typeof d.volume === 'number') this.volume = d.volume;
        if (typeof d.muted === 'boolean') this.muted = d.muted;
        if (typeof d.rate === 'number') this.playbackRate = d.rate;
      }
      if (
        timeToo &&
        this.persistPosition &&
        typeof d.time === 'number' &&
        d.time > 0
      )
        this.seek(d.time);
    } catch {
      /* bad data */
    }
  }

  clearSavedState(): void {
    localStorage.removeItem(this.key());
  }

  getUniqueListenedSeconds(): number {
    const host = getAudioPlayerHost(this);
    return host.listened.size;
  }

  private flushListen(): void {
    const host = getAudioPlayerHost(this);
    const seconds = host.listened.size;
    if (seconds !== host.listenAt) {
      host.listenAt = seconds;
      this.send('listen-time', { seconds, duration: this.duration });
    }
  }

  private postSync(message: { type: string; id: string; at: number }): void {
    const host = getAudioPlayerHost(this);
    if (!this.crossTabSync) return;
    if (host.channel) host.channel.postMessage(message);
    else
      for (const listener of localBus.get(this.syncChannel) ?? [])
        if (listener !== this.onSync) listener(message);
  }

  private lastPlayAt = 0;

  private onSync = (d: { type?: string; id?: string; at?: number }): void => {
    if (
      d.type === 'play' &&
      d.id !== this.syncId &&
      this.playing &&
      (d.at ?? 0) > this.lastPlayAt
    )
      this.media.pause();
  };

  private openChannel(): void {
    const host = getAudioPlayerHost(this);
    host.channel?.close();
    host.channel = undefined;
    for (const set of localBus.values()) set.delete(this.onSync);
    if (!this.crossTabSync) return;
    if (typeof BroadcastChannel === 'undefined') {
      const set = localBus.get(this.syncChannel) ?? new Set();
      set.add(this.onSync);
      localBus.set(this.syncChannel, set);
      return;
    }
    host.channel = new BroadcastChannel(this.syncChannel);
    host.channel.onmessage = (event: MessageEvent) =>
      this.onSync(event.data as { type?: string; id?: string; at?: number });
  }
}
