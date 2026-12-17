import { ashared } from './audio-player-shared.js';
import { type WarAudioPlayerGraph } from './audio-player-types.js';
import { getAudioContext, disconnectCustomGraph, applyEq, startFrames, stopFrames, frameRunning, analyse, setLevelSamples, clipping, reportLevel, peakList, getPeaks, maybePeaks, cachedFromStorage, generatePeaks, readMetadata, setZoom, visiblePeaks } from './audio-player-graph.js';
import { getAudioPlayerHost } from './audio-player-host.js';
import { syncChapter, goToChapter, nextChapter, prevChapter, fetchCues, setCaptionTrack, speakers, setSpeakerFilter, visibleCues, searchTranscript, jumpToHit, exportTranscript, copyTranscript, activeWord, caption, toggleAudioDescription } from './audio-player-transcript.js';
import { type WarAudioPlayerCue, type WarAudioPlayerTrack } from './audio-player-model.js';
import { addBookmark, getShareUrl, syncUrl, mediaSession } from './audio-player-persistence.js';
import { syncTrack, hasNext, nextIndex, selectTrack, advance, nextTrack, previousTrack, toggleShuffle, shuffleOrder, moveTrack, removeTrack, toggleFavorite, filteredQueue, setQueueFilter } from './audio-player-queue.js';
import { play } from './audio-player-playback.js';
import { reportStreamQuality, download, setSleepTimer, setClip, inspect } from './audio-player-tools.js';
import { seekFraction, fractionAt, onScrubDown } from './audio-player-interaction.js';
import { AudioPlayerBaseBehavior3 } from './audio-player-base-behavior-3.js';

/** Behavior group 4 of the audio-player. */
export class AudioPlayerBaseBehavior4 extends AudioPlayerBaseBehavior3 {
  /** Creates (once) the analysis and equalizer graph. */
  getAudioGraph(): WarAudioPlayerGraph | undefined {
    if (getAudioPlayerHost(this).graph) return getAudioPlayerHost(this).graph;
    if (!ashared.shared) {
      const ctx = getAudioPlayerHost(this).makeContext();
      if (!ctx) return undefined;
      ashared.shared = { ctx, users: 0 };
    }
    ashared.shared.users++;
    const ctx = ashared.shared.ctx;
    const source = ctx.createMediaElementSource(getAudioPlayerHost(this).media);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = getAudioPlayerHost(this).fftSize;
    analyser.smoothingTimeConstant = getAudioPlayerHost(this).smoothingTimeConstant;
    const filters = [60, 230, 910, 3600, 14000].map((f) => {
      const node = ctx.createBiquadFilter();
      node.type = 'peaking';
      node.frequency.value = f;
      return node;
    });
    let last: AudioNode = source;
    for (const f of filters) {
      last.connect(f);
      last = f;
    }
    last.connect(analyser);
    analyser.connect(ctx.destination);
    getAudioPlayerHost(this).graph = { context: ctx, source, analyser, filters };
    this.applyEq();
    getAudioPlayerHost(this).onAudioGraphReady?.(getAudioPlayerHost(this).graph!);
    return getAudioPlayerHost(this).graph;
  }

  getAudioContext(): AudioContext | undefined { return getAudioContext(getAudioPlayerHost(this)); }

  disconnectCustomGraph(): void { disconnectCustomGraph(getAudioPlayerHost(this)); }

  protected releaseGraph(): void {
    if (!getAudioPlayerHost(this).graph) return;
    getAudioPlayerHost(this).graph = undefined;
    if (ashared.shared && --ashared.shared.users <= 0) {
      void ashared.shared.ctx.close?.();
      ashared.shared = undefined;
    }
  }

  protected applyEq(): void { applyEq(getAudioPlayerHost(this)); }

  protected startFrames(): void { startFrames(getAudioPlayerHost(this)); }

  protected stopFrames(): void { stopFrames(getAudioPlayerHost(this)); }

  get frameRunning(): boolean { return frameRunning(getAudioPlayerHost(this)); }

  protected analyse(): void { analyse(getAudioPlayerHost(this)); }

  /** Updates the level meter from raw samples. */
  setLevelSamples(samples: ArrayLike<number>): void { setLevelSamples(getAudioPlayerHost(this), samples); }

  get clipping(): boolean { return clipping(getAudioPlayerHost(this)); }

  /** Skips silence by speeding up while the level is below the threshold. */
  reportLevel(db: number, dt: number): void { reportLevel(getAudioPlayerHost(this), db, dt); }

  get peakList(): number[] { return peakList(getAudioPlayerHost(this)); }

  getPeaks(): number[] { return getPeaks(getAudioPlayerHost(this)); }

  protected maybePeaks(): void { maybePeaks(getAudioPlayerHost(this)); }

  protected cachedFromStorage(): number[] | undefined { return cachedFromStorage(getAudioPlayerHost(this)); }

  async generatePeaks(): Promise<number[]> { return generatePeaks(getAudioPlayerHost(this)); }

  protected async readMetadata(url: string): Promise<void> { return readMetadata(getAudioPlayerHost(this), url); }

  protected syncChapter(): void { syncChapter(getAudioPlayerHost(this)); }

  goToChapter(index: number): void { goToChapter(getAudioPlayerHost(this), index); }

  nextChapter(): void { nextChapter(getAudioPlayerHost(this)); }

  prevChapter(): void { prevChapter(getAudioPlayerHost(this)); }

  protected async fetchCues(src: string): Promise<void> { return fetchCues(getAudioPlayerHost(this), src); }

  async setCaptionTrack(lang: string): Promise<void> { return setCaptionTrack(getAudioPlayerHost(this), lang); }

  get speakers(): string[] { return speakers(getAudioPlayerHost(this)); }

  setSpeakerFilter(name: string): void { setSpeakerFilter(getAudioPlayerHost(this), name); }

  get visibleCues(): WarAudioPlayerCue[] { return visibleCues(getAudioPlayerHost(this)); }

  searchTranscript(query: string): number[] { return searchTranscript(getAudioPlayerHost(this), query); }

  jumpToHit(n = 0): void { jumpToHit(getAudioPlayerHost(this), n); }

  exportTranscript(format: 'txt' | 'vtt' | 'srt' | 'json' = 'txt'): string { return exportTranscript(getAudioPlayerHost(this), format); }

  async copyTranscript(): Promise<boolean> { return copyTranscript(getAudioPlayerHost(this)); }

  get activeWord(): number { return activeWord(getAudioPlayerHost(this)); }

  get caption(): string { return caption(getAudioPlayerHost(this)); }

  toggleAudioDescription(): void { toggleAudioDescription(getAudioPlayerHost(this)); }

  addBookmark(time = getAudioPlayerHost(this).currentTime, label = ''): void { addBookmark(getAudioPlayerHost(this), time, label); }

  getShareUrl(time = getAudioPlayerHost(this).currentTime): string { return getShareUrl(getAudioPlayerHost(this), time); }

  protected syncUrl(): void { syncUrl(getAudioPlayerHost(this)); }

  protected mediaSession(): void { mediaSession(getAudioPlayerHost(this)); }

  protected syncTrack(): void { syncTrack(getAudioPlayerHost(this)); }

  hasNext(): boolean { return hasNext(getAudioPlayerHost(this)); }

  protected nextIndex(): number { return nextIndex(getAudioPlayerHost(this)); }

  selectTrack(index: number): void { selectTrack(getAudioPlayerHost(this), index); }

  protected advance(play: boolean): void { advance(getAudioPlayerHost(this), play); }

  nextTrack(): void { nextTrack(getAudioPlayerHost(this)); }

  previousTrack(): void { previousTrack(getAudioPlayerHost(this)); }

  toggleShuffle(): void { toggleShuffle(getAudioPlayerHost(this)); }

  get shuffleOrder(): number[] { return shuffleOrder(getAudioPlayerHost(this)); }

  moveTrack(from: number, to: number): void { moveTrack(getAudioPlayerHost(this), from, to); }

  removeTrack(index: number): void { removeTrack(getAudioPlayerHost(this), index); }

  toggleFavorite(index: number): void { toggleFavorite(getAudioPlayerHost(this), index); }

  get filteredQueue(): { track: WarAudioPlayerTrack; index: number }[] { return filteredQueue(getAudioPlayerHost(this)); }

  setQueueFilter(q: string): void { setQueueFilter(getAudioPlayerHost(this), q); }

  reportStreamQuality(quality: string): void { reportStreamQuality(getAudioPlayerHost(this), quality); }

  download(): void { download(getAudioPlayerHost(this)); }

  setSleepTimer(value: number | 'end-of-track' | null): void { setSleepTimer(getAudioPlayerHost(this), value); }

  setClip(start: number, end: number): void { setClip(getAudioPlayerHost(this), start, end); }

  setZoom(level: number): void { setZoom(getAudioPlayerHost(this), level); }

  /** The peaks visible at the current zoom, centred on the position. */
  get visiblePeaks(): number[] { return visiblePeaks(getAudioPlayerHost(this)); }

  /** Problems found with the current setup, for developers. */
  inspect(): string[] { return inspect(getAudioPlayerHost(this)); }

  seekFraction(f: number): void { seekFraction(getAudioPlayerHost(this), f); }

  protected fractionAt(event: PointerEvent): number { return fractionAt(getAudioPlayerHost(this), event); }

  protected onScrubDown = (event: PointerEvent): void => onScrubDown(getAudioPlayerHost(this), event);
}
