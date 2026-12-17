import { nothing, type PropertyValues, type TemplateResult } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarKitElement } from '../../base/war-kit-element.js';
import { audioPlayerStyles } from './audio-player-styles.js';
import { audioPlayerClamp, audioPlayerConfig, audioPlayerGain, type WarAudioPlayerChapter, type WarAudioPlayerCue, type WarAudioPlayerTrack } from './audio-player-model.js';
import { defineFeatures } from '../../base/features.js';
import type { WarAudioPlayerSource, WarAudioPlayerTextTrack, WarAudioPlayerAnnotation, WarAudioPlayerBookmark, WarAudioPlayerGraph } from './audio-player-types.js';
import { groups, peakCache, localBus, props } from './audio-player-constants.js';

import { getAudioPlayerHost } from './audio-player-host.js';
import { asText, lbl, resolvedDir, tf, nf, reduced, say, valueText } from './audio-player-locale.js';
import { paused, ended, state, buffered, effectiveVolume, autoplayBlocked, play, pause, toggle, stop, seek, skipBackward, skipForward, setPlaybackRate, setVolume, toggleMute, toggleTimeDisplayMode, setLoopSegment, clearLoopSegment, cycleLoop, jumpToLive, behindLive, atLiveEdge, setSinkId, fadeTo } from './audio-player-playback.js';
import { setVisible, resolveSrc, loadSource, ensureLoaded, onTime, onEnded, onError, reload } from './audio-player-source.js';
import { reportStreamQuality, download, setSleepTimer, setClip, inspect } from './audio-player-tools.js';
import { key, save, restore, clearSavedState, getUniqueListenedSeconds, flushListen, postSync, onSync, openChannel, addBookmark, getShareUrl, syncUrl, mediaSession } from './audio-player-persistence.js';
import { makeContext, getAudioContext, disconnectCustomGraph, applyEq, startFrames, stopFrames, frameRunning, analyse, setLevelSamples, clipping, reportLevel, peakList, getPeaks, maybePeaks, cachedFromStorage, generatePeaks, readMetadata, setZoom, visiblePeaks } from './audio-player-graph.js';
import { currentChapter, activeCue, syncChapter, goToChapter, nextChapter, prevChapter, fetchCues, setCaptionTrack, speakers, setSpeakerFilter, visibleCues, searchTranscript, jumpToHit, exportTranscript, copyTranscript, activeWord, caption, toggleAudioDescription } from './audio-player-transcript.js';
import { queue, displayTitle, activeTrack, syncTrack, hasNext, nextIndex, selectTrack, advance, nextTrack, previousTrack, toggleShuffle, shuffleOrder, moveTrack, removeTrack, toggleFavorite, filteredQueue, setQueueFilter } from './audio-player-queue.js';
import { seekFraction, fractionAt, onScrubDown, onScrubMove, onScrubUp, preview, onScrubKey, onKey, onDrop } from './audio-player-interaction.js';
import { btn, bdi, renderTimeline, renderTime, renderControls, renderMeta, renderPanels, render } from './audio-player-render.js';

export type { WarAudioPlayerSource, WarAudioPlayerTextTrack, WarAudioPlayerAnnotation, WarAudioPlayerBookmark, WarAudioPlayerGraph } from './audio-player-types.js';

let syncSeq = 0;

let shared: { ctx: AudioContext; users: number } | undefined;

/**
 * An accessible audio player with waveform, chapters, transcript and queue.
 *
 * @tag war-audio-player
 * @fires war-play - Playback started.
 * @fires war-pause - Playback paused.
 * @fires war-ended - Playback reached the end.
 * @fires war-seek - The position changed by a seek.
 * @fires war-timeupdate - The position advanced.
 * @fires war-waiting - The player is waiting for data.
 * @fires war-canplay - Enough data is available.
 * @fires war-error - The media failed.
 * @fires war-chapter-change - The active chapter changed.
 * @fires war-cue-change - The active transcript cue changed.
 * @fires war-track-change - The active track changed.
 * @fires war-milestone - A listening milestone was reached.
 * @slot actions-start - Content before the controls.
 * @slot actions-end - Content after the controls.
 * @slot metadata-extra - Extra content beside the title.
 * @csspart base - The player root.
 * @csspart play-button - The play button.
 * @csspart scrubber - The timeline.
 * @csspart waveform - The waveform.
 * @csspart artwork - The cover art.
 */
export class WarAudioPlayer extends WarKitElement {
  static readonly suffix = 'audio-player';

  static override styles = [WarKitElement.styles as never, audioPlayerStyles];

  static testMode = false;

  /** Loaded when one of their properties is set; `audio-player/full` loads all. */
  static override features = defineFeatures({
    transcript: {
      props: {
        transcriptSrc: '',
        cues: [],
        showTranscript: false,
        autoScrollTranscript: true,
        searchableTranscript: true,
        showCaptions: false,
        wordHighlight: true,
        tracks: [],
        activeTrackLang: '',
        showSpeakers: true,
        speakerFilter: '',
        showTranscriptExport: false,
      },
      load: () => import('./features/transcript.js'),
    },
    playlist: {
      props: {
        playlist: [],
        activeTrackIndex: 0,
        shuffle: false,
        reorderableQueue: false,
        searchablePlaylist: false,
        showTrackFavorites: false,
      },
      load: () => import('./features/playlist.js'),
    },
    visualizer: {
      props: {
        visualizer: 'bar',
        peaks: [],
        barWidth: 3,
        barGap: 2,
        barRadius: 2,
        barAlign: 'center',
        stereoChannels: false,
        showLevelMeter: false,
        clipThresholdDb: -0.5,
        zoomLevel: 1,
      },
      load: () => import('./features/visualizer.js'),
    },
    panels: {
      props: {
        chapters: [],
        showChapterList: false,
        showShortcutsHelp: false,
        devInspector: false,
      },
      load: () => import('./features/panels.js'),
    },
  });

  static override properties = {
    ...WarKitElement.properties,
    ...props(`src srcObject:O file:O sources:O playing:B! currentTime:N duration:N buffering:B showBuffer:B
      scrubMode showHoverTime:B skipBackwardSeconds:N skipForwardSeconds:N showSkipButtons:B playbackRate:N
      playbackRates:O preservesPitch:B volume:N muted:B! volumeCurve showVolumeSlider:B showVolume:B showSpeed:B
      showTime:B showArtwork:B showDownloadButton:B timeDisplayMode loop loopStart:N loopEnd:N autoplay:B
      autoplayPolicy preload lazyLoad:B exclusivePlayback:B playbackGroup storageKey persistPosition:B
      persistSettings:B visualizer:! peaks:O barWidth:N barGap:N barRadius:N barAlign autoGeneratePeaks:B
      peakSamples:N fftSize:N smoothingTimeConstant:N strokeWidth:N liveMode:B stereoChannels:B showLevelMeter:B
      clipThresholdDb:N annotations:O zoomLevel:N autoScrollZoom:B respectReducedMotion:B chapters:O
      showChapterTicks:B showChapterList:B transcriptSrc cues:O showTranscript:B autoScrollTranscript:B
      searchableTranscript:B showCaptions:B wordHighlight:B tracks:O activeTrackLang showSpeakers:B speakerFilter
      syncUrlParam bookmarks:O showTranscriptExport:B audioDescriptionSrc audioDescriptionActive:B
      enableMediaSession:B trackTitle artist album artwork artworkAlt artworkShape spinArtwork:B badge
      marqueeTitle:B playlist:O activeTrackIndex:N shuffle:B reorderableQueue:B gapless:B crossfadeDuration:N
      isLive:B liveEdgeTolerance:N activeCodec downloadFilename showSleepTimer:B sleepTimerMinutes:N eqPreset
      eqBands:O showEq:B onRefreshSource:O autoRetryCount:N clipMode:B clipStart:N clipEnd:N minClipDuration:N
      maxClipDuration:N searchablePlaylist:B showTrackFavorites:B variant:! expanded:B! dismissible:B
      voiceNote:B! unplayed:B! ambientBackdrop:B! showShortcutsHelp:B enableHotkeys:B keyboardSeekStep:N
      milestones:O onAudioGraphReady:O crossOrigin authHeaders:O fetchAudio:O sinkId showOutputDeviceSelector:B
      extractMetadata:B allowFileDrop:B cuePoints:O skipSilence:B silenceThresholdDb:N fadeDuration:N
      cachePeaks:B surface:! playButtonStyle:! thumbShape:! showThumbOnHover:B! printMode:!
      mirrorTimeline:B! isolateBidi:B publishedAt accentInsensitiveSearch:B announceChanges:B
      pauseVisualizerOffscreen:B warnOnUnloadWhileLive:B crossTabSync:B syncChannel devInspector:B
      audioContextFactory:O audioDecoder:O streamLoader:O`),
    ariaLabelledby: { attribute: 'aria-labelledby' },
  };

  declare src: string;

  declare srcObject: MediaStream | null;

  declare file: File | Blob | null;

  declare sources: WarAudioPlayerSource[];

  declare playing: boolean;

  declare currentTime: number;

  declare duration: number;

  declare buffering: boolean;

  declare showBuffer: boolean;

  declare scrubMode: 'release' | 'live';

  declare showHoverTime: boolean;

  declare skipBackwardSeconds: number;

  declare skipForwardSeconds: number;

  declare showSkipButtons: boolean;

  declare playbackRate: number;

  declare playbackRates: number[];

  declare preservesPitch: boolean;

  declare volume: number;

  declare muted: boolean;

  declare volumeCurve: 'logarithmic' | 'linear';

  declare showVolumeSlider: boolean;

  declare showVolume: boolean;

  declare showSpeed: boolean;

  declare showTime: boolean;

  declare showArtwork: boolean;

  declare showDownloadButton: boolean;

  declare timeDisplayMode:
    'elapsed-total' | 'elapsed-remaining' | 'remaining-only';

  declare loop: 'none' | 'one' | 'all';

  declare loopStart: number;

  declare loopEnd: number;

  declare autoplay: boolean;

  declare autoplayPolicy: 'strict' | 'muted-fallback';

  declare preload: 'none' | 'metadata' | 'auto';

  declare lazyLoad: boolean;

  declare exclusivePlayback: boolean;

  declare playbackGroup: string;

  declare storageKey: string;

  declare persistPosition: boolean;

  declare persistSettings: boolean;

  declare visualizer:
    'bar' | 'waveform' | 'mirror-waveform' | 'spectrum' | 'oscilloscope';

  declare peaks: number[] | { left: number[]; right: number[] };

  declare barWidth: number;

  declare barGap: number;

  declare barRadius: number;

  declare barAlign: 'center' | 'bottom' | 'top';

  declare autoGeneratePeaks: boolean;

  declare peakSamples: number;

  declare fftSize: number;

  declare smoothingTimeConstant: number;

  declare strokeWidth: number;

  declare liveMode: boolean;

  declare stereoChannels: boolean;

  declare showLevelMeter: boolean;

  declare clipThresholdDb: number;

  declare annotations: WarAudioPlayerAnnotation[];

  declare zoomLevel: number;

  declare autoScrollZoom: boolean;

  declare respectReducedMotion: boolean;

  declare chapters: WarAudioPlayerChapter[];

  declare showChapterTicks: boolean;

  declare showChapterList: boolean;

  declare transcriptSrc: string;

  declare cues: WarAudioPlayerCue[];

  declare showTranscript: boolean;

  declare autoScrollTranscript: boolean;

  declare searchableTranscript: boolean;

  declare showCaptions: boolean;

  declare wordHighlight: boolean;

  declare tracks: WarAudioPlayerTextTrack[];

  declare activeTrackLang: string;

  declare showSpeakers: boolean;

  declare speakerFilter: string;

  declare syncUrlParam: string;

  declare bookmarks: WarAudioPlayerBookmark[];

  declare showTranscriptExport: boolean;

  declare audioDescriptionSrc: string;

  declare audioDescriptionActive: boolean;

  declare enableMediaSession: boolean;

  declare trackTitle: string;

  declare artist: string;

  declare album: string;

  declare artwork: string;

  declare artworkAlt: string;

  declare artworkShape: 'square' | 'rounded' | 'circle';

  declare spinArtwork: boolean;

  declare badge: string;

  declare marqueeTitle: boolean;

  declare playlist: WarAudioPlayerTrack[];

  declare activeTrackIndex: number;

  declare shuffle: boolean;

  declare reorderableQueue: boolean;

  declare gapless: boolean;

  declare crossfadeDuration: number;

  declare isLive: boolean;

  declare liveEdgeTolerance: number;

  declare activeCodec: string;

  declare downloadFilename: string;

  declare showSleepTimer: boolean;

  declare sleepTimerMinutes: number;

  declare eqPreset: string;

  declare eqBands: number[];

  declare showEq: boolean;

  declare onRefreshSource: ((src: string) => string | Promise<string>) | null;

  declare autoRetryCount: number;

  declare clipMode: boolean;

  declare clipStart: number;

  declare clipEnd: number;

  declare minClipDuration: number;

  declare maxClipDuration: number;

  declare searchablePlaylist: boolean;

  declare showTrackFavorites: boolean;

  declare variant: 'standard' | 'compact' | 'card' | 'minimal' | 'floating';

  declare expanded: boolean;

  declare dismissible: boolean;

  declare voiceNote: boolean;

  declare unplayed: boolean;

  declare ambientBackdrop: boolean;

  declare showShortcutsHelp: boolean;

  declare enableHotkeys: boolean;

  declare keyboardSeekStep: number;

  declare milestones: number[];

  declare onAudioGraphReady: ((graph: WarAudioPlayerGraph) => void) | null;

  declare crossOrigin: string;

  declare authHeaders: Record<string, string> | null;

  declare fetchAudio:
    ((src: string, headers: Record<string, string>) => Promise<Blob>) | null;

  declare sinkId: string;

  declare showOutputDeviceSelector: boolean;

  declare extractMetadata: boolean;

  declare allowFileDrop: boolean;

  declare cuePoints: number[];

  declare skipSilence: boolean;

  declare silenceThresholdDb: number;

  declare fadeDuration: number;

  declare cachePeaks: boolean;

  declare surface: 'elevated' | 'outlined' | 'glass' | 'flat' | 'transparent';

  declare playButtonStyle: 'solid-circle' | 'solid-rounded' | 'soft' | 'ghost';

  declare thumbShape: 'circle' | 'pill' | 'bar' | 'none';

  declare showThumbOnHover: boolean;

  declare printMode: 'summary-card' | 'hide' | 'as-is';

  declare mirrorTimeline: boolean;

  declare isolateBidi: boolean;

  declare publishedAt: string;

  declare accentInsensitiveSearch: boolean;

  declare announceChanges: boolean;

  declare pauseVisualizerOffscreen: boolean;

  declare warnOnUnloadWhileLive: boolean;

  declare crossTabSync: boolean;

  declare syncChannel: string;

  declare devInspector: boolean;

  declare audioContextFactory: (() => AudioContext) | null;

  declare audioDecoder: ((data: ArrayBuffer) => Promise<Float32Array>) | null;

  declare streamLoader:
    ((src: string, media: HTMLAudioElement) => (() => void) | void) | null;

  declare ariaLabelledby: string;

  /** The real audio element. */
  readonly media: HTMLAudioElement;

  /** Transcript search matches. */
  searchHits: number[] = [];

  searchQuery = '';

  retries = 0;

  timeSaved = 0;

  visible = true;

  hovering = -1;

  sleepRemaining = 0;

  silent = false;

  queueFilter = '';

  menu = '';

  levelPeakDb = -Infinity;

  levelRmsDb = -Infinity;

  bars: number[] = [];

  trackHistory: number[] = [];

  metadata: Record<string, string> = {};

  stats2 = { rendersWhileIdle: 0, frames: 0 };

  private order: number[] = [];

  private fired = new Set<number>();

  private firedMs = new Set<number>();

  private listened = new Set<number>();

  private lastTime = 0;

  private objectUrl = '';

  private graph: WarAudioPlayerGraph | undefined;

  private channel: BroadcastChannel | undefined;

  private disposeStream: (() => void) | undefined;

  private loaded = '';

  private chapterIndex = -1;

  private cueIndex = -1;

  private listenAt = 0;

  private wasPlayingBeforeScrub = false;

  private scrubbing = false;

  private frame = 0;

  private sourceIndex = 0;

  private lastLoadedTrack = -1;

  private crossfading = false;

  private savedAt = 0;

  private io: IntersectionObserver | undefined;

  private adResume = 0;

  private statusText = '';

  private autoplayBlockedState = false;

  private wanted = false;

  private loadedLang = '';

  constructor() {
    super();
    const d: Record<string, unknown> = {
      src: '',
      srcObject: null,
      file: null,
      sources: [],
      playing: false,
      currentTime: 0,
      duration: 0,
      buffering: false,
      showBuffer: true,
      scrubMode: 'release',
      showHoverTime: true,
      skipBackwardSeconds: 15,
      skipForwardSeconds: 30,
      showSkipButtons: false,
      playbackRate: 1,
      playbackRates: [0.5, 0.75, 1, 1.25, 1.5, 2, 3],
      preservesPitch: true,
      volume: 1,
      muted: false,
      volumeCurve: 'logarithmic',
      showVolumeSlider: true,
      showVolume: true,
      showSpeed: false,
      showTime: true,
      showArtwork: true,
      showDownloadButton: false,
      timeDisplayMode: 'elapsed-total',
      loop: 'none',
      loopStart: -1,
      loopEnd: -1,
      autoplay: false,
      autoplayPolicy: 'muted-fallback',
      preload: 'metadata',
      lazyLoad: false,
      exclusivePlayback: true,
      playbackGroup: 'default',
      storageKey: '',
      persistPosition: true,
      persistSettings: true,
      visualizer: 'bar',
      peaks: [],
      barWidth: 3,
      barGap: 2,
      barRadius: 2,
      barAlign: 'center',
      autoGeneratePeaks: true,
      peakSamples: 120,
      fftSize: 256,
      smoothingTimeConstant: 0.8,
      strokeWidth: 2,
      liveMode: false,
      stereoChannels: false,
      showLevelMeter: false,
      clipThresholdDb: -0.5,
      annotations: [],
      zoomLevel: 1,
      autoScrollZoom: true,
      respectReducedMotion: true,
      chapters: [],
      showChapterTicks: true,
      showChapterList: false,
      transcriptSrc: '',
      cues: [],
      showTranscript: false,
      autoScrollTranscript: true,
      searchableTranscript: true,
      showCaptions: false,
      wordHighlight: true,
      tracks: [],
      activeTrackLang: '',
      showSpeakers: true,
      speakerFilter: '',
      syncUrlParam: '',
      bookmarks: [],
      showTranscriptExport: false,
      audioDescriptionSrc: '',
      audioDescriptionActive: false,
      enableMediaSession: true,
      trackTitle: '',
      artist: '',
      album: '',
      artwork: '',
      artworkAlt: '',
      artworkShape: 'rounded',
      spinArtwork: false,
      badge: '',
      marqueeTitle: false,
      playlist: [],
      activeTrackIndex: 0,
      shuffle: false,
      reorderableQueue: false,
      gapless: true,
      crossfadeDuration: 0,
      isLive: false,
      liveEdgeTolerance: 3,
      activeCodec: '',
      downloadFilename: '',
      showSleepTimer: false,
      sleepTimerMinutes: 0,
      eqPreset: 'flat',
      eqBands: [],
      showEq: false,
      onRefreshSource: null,
      autoRetryCount: 1,
      clipMode: false,
      clipStart: 0,
      clipEnd: 0,
      minClipDuration: 1,
      maxClipDuration: 0,
      searchablePlaylist: false,
      showTrackFavorites: false,
      variant: 'standard',
      expanded: true,
      dismissible: false,
      voiceNote: false,
      unplayed: false,
      ambientBackdrop: false,
      showShortcutsHelp: false,
      enableHotkeys: true,
      keyboardSeekStep: 5,
      milestones: [25, 50, 75, 100],
      onAudioGraphReady: null,
      crossOrigin: '',
      authHeaders: null,
      fetchAudio: null,
      sinkId: '',
      showOutputDeviceSelector: false,
      extractMetadata: false,
      allowFileDrop: false,
      cuePoints: [],
      skipSilence: false,
      silenceThresholdDb: -45,
      fadeDuration: 0,
      cachePeaks: true,
      surface: 'elevated',
      playButtonStyle: 'solid-circle',
      thumbShape: 'circle',
      showThumbOnHover: false,
      printMode: 'summary-card',
      dir: 'auto',
      mirrorTimeline: false,
      isolateBidi: true,
      publishedAt: '',
      accentInsensitiveSearch: true,
      announceChanges: true,
      pauseVisualizerOffscreen: true,
      warnOnUnloadWhileLive: false,
      crossTabSync: false,
      syncChannel: 'war-audio-sync',
      devInspector: false,
      audioContextFactory: null,
      audioDecoder: null,
      streamLoader: null,
      ariaLabelledby: '',
    };
    Object.assign(this, d, audioPlayerConfig);
    this.media = document.createElement('audio');
    this.media.preload = 'metadata';
    for (const type of [
      'play',
      'playing',
      'pause',
      'ended',
      'timeupdate',
      'durationchange',
      'loadedmetadata',
      'waiting',
      'canplay',
      'progress',
      'volumechange',
      'ratechange',
      'error',
      'seeking',
      'seeked',
    ])
      this.media.addEventListener(type, (event) => this.onMedia(type, event));
  }

  override asText(): string[] { return asText(getAudioPlayerHost(this)); }

  /** A label in the active language. */
  lbl(key: string): string { return lbl(getAudioPlayerHost(this), key); }

  get resolvedDir(): 'ltr' | 'rtl' { return resolvedDir(getAudioPlayerHost(this)); }

  private tf(seconds: number): string { return tf(getAudioPlayerHost(this), seconds); }

  private nf(value: number): string { return nf(getAudioPlayerHost(this), value); }

  get reduced(): boolean { return reduced(getAudioPlayerHost(this)); }

  private say(message: string): void { say(getAudioPlayerHost(this), message); }

  get paused(): boolean { return paused(getAudioPlayerHost(this)); }

  get ended(): boolean { return ended(getAudioPlayerHost(this)); }

  get state(): 'idle' | 'loading' | 'playing' | 'paused' | 'ended' | 'error' { return state(getAudioPlayerHost(this)); }

  get buffered(): [number, number][] { return buffered(getAudioPlayerHost(this)); }

  get currentChapter(): number { return currentChapter(getAudioPlayerHost(this)); }

  get activeCue(): number { return activeCue(getAudioPlayerHost(this)); }

  get effectiveVolume(): number { return effectiveVolume(getAudioPlayerHost(this)); }

  get queue(): WarAudioPlayerTrack[] { return queue(getAudioPlayerHost(this)); }

  get displayTitle(): string { return displayTitle(getAudioPlayerHost(this)); }

  get activeTrack(): WarAudioPlayerTrack | undefined { return activeTrack(getAudioPlayerHost(this)); }

  get autoplayBlocked(): boolean { return autoplayBlocked(getAudioPlayerHost(this)); }

  static override get observedAttributes(): string[] {
    return [...super.observedAttributes, 'dir'];
  }

  override attributeChangedCallback(
    name: string,
    old: string | null,
    value: string | null,
  ): void {
    super.attributeChangedCallback(name, old, value);
    if (name === 'dir') this.requestUpdate();
  }

  private lastLayout = '';

  /** Delay before automatic retry number n, in milliseconds. */
  static retryDelay(n: number): number {
    return 500 * 2 ** n;
  }

  /** Marks the player as shown or hidden; hidden players stop drawing. */
  setVisible(visible: boolean): void { setVisible(getAudioPlayerHost(this), visible); }

  override connectedCallback(): void {
    super.connectedCallback();
    const light = this.querySelector(':scope > audio');
    if (light && !this.src) {
      this.src =
        light.getAttribute('src') ??
        light.querySelector('source')?.getAttribute('src') ??
        '';
      if (light.hasAttribute('controls')) light.removeAttribute('controls');
      light.setAttribute('hidden', '');
      this.trackTitle ||= light.getAttribute('title') ?? '';
    }
    const IO = this.ownerDocument.defaultView?.IntersectionObserver;
    if (IO) {
      this.io = new IO((entries) => {
        const visible = entries.some((e) => e.isIntersecting);
        if (visible && this.lazyLoad && this.preload !== 'none') {
          this.wanted = true;
          void this.loadSource();
        }
        this.setVisible(visible);
      });
      this.io.observe(this);
      this.disposables.add(() => this.io?.disconnect());
    }
    const doc = this.ownerDocument;
    const vis = () => this.setVisible(!doc.hidden);
    doc.addEventListener('visibilitychange', vis);
    this.disposables.add(() =>
      doc.removeEventListener('visibilitychange', vis),
    );
    const unload = (event: Event) => {
      if (this.warnOnUnloadWhileLive && this.srcObject && this.playing)
        event.preventDefault();
    };
    this.ownerDocument.defaultView?.addEventListener('beforeunload', unload);
    this.disposables.add(() =>
      this.ownerDocument.defaultView?.removeEventListener(
        'beforeunload',
        unload,
      ),
    );
    this.restore();
  }

  override disconnectedCallback(): void {
    this.destroy();
    super.disconnectedCallback();
  }

  /** Stops everything and releases media, timers, graph and listeners. */
  destroy(): void {
    this.stopFrames();
    this.media.pause();
    this.disposeStream?.();
    this.disposeStream = undefined;
    this.channel?.close();
    this.channel = undefined;
    for (const set of localBus.values()) set.delete(this.onSync);
    if (this.objectUrl) {
      URL.revokeObjectURL?.(this.objectUrl);
      this.objectUrl = '';
    }
    groups.get(this.playbackGroup)?.delete(this);
    this.releaseGraph();
    this.cancelLater('sleep');
    this.cancelLater('retry');
    this.cancelLater('fade');
    this.loaded = '';
  }

  protected override willUpdate(changed: PropertyValues): void {
    super.willUpdate?.(changed);
    if (changed.has('volume') || changed.has('volumeCurve')) {
      this.volume = audioPlayerClamp(Number(this.volume) || 0, 0, 1);
      this.media.volume = audioPlayerGain(this.volume, this.volumeCurve);
    }
    if (changed.has('muted')) this.media.muted = this.muted;
    if (changed.has('playbackRate') || changed.has('preservesPitch')) {
      this.media.playbackRate = this.playbackRate;
      this.media.preservesPitch = this.preservesPitch;
    }
    if (changed.has('crossOrigin'))
      this.media.crossOrigin = this.crossOrigin || null;
    if (changed.has('preload')) this.media.preload = this.preload;
    if (changed.has('sinkId') && this.sinkId) void this.setSinkId(this.sinkId);
    if (changed.has('zoomLevel'))
      this.zoomLevel = audioPlayerClamp(Number(this.zoomLevel) || 1, 1, 8);
    if (
      changed.has('currentTime') &&
      !this.scrubbing &&
      Math.abs((this.media.currentTime || 0) - this.currentTime) > 0.25
    )
      this.media.currentTime = this.currentTime;
    if (changed.has('eqPreset') || changed.has('eqBands')) this.applyEq();
    if (
      changed.has('cues') ||
      changed.has('transcriptSrc') ||
      changed.has('tracks')
    )
      this.cueIndex = -1;
  }

  protected override firstUpdated(changed: PropertyValues): void {
    super.firstUpdated?.(changed);
    this.media.volume = audioPlayerGain(this.volume, this.volumeCurve);
    this.media.muted = this.muted;
    this.media.playbackRate = this.playbackRate;
    this.media.preservesPitch = this.preservesPitch;
    this.syncUrl();
    if (this.autoplay) void this.play();
  }

  protected override updated(changed: PropertyValues): void {
    super.updated?.(changed);
    const root = this.shadowRoot?.querySelector<HTMLElement>('.root');
    if (root) {
      const total = this.duration > 0 ? this.duration : 0;
      root.style.setProperty(
        '--_progress',
        `${total ? (this.currentTime / total) * 100 : 0}%`,
      );
      const b = this.buffered.at(-1);
      root.style.setProperty(
        '--_buffered',
        `${total && b ? (b[1] / total) * 100 : 0}%`,
      );
      root.style.setProperty('--_volume', `${this.effectiveVolume * 100}%`);
    }
    if (
      changed.has('src') ||
      changed.has('file') ||
      changed.has('srcObject') ||
      changed.has('sources') ||
      changed.has('audioDescriptionActive')
    )
      void this.loadSource();
    if (changed.has('transcriptSrc') && this.transcriptSrc)
      void this.fetchCues(this.transcriptSrc);
    if (changed.has('activeTrackLang') && this.activeTrackLang)
      void this.setCaptionTrack(this.activeTrackLang);
    if (changed.has('playlist') || changed.has('activeTrackIndex'))
      this.syncTrack();
    if (changed.has('chapters') || changed.has('currentTime'))
      this.syncChapter();
    if (changed.has('sleepTimerMinutes') && this.sleepTimerMinutes)
      this.setSleepTimer(this.sleepTimerMinutes);
    if (changed.has('playbackGroup')) this.joinGroup();
    if (changed.has('crossTabSync') || changed.has('syncChannel'))
      this.openChannel();
    if (changed.has('peaks') || changed.has('src')) this.maybePeaks();
    if (
      changed.has('trackTitle') ||
      changed.has('artist') ||
      changed.has('artwork') ||
      changed.has('enableMediaSession')
    )
      this.mediaSession();
    if (changed.has('showSpeed') || changed.has('visualizer'))
      this.stopFrames();
    if (changed.has('menu'))
      this.shadowRoot?.querySelector<HTMLElement>('.menu button')?.focus();
    this.toggleAttribute('data-reduced', this.reduced);
    this.setAttribute('data-war-state', this.state);
    this.setAttribute('data-war-muted', String(this.muted));
    this.setAttribute('data-war-variant', this.variant);
    this.setAttribute('data-resolved-dir', this.resolvedDir);
    const layout = `${this.locale}|${this.resolvedDir}`;
    if (this.lastLayout && layout !== this.lastLayout)
      this.send('locale-change', {
        locale: this.locale,
        dir: this.resolvedDir,
      });
    this.lastLayout = layout;
  }

  private async resolveSrc(): Promise<string> { return resolveSrc(getAudioPlayerHost(this)); }

  /** Loads the current source into the audio element. */
  async loadSource(): Promise<void> { return loadSource(getAudioPlayerHost(this)); }

  private ensureLoaded(): Promise<void> { return ensureLoaded(getAudioPlayerHost(this)); }

  private onMedia(type: string, event: Event): void {
    void event;
    const m = this.media;
    switch (type) {
      case 'play':
      case 'playing':
        this.playing = true;
        this.buffering = false;
        if (type === 'play') {
          this.pauseOthers();
          if (this.unplayed) {
            this.unplayed = false;
            this.send('first-play', {});
          }
          this.send('play', { currentTime: m.currentTime });
          this.say(this.lbl('play'));
          this.startFrames();
          this.lastPlayAt = Date.now() * 1000 + (syncSeq++ % 1000);
          this.postSync({ type: 'play', id: this.syncId, at: this.lastPlayAt });
        }
        this.mediaSession();
        break;
      case 'pause':
        if (!m.ended) {
          this.playing = false;
          this.send('pause', { currentTime: m.currentTime });
          this.say(this.lbl('pause'));
        }
        this.stopFrames();
        this.flushListen();
        this.save();
        this.mediaSession();
        break;
      case 'ended':
        this.onEnded();
        break;
      case 'timeupdate':
        this.onTime();
        break;
      case 'durationchange':
      case 'loadedmetadata':
        this.duration = Number.isFinite(m.duration) ? m.duration : 0;
        if (
          this.isLive === false &&
          !Number.isFinite(m.duration) &&
          m.duration === Infinity
        )
          this.isLive = true;
        if (type === 'loadedmetadata') this.restore(true);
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

  private onTime(): void { onTime(getAudioPlayerHost(this)); }

  private onEnded(): void { onEnded(getAudioPlayerHost(this)); }

  private onError(): void { onError(getAudioPlayerHost(this)); }

  private async reload(): Promise<void> { return reload(getAudioPlayerHost(this)); }

  /** Clears the error and tries the source again. */
  override retry(): void {
    this.retries = 0;
    super.retry();
    void this.reload();
  }

  private pauseOthers(): void {
    if (!this.exclusivePlayback) return;
    for (const other of groups.get(this.playbackGroup) ?? [])
      if (other !== this && other.playing) other.pause();
  }

  private joinGroup(): void {
    for (const set of groups.values()) set.delete(this);
    const set = groups.get(this.playbackGroup) ?? new Set();
    set.add(this);
    groups.set(this.playbackGroup, set);
  }

  async play(): Promise<void> { return play(getAudioPlayerHost(this)); }

  pause(): void { pause(getAudioPlayerHost(this)); }

  toggle(): void { toggle(getAudioPlayerHost(this)); }

  stop(): void { stop(getAudioPlayerHost(this)); }

  seek(time: number): void { seek(getAudioPlayerHost(this), time); }

  skipBackward(seconds = this.skipBackwardSeconds): void { skipBackward(getAudioPlayerHost(this), seconds); }

  skipForward(seconds = this.skipForwardSeconds): void { skipForward(getAudioPlayerHost(this), seconds); }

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

  private syncId = Math.random().toString(36).slice(2);

  private key(): string { return key(getAudioPlayerHost(this)); }

  private save(): void { save(getAudioPlayerHost(this)); }

  private restore(timeToo = false): void { restore(getAudioPlayerHost(this), timeToo); }

  clearSavedState(): void { clearSavedState(getAudioPlayerHost(this)); }

  getUniqueListenedSeconds(): number { return getUniqueListenedSeconds(getAudioPlayerHost(this)); }

  private flushListen(): void { flushListen(getAudioPlayerHost(this)); }

  private postSync(message: { type: string; id: string; at: number }): void { postSync(getAudioPlayerHost(this), message); }

  private lastPlayAt = 0;

  private onSync = (d: { type?: string; id?: string; at?: number }): void => onSync(getAudioPlayerHost(this), d);

  private openChannel(): void { openChannel(getAudioPlayerHost(this)); }

  private makeContext(): AudioContext | undefined { return makeContext(getAudioPlayerHost(this)); }

  /** Creates (once) the analysis and equalizer graph. */
  getAudioGraph(): WarAudioPlayerGraph | undefined {
    if (this.graph) return this.graph;
    if (!shared) {
      const ctx = this.makeContext();
      if (!ctx) return undefined;
      shared = { ctx, users: 0 };
    }
    shared.users++;
    const ctx = shared.ctx;
    const source = ctx.createMediaElementSource(this.media);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = this.fftSize;
    analyser.smoothingTimeConstant = this.smoothingTimeConstant;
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
    this.graph = { context: ctx, source, analyser, filters };
    this.applyEq();
    this.onAudioGraphReady?.(this.graph);
    return this.graph;
  }

  getAudioContext(): AudioContext | undefined { return getAudioContext(getAudioPlayerHost(this)); }

  disconnectCustomGraph(): void { disconnectCustomGraph(getAudioPlayerHost(this)); }

  private releaseGraph(): void {
    if (!this.graph) return;
    this.graph = undefined;
    if (shared && --shared.users <= 0) {
      void shared.ctx.close?.();
      shared = undefined;
    }
  }

  static sharedContextUsers(): number {
    return shared?.users ?? 0;
  }

  private applyEq(): void { applyEq(getAudioPlayerHost(this)); }

  private startFrames(): void { startFrames(getAudioPlayerHost(this)); }

  private stopFrames(): void { stopFrames(getAudioPlayerHost(this)); }

  get frameRunning(): boolean { return frameRunning(getAudioPlayerHost(this)); }

  private analyse(): void { analyse(getAudioPlayerHost(this)); }

  /** Updates the level meter from raw samples. */
  setLevelSamples(samples: ArrayLike<number>): void { setLevelSamples(getAudioPlayerHost(this), samples); }

  get clipping(): boolean { return clipping(getAudioPlayerHost(this)); }

  /** Skips silence by speeding up while the level is below the threshold. */
  reportLevel(db: number, dt: number): void { reportLevel(getAudioPlayerHost(this), db, dt); }

  get peakList(): number[] { return peakList(getAudioPlayerHost(this)); }

  getPeaks(): number[] { return getPeaks(getAudioPlayerHost(this)); }

  static clearPeakCache(): void {
    peakCache.clear();
    for (const k of Object.keys(localStorage))
      if (k.startsWith('war-audio-peaks:')) localStorage.removeItem(k);
  }

  private maybePeaks(): void { maybePeaks(getAudioPlayerHost(this)); }

  private cachedFromStorage(): number[] | undefined { return cachedFromStorage(getAudioPlayerHost(this)); }

  async generatePeaks(): Promise<number[]> { return generatePeaks(getAudioPlayerHost(this)); }

  private async readMetadata(url: string): Promise<void> { return readMetadata(getAudioPlayerHost(this), url); }

  private syncChapter(): void { syncChapter(getAudioPlayerHost(this)); }

  goToChapter(index: number): void { goToChapter(getAudioPlayerHost(this), index); }

  nextChapter(): void { nextChapter(getAudioPlayerHost(this)); }

  prevChapter(): void { prevChapter(getAudioPlayerHost(this)); }

  private async fetchCues(src: string): Promise<void> { return fetchCues(getAudioPlayerHost(this), src); }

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

  addBookmark(time = this.currentTime, label = ''): void { addBookmark(getAudioPlayerHost(this), time, label); }

  getShareUrl(time = this.currentTime): string { return getShareUrl(getAudioPlayerHost(this), time); }

  private syncUrl(): void { syncUrl(getAudioPlayerHost(this)); }

  private mediaSession(): void { mediaSession(getAudioPlayerHost(this)); }

  private syncTrack(): void { syncTrack(getAudioPlayerHost(this)); }

  hasNext(): boolean { return hasNext(getAudioPlayerHost(this)); }

  private nextIndex(): number { return nextIndex(getAudioPlayerHost(this)); }

  selectTrack(index: number): void { selectTrack(getAudioPlayerHost(this), index); }

  private advance(play: boolean): void { advance(getAudioPlayerHost(this), play); }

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

  private fractionAt(event: PointerEvent): number { return fractionAt(getAudioPlayerHost(this), event); }

  private onScrubDown = (event: PointerEvent): void => onScrubDown(getAudioPlayerHost(this), event);

  private onScrubMove = (event: PointerEvent): void => onScrubMove(getAudioPlayerHost(this), event);

  private onScrubUp = (event: PointerEvent): void => onScrubUp(getAudioPlayerHost(this), event);

  private preview(f: number): void { preview(getAudioPlayerHost(this), f); }

  /** The text a screen reader speaks for the timeline. */
  get valueText(): string { return valueText(getAudioPlayerHost(this)); }

  private onScrubKey = (event: KeyboardEvent): void => onScrubKey(getAudioPlayerHost(this), event);

  private onKey = (event: KeyboardEvent): void => onKey(getAudioPlayerHost(this), event);

  private onDrop = (event: DragEvent): void => onDrop(getAudioPlayerHost(this), event);

  private btn(part: string, label: string, onClick: () => void, body: TemplateResult | string, pressed?: boolean, extra = '',): TemplateResult { return btn(getAudioPlayerHost(this), part, label, onClick, body, pressed, extra); }

  private bdi(text: string): TemplateResult | string { return bdi(getAudioPlayerHost(this), text); }

  private renderTimeline(): TemplateResult { return renderTimeline(getAudioPlayerHost(this)); }

  private renderTime(): TemplateResult | typeof nothing { return renderTime(getAudioPlayerHost(this)); }

  private renderControls(): TemplateResult { return renderControls(getAudioPlayerHost(this)); }

  private renderMeta(): TemplateResult | typeof nothing { return renderMeta(getAudioPlayerHost(this)); }

  private renderPanels(): TemplateResult { return renderPanels(getAudioPlayerHost(this)); }

  protected override render(): TemplateResult { return render(getAudioPlayerHost(this)); }
}

defineWarElement('audio-player', WarAudioPlayer);

declare global {
  interface HTMLElementTagNameMap {
    'war-audio-player': WarAudioPlayer;
  }
}
