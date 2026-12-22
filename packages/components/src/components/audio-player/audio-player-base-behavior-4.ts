import { ashared } from './audio-player-shared.js';
import { type WarAudioPlayerGraph } from './audio-player-types.js';
import { getAudioContext, applyCustomGraph, applyEq, applyFrames, updateFrames, isFrameRunning, applyAnalyse, setLevelSamples, isClipping, applyReportLevel, getPeakList, getPeaks, applyMaybePeaks, getCachedFromStorage, setZoom, getVisiblePeaks } from './audio-player-graph.js';
import { getAudioPlayerHost } from './audio-player-host.js';
import { syncChapter, applyGoToChapter, applyNextChapter, applyPrevChapter, loadCues, setCaptionTrack, getSpeakers, setSpeakerFilter, getVisibleCues, getSearchTranscript, applyJumpToHit, createTranscript, applyTranscript, getActiveWord, getCaption, toggleAudioDescription } from './audio-player-transcript.js';
import { type WarAudioPlayerCue, type WarAudioPlayerTrack } from './audio-player-model.js';
import { applyBookmark, getShareUrl, applyMediaSession } from './audio-player-persistence.js';
import { syncTrack, hasNext, getNextIndex, resolveTrack, applyAdvance, applyNextTrack, applyPreviousTrack, toggleShuffle, getShuffleOrder, updateTrack, applyTrack, toggleFavorite, getFilteredQueue, setQueueFilter } from './audio-player-queue.js';
import './audio-player-playback.js';
import { applyReportStreamQuality, applyDownload, setSleepTimer, setClip, getInspect } from './audio-player-tools.js';
import { applySeekFraction, getFractionAt, handleScrubDown } from './audio-player-interaction.js';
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

  disconnectCustomGraph(): void { applyCustomGraph(getAudioPlayerHost(this)); }

  protected releaseGraph(): void {
    if (!getAudioPlayerHost(this).graph) return;
    getAudioPlayerHost(this).graph = undefined;
    if (ashared.shared && --ashared.shared.users <= 0) {
      void ashared.shared.ctx.close?.();
      ashared.shared = undefined;
    }
  }

  protected applyEq(): void { applyEq(getAudioPlayerHost(this)); }

  protected startFrames(): void { applyFrames(getAudioPlayerHost(this)); }

  protected stopFrames(): void { updateFrames(getAudioPlayerHost(this)); }

  get frameRunning(): boolean { return isFrameRunning(getAudioPlayerHost(this)); }

  protected analyse(): void { applyAnalyse(getAudioPlayerHost(this)); }

  /** Updates the level meter from raw samples. */
  setLevelSamples(samples: ArrayLike<number>): void { setLevelSamples(getAudioPlayerHost(this), samples); }

  get clipping(): boolean { return isClipping(getAudioPlayerHost(this)); }

  /** Skips silence by speeding up while the level is below the threshold. */
  reportLevel(db: number, dt: number): void { applyReportLevel(getAudioPlayerHost(this), db, dt); }

  get peakList(): number[] { return getPeakList(getAudioPlayerHost(this)); }

  getPeaks(): number[] { return getPeaks(getAudioPlayerHost(this)); }

  protected maybePeaks(): void { applyMaybePeaks(getAudioPlayerHost(this)); }

  protected cachedFromStorage(): number[] | undefined { return getCachedFromStorage(getAudioPlayerHost(this)); }

  async generatePeaks(): Promise<number[]> {
    try {
      const { getGeneratePeaks } = await import('./audio-player-peaks.js');
      return await getGeneratePeaks(getAudioPlayerHost(this));
    } catch {
      return [];
    }
  }

  protected async readMetadata(url: string): Promise<void> {
    try {
      const { getMetadata } = await import('./audio-player-peaks.js');
      await getMetadata(getAudioPlayerHost(this), url);
    } catch {
      /* no tags */
    }
  }

  protected syncChapter(): void { syncChapter(getAudioPlayerHost(this)); }

  goToChapter(index: number): void { applyGoToChapter(getAudioPlayerHost(this), index); }

  nextChapter(): void { applyNextChapter(getAudioPlayerHost(this)); }

  prevChapter(): void { applyPrevChapter(getAudioPlayerHost(this)); }

  protected async fetchCues(src: string): Promise<void> { return loadCues(getAudioPlayerHost(this), src); }

  async setCaptionTrack(lang: string): Promise<void> { return setCaptionTrack(getAudioPlayerHost(this), lang); }

  get speakers(): string[] { return getSpeakers(getAudioPlayerHost(this)); }

  setSpeakerFilter(name: string): void { setSpeakerFilter(getAudioPlayerHost(this), name); }

  get visibleCues(): WarAudioPlayerCue[] { return getVisibleCues(getAudioPlayerHost(this)); }

  searchTranscript(query: string): number[] { return getSearchTranscript(getAudioPlayerHost(this), query); }

  jumpToHit(n = 0): void { applyJumpToHit(getAudioPlayerHost(this), n); }

  exportTranscript(format: 'txt' | 'vtt' | 'srt' | 'json' = 'txt'): string { return createTranscript(getAudioPlayerHost(this), format); }

  async copyTranscript(): Promise<boolean> { return applyTranscript(getAudioPlayerHost(this)); }

  get activeWord(): number { return getActiveWord(getAudioPlayerHost(this)); }

  get caption(): string { return getCaption(getAudioPlayerHost(this)); }

  toggleAudioDescription(): void { toggleAudioDescription(getAudioPlayerHost(this)); }

  addBookmark(time = getAudioPlayerHost(this).currentTime, label = ''): void { applyBookmark(getAudioPlayerHost(this), time, label); }

  getShareUrl(time = getAudioPlayerHost(this).currentTime): string { return getShareUrl(getAudioPlayerHost(this), time); }

  protected syncUrl(): void {
    const host = getAudioPlayerHost(this);
    if (host.syncUrlParam) this.withMemory((memory) => memory.syncUrl(host));
  }

  protected mediaSession(): void { applyMediaSession(getAudioPlayerHost(this)); }

  protected syncTrack(): void { syncTrack(getAudioPlayerHost(this)); }

  hasNext(): boolean { return hasNext(getAudioPlayerHost(this)); }

  protected nextIndex(): number { return getNextIndex(getAudioPlayerHost(this)); }

  selectTrack(index: number): void { resolveTrack(getAudioPlayerHost(this), index); }

  protected advance(play: boolean): void { applyAdvance(getAudioPlayerHost(this), play); }

  nextTrack(): void { applyNextTrack(getAudioPlayerHost(this)); }

  previousTrack(): void { applyPreviousTrack(getAudioPlayerHost(this)); }

  toggleShuffle(): void { toggleShuffle(getAudioPlayerHost(this)); }

  get shuffleOrder(): number[] { return getShuffleOrder(getAudioPlayerHost(this)); }

  moveTrack(from: number, to: number): void { updateTrack(getAudioPlayerHost(this), from, to); }

  removeTrack(index: number): void { applyTrack(getAudioPlayerHost(this), index); }

  toggleFavorite(index: number): void { toggleFavorite(getAudioPlayerHost(this), index); }

  get filteredQueue(): { track: WarAudioPlayerTrack; index: number }[] { return getFilteredQueue(getAudioPlayerHost(this)); }

  setQueueFilter(q: string): void { setQueueFilter(getAudioPlayerHost(this), q); }

  reportStreamQuality(quality: string): void { applyReportStreamQuality(getAudioPlayerHost(this), quality); }

  download(): void { applyDownload(getAudioPlayerHost(this)); }

  setSleepTimer(value: number | 'end-of-track' | null): void { setSleepTimer(getAudioPlayerHost(this), value); }

  setClip(start: number, end: number): void { setClip(getAudioPlayerHost(this), start, end); }

  setZoom(level: number): void { setZoom(getAudioPlayerHost(this), level); }

  /** The peaks visible at the current zoom, centred on the position. */
  get visiblePeaks(): number[] { return getVisiblePeaks(getAudioPlayerHost(this)); }

  /** Problems found with the current setup, for developers. */
  inspect(): string[] { return getInspect(getAudioPlayerHost(this)); }

  seekFraction(f: number): void { applySeekFraction(getAudioPlayerHost(this), f); }

  protected fractionAt(event: PointerEvent): number { return getFractionAt(getAudioPlayerHost(this), event); }

  protected onScrubDown = (event: PointerEvent): void => handleScrubDown(getAudioPlayerHost(this), event);
}
