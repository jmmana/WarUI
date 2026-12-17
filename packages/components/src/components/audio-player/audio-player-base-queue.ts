import { audioPlayerShuffleOrder, audioPlayerGain, audioPlayerMove, type WarAudioPlayerTrack, audioPlayerSearch, audioPlayerSafeFilename, audioPlayerClamp } from './audio-player-model.js';
import { getAudioPlayerHost } from './audio-player-host.js';
import type { WarAudioPlayer } from './war-audio-player.js';
import { AudioPlayerChaptersTranscriptBase } from './audio-player-base-chapters-transcript.js';

/** Holds the queue, shuffle, sleep timer, clip and inspector. */
export abstract class AudioPlayerQueueBase extends AudioPlayerChaptersTranscriptBase {
  // ---------- playlist ----------
  private syncTrack(): void {
    const host = getAudioPlayerHost(this);
    if (
      host.lastLoadedTrack === this.activeTrackIndex &&
      this.activeTrack?.src === this.src
    )
      return;
    const t = this.activeTrack;
    if (!t) return;
    host.lastLoadedTrack = this.activeTrackIndex;
    this.src = t.src;
    this.trackTitle = t.title ?? this.trackTitle;
    this.artist = t.artist ?? this.artist;
    this.artwork = t.artwork ?? this.artwork;
    this.send('track-change', { index: this.activeTrackIndex, track: t });
  }

  hasNext(): boolean {
    return this.playlist.length > 1 && this.nextIndex() !== -1;
  }

  private nextIndex(): number {
    const host = getAudioPlayerHost(this);
    const n = this.playlist.length;
    if (this.shuffle) {
      if (host.order.length !== n)
        host.order = audioPlayerShuffleOrder(n, this.activeTrackIndex);
      const at = host.order.indexOf(this.activeTrackIndex);
      return at + 1 < n
        ? host.order[at + 1]!
        : this.loop === 'all'
          ? host.order[0]!
          : -1;
    }
    return this.activeTrackIndex + 1 < n
      ? this.activeTrackIndex + 1
      : this.loop === 'all'
        ? 0
        : -1;
  }

  selectTrack(index: number): void {
    const host = getAudioPlayerHost(this);
    if (!this.playlist[index]) return;
    this.trackHistory.push(this.activeTrackIndex);
    this.activeTrackIndex = index;
    host.lastLoadedTrack = -1;
    host.crossfading = false;
    host.firedMs.clear();
    host.listened.clear();
    this.syncTrack();
    host.loaded = '';
    this.src = this.playlist[index].src;
    void this.loadSource();
    this.requestUpdate();
  }

  private advance(play: boolean): void {
    const i = this.nextIndex();
    if (i < 0) return;
    this.selectTrack(i);
    this.media.volume = audioPlayerGain(this.volume, this.volumeCurve);
    if (play) void this.play();
  }

  nextTrack(): void {
    this.advance(this.playing);
  }

  previousTrack(): void {
    if (this.currentTime > 3 || !this.playlist.length) return this.seek(0);
    const back = this.shuffle
      ? (this.trackHistory.pop() ?? this.activeTrackIndex - 1)
      : this.activeTrackIndex - 1;
    this.selectTrack(
      back < 0 ? (this.loop === 'all' ? this.playlist.length - 1 : 0) : back,
    );
    this.trackHistory.pop();
    if (this.playing) void this.play();
  }

  toggleShuffle(): void {
    const host = getAudioPlayerHost(this);
    this.shuffle = !this.shuffle;
    host.order = [];
    this.send('shuffle-change', { shuffle: this.shuffle });
  }

  get shuffleOrder(): number[] {
    const host = getAudioPlayerHost(this);
    return this.shuffle ? (this.nextIndex(), [...host.order]) : [];
  }

  moveTrack(from: number, to: number): void {
    const current = this.activeTrack;
    this.playlist = audioPlayerMove(this.playlist, from, to);
    this.activeTrackIndex = Math.max(
      0,
      this.playlist.indexOf(current as WarAudioPlayerTrack),
    );
    this.send('queue-change', { from, to });
  }

  removeTrack(index: number): void {
    const current = this.activeTrack;
    this.playlist = this.playlist.filter((_, i) => i !== index);
    this.activeTrackIndex = Math.max(
      0,
      this.playlist.indexOf(current as WarAudioPlayerTrack),
    );
    this.send('queue-change', { removed: index });
  }

  toggleFavorite(index: number): void {
    this.playlist = this.playlist.map((t, i) =>
      i === index ? { ...t, favorite: !t.favorite } : t,
    );
    this.send('track-favorite', {
      index,
      favorite: this.playlist[index]?.favorite,
    });
  }

  get filteredQueue(): { track: WarAudioPlayerTrack; index: number }[] {
    const all = this.playlist.map((track, index) => ({ track, index }));
    if (!this.queueFilter) return all;
    const keep = audioPlayerSearch(
      all,
      this.queueFilter,
      (x) => `${x.track.title ?? ''} ${x.track.artist ?? ''}`,
      this.accentInsensitiveSearch,
    );
    return keep.map((i) => all[i]!);
  }

  setQueueFilter(q: string): void {
    this.queueFilter = q;
    this.requestUpdate();
  }

  reportStreamQuality(quality: string): void {
    this.send('stream-quality-change', { quality });
  }


  // ---------- download, sleep, clip, zoom ----------
  download(): void {
    const host = getAudioPlayerHost(this);
    const ext = (this.src.split('?')[0] ?? '').split('.').pop() || 'mp3';
    const name =
      this.downloadFilename ||
      audioPlayerSafeFilename(this.displayTitle, ext.length <= 5 ? ext : 'mp3');
    const a = this.ownerDocument.createElement('a');
    a.href = host.objectUrl || this.src;
    a.download = name;
    if (!(this.constructor as typeof WarAudioPlayer).testMode) a.click();
    this.send('download', { filename: name, src: this.src });
  }

  setSleepTimer(value: number | 'end-of-track' | null): void {
    this.cancelLater('sleep');
    if (value === null || value === 0) {
      this.sleepRemaining = 0;
      this.sleepTimerMinutes = 0;
      return;
    }
    if (value === 'end-of-track') {
      this.sleepRemaining = -1;
      return;
    }
    this.sleepTimerMinutes = value;
    this.sleepRemaining = value * 60;
    const tick = () => {
      this.sleepRemaining--;
      if (this.sleepRemaining <= 0) {
        this.sleepRemaining = 0;
        void this.fadeTo(0, 3000).then(() => {
          this.media.pause();
          this.media.volume = audioPlayerGain(this.volume, this.volumeCurve);
          this.send('sleep', { done: true });
        });
      } else this.later('sleep', tick, (this.constructor as typeof WarAudioPlayer).testMode ? 1 : 1000);
      this.requestUpdate();
    };
    this.later('sleep', tick, (this.constructor as typeof WarAudioPlayer).testMode ? 1 : 1000);
  }

  setClip(start: number, end: number): void {
    let a = Math.max(0, Math.min(start, end));
    let b = Math.max(start, end);
    if (b - a < this.minClipDuration) b = a + this.minClipDuration;
    if (this.maxClipDuration > 0 && b - a > this.maxClipDuration)
      b = a + this.maxClipDuration;
    if (this.duration > 0) {
      b = Math.min(b, this.duration);
      a = Math.min(a, b - this.minClipDuration);
    }
    this.clipStart = a;
    this.clipEnd = b;
    this.send('clip-change', { start: a, end: b });
  }

  setZoom(level: number): void {
    this.zoomLevel = audioPlayerClamp(level, 1, 8);
  }

  /** The peaks visible at the current zoom, centred on the position. */
  get visiblePeaks(): number[] {
    const all = this.peakList;
    if (this.zoomLevel <= 1 || !all.length) return all;
    const size = Math.ceil(all.length / this.zoomLevel);
    const centre =
      this.duration > 0 && this.autoScrollZoom
        ? Math.floor((this.currentTime / this.duration) * all.length)
        : 0;
    const from = audioPlayerClamp(centre - (size >> 1), 0, all.length - size);
    return all.slice(from, from + size);
  }

  /** Problems found with the current setup, for developers. */
  inspect(): string[] {
    const out: string[] = [];
    if (!this.src && !this.srcObject && !this.file && !this.sources.length)
      out.push('No audio source');
    if (
      this.src &&
      /^https?:/.test(this.src) &&
      !this.crossOrigin &&
      (this.visualizer === 'spectrum' || this.autoGeneratePeaks)
    )
      out.push(
        'Cross-origin source without crossOrigin: analysis may be blocked',
      );
    for (const s of this.sources)
      if (s.type && !this.media.canPlayType?.(s.type))
        out.push(`Codec not supported: ${s.type}`);
    if (this.error) out.push(`Media error: ${this.error}`);
    return out;
  }
}
