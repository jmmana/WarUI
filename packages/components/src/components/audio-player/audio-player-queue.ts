import { audioPlayerGain, audioPlayerMove, audioPlayerSearch, audioPlayerShuffleOrder, type WarAudioPlayerTrack } from './audio-player-model.js';
import type { AudioPlayerHost } from './audio-player-host.js';
import type { WarAudioPlayer } from './war-audio-player.js';

/** Computes queue for WarAudioPlayer. */
export function queue(host: AudioPlayerHost): WarAudioPlayerTrack[] {
  return host.playlist;
}

/** Computes displayTitle for WarAudioPlayer. */
export function displayTitle(host: AudioPlayerHost): string {
  return host.trackTitle || (host.src ? host.lbl('untitled') : '');
}

/** Computes activeTrack for WarAudioPlayer. */
export function activeTrack(host: AudioPlayerHost): WarAudioPlayerTrack | undefined {
  return host.playlist[host.activeTrackIndex];
}

/** Executes syncTrack for WarAudioPlayer. */
export function syncTrack(host: AudioPlayerHost): void {
  if (
    host.lastLoadedTrack === host.activeTrackIndex &&
    host.activeTrack?.src === host.src
  )
    return;
  const t = host.activeTrack;
  if (!t) return;
  host.lastLoadedTrack = host.activeTrackIndex;
  host.src = t.src;
  host.trackTitle = t.title ?? host.trackTitle;
  host.artist = t.artist ?? host.artist;
  host.artwork = t.artwork ?? host.artwork;
  host.send('track-change', { index: host.activeTrackIndex, track: t });
}

/** Executes hasNext for WarAudioPlayer. */
export function hasNext(host: AudioPlayerHost): boolean {
  return host.playlist.length > 1 && host.nextIndex() !== -1;
}

/** Executes nextIndex for WarAudioPlayer. */
export function nextIndex(host: AudioPlayerHost): number {
  const n = host.playlist.length;
  if (host.shuffle) {
    if (host.order.length !== n)
      host.order = audioPlayerShuffleOrder(n, host.activeTrackIndex);
    const at = host.order.indexOf(host.activeTrackIndex);
    return at + 1 < n
      ? host.order[at + 1]!
      : host.loop === 'all'
        ? host.order[0]!
        : -1;
  }
  return host.activeTrackIndex + 1 < n
    ? host.activeTrackIndex + 1
    : host.loop === 'all'
      ? 0
      : -1;
}

/** Executes selectTrack for WarAudioPlayer. */
export function selectTrack(host: AudioPlayerHost, index: number): void {
  if (!host.playlist[index]) return;
  host.trackHistory.push(host.activeTrackIndex);
  host.activeTrackIndex = index;
  host.lastLoadedTrack = -1;
  host.crossfading = false;
  host.firedMs.clear();
  host.listened.clear();
  host.syncTrack();
  host.loaded = '';
  host.src = host.playlist[index].src;
  void host.loadSource();
  host.requestUpdate();
}

/** Executes advance for WarAudioPlayer. */
export function advance(host: AudioPlayerHost, play: boolean): void {
  const i = host.nextIndex();
  if (i < 0) return;
  host.selectTrack(i);
  host.media.volume = audioPlayerGain(host.volume, host.volumeCurve);
  if (play) void host.play();
}

/** Executes nextTrack for WarAudioPlayer. */
export function nextTrack(host: AudioPlayerHost): void {
  host.advance(host.playing);
}

/** Executes previousTrack for WarAudioPlayer. */
export function previousTrack(host: AudioPlayerHost): void {
  if (host.currentTime > 3 || !host.playlist.length) return host.seek(0);
  const back = host.shuffle
    ? (host.trackHistory.pop() ?? host.activeTrackIndex - 1)
    : host.activeTrackIndex - 1;
  host.selectTrack(
    back < 0 ? (host.loop === 'all' ? host.playlist.length - 1 : 0) : back,
  );
  host.trackHistory.pop();
  if (host.playing) void host.play();
}

/** Executes toggleShuffle for WarAudioPlayer. */
export function toggleShuffle(host: AudioPlayerHost): void {
  host.shuffle = !host.shuffle;
  host.order = [];
  host.send('shuffle-change', { shuffle: host.shuffle });
}

/** Computes shuffleOrder for WarAudioPlayer. */
export function shuffleOrder(host: AudioPlayerHost): number[] {
  return host.shuffle ? (host.nextIndex(), [...host.order]) : [];
}

/** Executes moveTrack for WarAudioPlayer. */
export function moveTrack(host: AudioPlayerHost, from: number, to: number): void {
  const current = host.activeTrack;
  host.playlist = audioPlayerMove(host.playlist, from, to);
  host.activeTrackIndex = Math.max(
    0,
    host.playlist.indexOf(current as WarAudioPlayerTrack),
  );
  host.send('queue-change', { from, to });
}

/** Executes removeTrack for WarAudioPlayer. */
export function removeTrack(host: AudioPlayerHost, index: number): void {
  const current = host.activeTrack;
  host.playlist = host.playlist.filter((_, i) => i !== index);
  host.activeTrackIndex = Math.max(
    0,
    host.playlist.indexOf(current as WarAudioPlayerTrack),
  );
  host.send('queue-change', { removed: index });
}

/** Executes toggleFavorite for WarAudioPlayer. */
export function toggleFavorite(host: AudioPlayerHost, index: number): void {
  host.playlist = host.playlist.map((t, i) =>
    i === index ? { ...t, favorite: !t.favorite } : t,
  );
  host.send('track-favorite', {
    index,
    favorite: host.playlist[index]?.favorite,
  });
}

/** Computes filteredQueue for WarAudioPlayer. */
export function filteredQueue(host: AudioPlayerHost): { track: WarAudioPlayerTrack; index: number }[] {
  const all = host.playlist.map((track, index) => ({ track, index }));
  if (!host.queueFilter) return all;
  const keep = audioPlayerSearch(
    all,
    host.queueFilter,
    (x) => `${x.track.title ?? ''} ${x.track.artist ?? ''}`,
    host.accentInsensitiveSearch,
  );
  return keep.map((i) => all[i]!);
}

/** Executes setQueueFilter for WarAudioPlayer. */
export function setQueueFilter(host: AudioPlayerHost, q: string): void {
  host.queueFilter = q;
  host.requestUpdate();
}
