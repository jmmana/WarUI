import { html, nothing, type PropertyValues, type TemplateResult } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarKitElement } from '../../base/war-kit-element.js';
import { audioPlayerStyles } from './audio-player-styles.js';
import {
  audioPlayerClamp,
  audioPlayerConfig,
  audioPlayerDueCues,
  audioPlayerEqPresets,
  audioPlayerExport,
  audioPlayerFindCue,
  audioPlayerFormatTime,
  audioPlayerGain,
  audioPlayerIsRtl,
  audioPlayerLabels,
  audioPlayerLevel,
  audioPlayerMove,
  audioPlayerParseCues,
  audioPlayerParseId3,
  audioPlayerPeaks,
  audioPlayerSafeFilename,
  audioPlayerSearch,
  audioPlayerShareUrl,
  audioPlayerShuffleOrder,
  audioPlayerSpokenTime,
  type WarAudioPlayerChapter,
  type WarAudioPlayerCue,
  type WarAudioPlayerTrack,
} from './audio-player-model.js';

const groups = new Map<string, Set<WarAudioPlayer>>();
const peakCache = new Map<string, number[]>();
const localBus = new Map<
  string,
  Set<(m: { type?: string; id?: string; at?: number }) => void>
>();
let syncSeq = 0;
let shared: { ctx: AudioContext; users: number } | undefined;
const emptyArr: readonly never[] = [];

type Spec = Record<
  string,
  { type?: unknown; attribute?: string | false; reflect?: boolean }
>;
const kebab = (n: string) => n.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
function props(spec: string): Spec {
  const out: Spec = {};
  for (const item of spec.split(/\s+/).filter(Boolean)) {
    const [name = '', kind = 'S'] = item.split(':');
    const reflect = kind.endsWith('!');
    const k = kind.replace('!', '');
    out[name] =
      k === 'O'
        ? { attribute: false }
        : {
            type: k === 'N' ? Number : k === 'B' ? Boolean : String,
            attribute: kebab(name),
            reflect,
          };
  }
  return out;
}

export interface WarAudioPlayerSource {
  src: string;
  type?: string;
}
export interface WarAudioPlayerTextTrack {
  srclang: string;
  label?: string;
  src: string;
}
export interface WarAudioPlayerAnnotation {
  id: string;
  time: number;
  label: string;
  author?: string;
  avatar?: string;
  color?: string;
}
export interface WarAudioPlayerBookmark {
  time: number;
  label?: string;
}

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
  static override features = {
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
  };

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
      peaks: emptyArr,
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
      annotations: emptyArr,
      zoomLevel: 1,
      autoScrollZoom: true,
      respectReducedMotion: true,
      chapters: emptyArr,
      showChapterTicks: true,
      showChapterList: false,
      transcriptSrc: '',
      cues: emptyArr,
      showTranscript: false,
      autoScrollTranscript: true,
      searchableTranscript: true,
      showCaptions: false,
      wordHighlight: true,
      tracks: emptyArr,
      activeTrackLang: '',
      showSpeakers: true,
      speakerFilter: '',
      syncUrlParam: '',
      bookmarks: emptyArr,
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
      playlist: emptyArr,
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
      eqBands: emptyArr,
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

  override asText(): string[] {
    return [
      `${this.trackTitle || this.lbl('player')}${this.artist ? ` - ${this.artist}` : ''}`,
      `${this.tf(this.currentTime)} / ${this.tf(this.duration)}`,
      ...this.chapters.map((c) => c.title),
    ];
  }

  // ---------- text ----------
  /** A label in the active language. */
  lbl(key: string): string {
    const lang =
      (this.locale || this.language || 'en').toLowerCase().split('-')[0] ??
      'en';
    return (
      this.messages?.[key] ??
      audioPlayerLabels[lang]?.[key] ??
      audioPlayerLabels.en?.[key] ??
      key
    );
  }
  get resolvedDir(): 'ltr' | 'rtl' {
    if (this.dir === 'ltr' || this.dir === 'rtl') return this.dir;
    const lang =
      this.locale ||
      this.getAttribute('lang') ||
      this.ownerDocument.documentElement.lang;
    return lang ? (audioPlayerIsRtl(lang) ? 'rtl' : 'ltr') : this.direction;
  }
  private tf(seconds: number): string {
    return audioPlayerFormatTime(
      seconds,
      this.locale || this.language,
      this.numberingSystem,
    );
  }
  private nf(value: number): string {
    return new Intl.NumberFormat(
      this.locale || this.language,
      this.numberingSystem ? { numberingSystem: this.numberingSystem } : {},
    ).format(value);
  }
  get reduced(): boolean {
    if (!this.respectReducedMotion) return false;
    return (
      this.motion === 'reduce' ||
      (this.motion === 'auto' &&
        !!this.ownerDocument.defaultView?.matchMedia?.(
          '(prefers-reduced-motion: reduce)',
        )?.matches)
    );
  }
  private say(message: string): void {
    if (this.announceChanges) this.speak(message);
  }

  // ---------- state getters ----------
  get paused(): boolean {
    return !this.playing;
  }
  get ended(): boolean {
    return this.media.ended === true;
  }
  get state(): 'idle' | 'loading' | 'playing' | 'paused' | 'ended' | 'error' {
    if (this.error) return 'error';
    if (this.buffering && (this.playing || this.autoplay)) return 'loading';
    if (this.ended) return 'ended';
    if (this.playing) return 'playing';
    return this.currentTime > 0 ? 'paused' : 'idle';
  }
  get buffered(): [number, number][] {
    const out: [number, number][] = [];
    const r = this.media.buffered;
    for (let i = 0; r && i < r.length; i++) out.push([r.start(i), r.end(i)]);
    return out;
  }
  get currentChapter(): number {
    return this.chapterIndex;
  }
  get activeCue(): number {
    return this.cueIndex;
  }
  get effectiveVolume(): number {
    return this.muted ? 0 : this.volume;
  }
  get queue(): WarAudioPlayerTrack[] {
    return this.playlist;
  }
  get displayTitle(): string {
    return this.trackTitle || (this.src ? this.lbl('untitled') : '');
  }
  get activeTrack(): WarAudioPlayerTrack | undefined {
    return this.playlist[this.activeTrackIndex];
  }
  get autoplayBlocked(): boolean {
    return this.autoplayBlockedState;
  }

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
  setVisible(visible: boolean): void {
    this.visible = visible;
    if (visible && this.playing) this.startFrames();
    else this.stopFrames();
  }

  // ---------- lifecycle ----------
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

  // ---------- media loading ----------
  private async resolveSrc(): Promise<string> {
    if (this.srcObject) return '';
    if (this.file) {
      if (this.objectUrl) URL.revokeObjectURL?.(this.objectUrl);
      this.objectUrl = URL.createObjectURL?.(this.file) ?? '';
      return this.objectUrl;
    }
    let url =
      this.audioDescriptionActive && this.audioDescriptionSrc
        ? this.audioDescriptionSrc
        : this.src;
    if (!url && this.sources.length) {
      const pick =
        this.sources.find((x) => !x.type || this.media.canPlayType?.(x.type)) ??
        this.sources[0];
      this.sourceIndex = Math.max(
        0,
        this.sources.indexOf(pick as WarAudioPlayerSource),
      );
      this.activeCodec = pick?.type ?? '';
      url = pick?.src ?? '';
    }
    if (url && this.authHeaders) {
      const get =
        this.fetchAudio ??
        (async (u: string, h: Record<string, string>) =>
          (await fetch(u, { headers: h, credentials: 'include' })).blob());
      const blob = await get(url, this.authHeaders);
      if (this.objectUrl) URL.revokeObjectURL?.(this.objectUrl);
      this.objectUrl = URL.createObjectURL?.(blob) ?? url;
      return this.objectUrl;
    }
    return url;
  }
  /** Loads the current source into the audio element. */
  async loadSource(): Promise<void> {
    if (this.srcObject) {
      this.media.srcObject = this.srcObject;
      this.loaded = 'stream';
      return;
    }
    if (this.lazyLoad && !this.wanted) return;
    const url = await this.resolveSrc();
    if (!url || url === this.loaded) return;
    this.loaded = url;
    this.disposeStream?.();
    this.disposeStream = undefined;
    const keep =
      this.audioDescriptionActive || this.adResume ? this.adResume : 0;
    this.media.src = url;
    this.media.load?.();
    this.disposeStream = this.streamLoader?.(url, this.media) ?? undefined;
    if (keep) this.seek(keep);
    this.adResume = 0;
    if (this.extractMetadata) void this.readMetadata(url);
    this.maybePeaks();
    this.mediaSession();
  }
  private ensureLoaded(): Promise<void> {
    if (!this.loaded) return this.loadSource();
    return Promise.resolve();
  }

  // ---------- media events ----------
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
  private onTime(): void {
    const m = this.media;
    const t = m.currentTime || 0;
    const from = this.lastTime;
    this.lastTime = t;
    if (!this.scrubbing) this.currentTime = t;
    if (this.playing) this.listened.add(Math.floor(t));
    this.send('timeupdate', { currentTime: t });
    // A-B loop and clip range
    if (
      this.loopEnd > this.loopStart &&
      this.loopStart >= 0 &&
      t >= this.loopEnd
    )
      this.seek(this.loopStart);
    if (this.clipMode && this.clipEnd > 0 && t >= this.clipEnd) {
      m.pause();
      this.seek(this.clipStart);
    }
    // milestones, cue points
    const total = this.duration;
    if (total > 0) {
      const pct = (t / total) * 100;
      for (const mark of this.milestones)
        if (pct >= mark && !this.firedMs.has(mark)) {
          this.firedMs.add(mark);
          this.send('milestone', { percent: mark, time: t });
        }
    }
    for (const c of audioPlayerDueCues(this.cuePoints, this.fired, from, t)) {
      this.fired.add(c);
      this.send('cue-point', { time: c });
    }
    if (t < from - 1) this.fired.clear();
    // cues, chapters
    const idx = audioPlayerFindCue(this.cues, t);
    if (idx !== this.cueIndex) {
      this.cueIndex = idx;
      this.send('cue-change', { index: idx, cue: this.cues[idx] ?? null });
      if (idx >= 0 && this.autoScrollTranscript && this.showTranscript)
        this.requestUpdate();
    }
    this.syncChapter();
    // crossfade
    if (
      this.crossfadeDuration > 0 &&
      total > 0 &&
      total - t <= this.crossfadeDuration &&
      !this.crossfading &&
      this.hasNext()
    ) {
      this.crossfading = true;
      this.send('crossfade-start', { from: this.activeTrackIndex });
      void this.fadeTo(0, this.crossfadeDuration * 1000).then(() =>
        this.advance(true),
      );
    }
    this.save();
    this.requestUpdate();
  }
  private onEnded(): void {
    this.playing = false;
    this.requestUpdate();
    this.flushListen();
    this.send('ended', {});
    this.say(this.lbl('stop'));
    if (this.loop === 'one') {
      this.seek(0);
      void this.play();
      return;
    }
    if (this.sleepRemaining === -1) {
      this.sleepRemaining = 0;
      this.send('sleep', { done: true });
      return;
    }
    if (this.playlist.length > 1 && (this.hasNext() || this.loop === 'all')) {
      this.advance(true);
      return;
    }
    if (this.loop === 'all') {
      this.seek(0);
      void this.play();
    }
    this.stopFrames();
  }
  private onError(): void {
    const code = this.media.error?.code ?? 0;
    if (this.sources.length > this.sourceIndex + 1) {
      this.sourceIndex++;
      const next = this.sources[this.sourceIndex]!;
      this.activeCodec = next.type ?? '';
      this.send('source-fallback', { src: next.src, type: next.type ?? '' });
      this.loaded = next.src;
      this.media.src = next.src;
      this.media.load?.();
      return;
    }
    if (this.retries < this.autoRetryCount) {
      const wait = WarAudioPlayer.testMode
        ? 1
        : WarAudioPlayer.retryDelay(this.retries);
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
    if (this.onRefreshSource) this.src = await this.onRefreshSource(this.src);
    const at = this.currentTime;
    this.loaded = '';
    await this.loadSource();
    if (at) this.seek(at);
    if (this.playing || this.autoplay) void this.play();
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
      if (other !== this && other.playing) other.pause();
  }
  private joinGroup(): void {
    for (const set of groups.values()) set.delete(this);
    const set = groups.get(this.playbackGroup) ?? new Set();
    set.add(this);
    groups.set(this.playbackGroup, set);
  }
  async play(): Promise<void> {
    this.joinGroup();
    this.wanted = true;
    await this.ensureLoaded();
    try {
      await this.media.play();
      this.autoplayBlockedState = false;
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
        this.autoplayBlockedState = true;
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
    const max = this.duration > 0 ? this.duration : Infinity;
    let t = audioPlayerClamp(Number(time) || 0, 0, max);
    if (this.clipMode && this.clipEnd > 0)
      t = audioPlayerClamp(t, this.clipStart, this.clipEnd);
    this.media.currentTime = t;
    this.currentTime = t;
    this.lastTime = t;
    this.send('seek', { currentTime: t });
    this.requestUpdate();
  }
  skipBackward(seconds = this.skipBackwardSeconds): void {
    this.seek(this.currentTime - seconds);
    this.say(`-${this.nf(seconds)}`);
  }
  skipForward(seconds = this.skipForwardSeconds): void {
    this.seek(this.currentTime + seconds);
    this.say(`+${this.nf(seconds)}`);
  }
  setPlaybackRate(rate: number): void {
    this.playbackRate = audioPlayerClamp(rate, 0.25, 4);
    this.media.playbackRate = this.playbackRate;
    this.say(`${this.nf(this.playbackRate)}x`);
    this.save();
  }
  setVolume(value: number): void {
    this.volume = audioPlayerClamp(value, 0, 1);
    this.media.volume = audioPlayerGain(this.volume, this.volumeCurve);
    if (this.volume > 0 && this.muted) this.muted = false;
    this.save();
  }
  toggleMute(): void {
    this.muted = !this.muted;
    this.media.muted = this.muted;
    this.autoplayBlockedState = false;
    this.say(this.lbl(this.muted ? 'mute' : 'unmute'));
    this.save();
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
      const steps = WarAudioPlayer.testMode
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

  // ---------- persistence, listening, sync ----------
  private syncId = Math.random().toString(36).slice(2);
  private key(): string {
    return `war-audio:${this.storageKey}`;
  }
  private save(): void {
    if (!this.storageKey) return;
    const now = this.clock ? this.clock() : Date.now();
    if (now - this.savedAt < 1000 && this.playing) return;
    this.savedAt = now;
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
    return this.listened.size;
  }
  private flushListen(): void {
    const seconds = this.listened.size;
    if (seconds !== this.listenAt) {
      this.listenAt = seconds;
      this.send('listen-time', { seconds, duration: this.duration });
    }
  }
  private postSync(message: { type: string; id: string; at: number }): void {
    if (!this.crossTabSync) return;
    if (this.channel) this.channel.postMessage(message);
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
    this.channel?.close();
    this.channel = undefined;
    for (const set of localBus.values()) set.delete(this.onSync);
    if (!this.crossTabSync) return;
    if (typeof BroadcastChannel === 'undefined') {
      const set = localBus.get(this.syncChannel) ?? new Set();
      set.add(this.onSync);
      localBus.set(this.syncChannel, set);
      return;
    }
    this.channel = new BroadcastChannel(this.syncChannel);
    this.channel.onmessage = (event: MessageEvent) =>
      this.onSync(event.data as { type?: string; id?: string; at?: number });
  }

  // ---------- Web Audio ----------
  private makeContext(): AudioContext | undefined {
    if (this.audioContextFactory) return this.audioContextFactory();
    const C = (globalThis as { AudioContext?: new () => AudioContext })
      .AudioContext;
    return C ? new C() : undefined;
  }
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
  getAudioContext(): AudioContext | undefined {
    return this.getAudioGraph()?.context;
  }
  disconnectCustomGraph(): void {
    this.graph?.analyser.disconnect();
    this.graph?.analyser.connect(this.graph.context.destination);
  }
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
  private applyEq(): void {
    const gains =
      this.eqPreset === 'custom'
        ? this.eqBands
        : (audioPlayerEqPresets[this.eqPreset] ?? audioPlayerEqPresets.flat!);
    this.graph?.filters.forEach((f, i) => (f.gain.value = gains[i] ?? 0));
    this.send('eq-change', { preset: this.eqPreset, bands: gains });
  }
  private startFrames(): void {
    const view = this.ownerDocument.defaultView;
    const live =
      ['spectrum', 'oscilloscope'].includes(this.visualizer) ||
      this.showLevelMeter ||
      this.skipSilence;
    if (
      !live ||
      this.frame ||
      !view?.requestAnimationFrame ||
      this.reduced ||
      (this.pauseVisualizerOffscreen && !this.visible)
    )
      return;
    const loop = () => {
      this.frame = view.requestAnimationFrame(loop);
      this.stats2.frames++;
      this.analyse();
    };
    this.frame = view.requestAnimationFrame(loop);
  }
  private stopFrames(): void {
    if (this.frame)
      this.ownerDocument.defaultView?.cancelAnimationFrame(this.frame);
    this.frame = 0;
  }
  get frameRunning(): boolean {
    return this.frame !== 0;
  }
  private analyse(): void {
    const g = this.getAudioGraph();
    if (!g) return;
    if (this.visualizer === 'spectrum') {
      const data = new Uint8Array(g.analyser.frequencyBinCount);
      g.analyser.getByteFrequencyData(data);
      this.bars = Array.from(data, (v) => v / 255);
    } else {
      const data = new Float32Array(g.analyser.fftSize);
      g.analyser.getFloatTimeDomainData(data);
      this.bars = Array.from(data, (v) => (v + 1) / 2);
      this.setLevelSamples(data);
    }
    this.requestUpdate();
  }
  /** Updates the level meter from raw samples. */
  setLevelSamples(samples: ArrayLike<number>): void {
    const l = audioPlayerLevel(samples);
    this.levelPeakDb = l.peakDb;
    this.levelRmsDb = l.rmsDb;
    if (this.skipSilence) this.reportLevel(l.rmsDb, 0.016);
    this.requestUpdate();
  }
  get clipping(): boolean {
    return this.levelPeakDb >= this.clipThresholdDb;
  }
  /** Skips silence by speeding up while the level is below the threshold. */
  reportLevel(db: number, dt: number): void {
    const quiet = this.skipSilence && db < this.silenceThresholdDb;
    if (quiet !== this.silent) {
      this.silent = quiet;
      this.media.playbackRate = quiet
        ? Math.min(4, this.playbackRate * 3)
        : this.playbackRate;
    }
    if (quiet) this.timeSaved += dt * 2;
  }

  // ---------- peaks and metadata ----------
  get peakList(): number[] {
    return Array.isArray(this.peaks) ? this.peaks : this.peaks.left;
  }
  getPeaks(): number[] {
    return [...this.peakList];
  }
  static clearPeakCache(): void {
    peakCache.clear();
    for (const k of Object.keys(localStorage))
      if (k.startsWith('war-audio-peaks:')) localStorage.removeItem(k);
  }
  private maybePeaks(): void {
    if (
      this.peakList.length ||
      !this.autoGeneratePeaks ||
      !this.src ||
      this.visualizer === 'spectrum' ||
      this.visualizer === 'oscilloscope' ||
      this.srcObject
    )
      return;
    const cached = peakCache.get(this.src) ?? this.cachedFromStorage();
    if (cached) {
      this.peaks = cached;
      return;
    }
    void this.generatePeaks();
  }
  private cachedFromStorage(): number[] | undefined {
    if (!this.cachePeaks) return undefined;
    try {
      const raw = localStorage.getItem(`war-audio-peaks:${this.src}`);
      return raw ? (JSON.parse(raw) as number[]) : undefined;
    } catch {
      return undefined;
    }
  }
  async generatePeaks(): Promise<number[]> {
    try {
      const data = await (await fetch(this.src)).arrayBuffer();
      const decode =
        this.audioDecoder ??
        (async (d: ArrayBuffer) =>
          (await this.makeContext()!.decodeAudioData(d)).getChannelData(0));
      const peaks = audioPlayerPeaks(await decode(data), this.peakSamples);
      this.peaks = peaks;
      if (this.cachePeaks) {
        peakCache.set(this.src, peaks);
        try {
          localStorage.setItem(
            `war-audio-peaks:${this.src}`,
            JSON.stringify(peaks),
          );
        } catch {
          /* full */
        }
      }
      this.send('peaks-ready', { count: peaks.length });
      return peaks;
    } catch {
      return [];
    }
  }
  private async readMetadata(url: string): Promise<void> {
    try {
      const res = await fetch(url, { headers: { Range: 'bytes=0-65535' } });
      const meta = audioPlayerParseId3(new Uint8Array(await res.arrayBuffer()));
      this.metadata = meta;
      if (meta.title && !this.trackTitle) this.trackTitle = meta.title;
      if (meta.artist && !this.artist) this.artist = meta.artist;
      if (meta.album && !this.album) this.album = meta.album;
      this.send('metadata-loaded', meta);
    } catch {
      /* no tags */
    }
  }

  // ---------- chapters ----------
  private syncChapter(): void {
    const t = this.currentTime;
    let at = -1;
    this.chapters.forEach((c, i) => {
      if (
        t >= c.startTime &&
        (c.endTime === undefined ||
          t < c.endTime ||
          i === this.chapters.length - 1)
      )
        at = i;
    });
    if (at !== this.chapterIndex) {
      this.chapterIndex = at;
      this.send('chapter-change', {
        index: at,
        chapter: this.chapters[at] ?? null,
      });
      if (at >= 0) this.say(this.chapters[at]!.title);
    }
  }
  goToChapter(index: number): void {
    const c = this.chapters[index];
    if (c) {
      this.seek(c.startTime);
      this.syncChapter();
    }
  }
  nextChapter(): void {
    this.goToChapter(Math.min(this.chapters.length - 1, this.chapterIndex + 1));
  }
  prevChapter(): void {
    const c = this.chapters[this.chapterIndex];
    if (c && this.currentTime - c.startTime > 3)
      this.goToChapter(this.chapterIndex);
    else this.goToChapter(Math.max(0, this.chapterIndex - 1));
  }

  // ---------- transcript ----------
  private async fetchCues(src: string): Promise<void> {
    try {
      this.cues = audioPlayerParseCues(await (await fetch(src)).text());
    } catch (e) {
      this.fail(e);
    }
  }
  async setCaptionTrack(lang: string): Promise<void> {
    const t = this.tracks.find((x) => x.srclang === lang);
    if (!t || this.loadedLang === lang) return;
    this.loadedLang = lang;
    this.activeTrackLang = lang;
    await this.fetchCues(t.src);
    this.send('track-change', { srclang: lang });
  }
  get speakers(): string[] {
    return [
      ...new Set(this.cues.map((c) => c.speaker).filter(Boolean) as string[]),
    ];
  }
  setSpeakerFilter(name: string): void {
    this.speakerFilter = name;
    this.send('speaker-filter', { speaker: name });
  }
  get visibleCues(): WarAudioPlayerCue[] {
    return this.speakerFilter
      ? this.cues.filter((c) => c.speaker === this.speakerFilter)
      : this.cues;
  }
  searchTranscript(query: string): number[] {
    this.searchQuery = query;
    this.searchHits = audioPlayerSearch(
      this.cues,
      query,
      (c) => c.text,
      this.accentInsensitiveSearch,
    );
    this.requestUpdate();
    return this.searchHits;
  }
  jumpToHit(n = 0): void {
    const hit = this.cues[this.searchHits[n] ?? -1];
    if (hit) this.seek(hit.start);
  }
  exportTranscript(format: 'txt' | 'vtt' | 'srt' | 'json' = 'txt'): string {
    return audioPlayerExport(this.cues, format);
  }
  async copyTranscript(): Promise<boolean> {
    try {
      await navigator.clipboard.writeText(this.exportTranscript('txt'));
      return true;
    } catch {
      return false;
    }
  }
  get activeWord(): number {
    const c = this.cues[this.cueIndex];
    return c?.words
      ? c.words.findIndex(
          (w) => this.currentTime >= w.start && this.currentTime < w.end,
        )
      : -1;
  }
  get caption(): string {
    return this.showCaptions ? (this.cues[this.cueIndex]?.text ?? '') : '';
  }
  toggleAudioDescription(): void {
    this.adResume = this.currentTime;
    this.audioDescriptionActive = !this.audioDescriptionActive;
    this.send('ad-change', { active: this.audioDescriptionActive });
    this.say(this.lbl('ad'));
  }
  addBookmark(time = this.currentTime, label = ''): void {
    this.bookmarks = [...this.bookmarks, { time, label }];
    this.send('bookmark-add', { time, label });
  }
  getShareUrl(time = this.currentTime): string {
    return audioPlayerShareUrl(
      this.ownerDocument.defaultView?.location.href ?? 'https://example.test/',
      this.syncUrlParam || 't',
      time,
    );
  }
  private syncUrl(): void {
    if (!this.syncUrlParam) return;
    const v = new URL(
      this.ownerDocument.defaultView?.location.href ?? 'https://example.test/',
    ).searchParams.get(this.syncUrlParam);
    if (v && Number(v) >= 0) {
      this.currentTime = Number(v);
      this.media.currentTime = Number(v);
    }
  }
  private mediaSession(): void {
    const ms = (navigator as Navigator & { mediaSession?: MediaSession })
      .mediaSession;
    if (!this.enableMediaSession || !ms) return;
    const M = (
      globalThis as { MediaMetadata?: new (i: object) => MediaMetadata }
    ).MediaMetadata;
    if (M)
      ms.metadata = new M({
        title: this.trackTitle,
        artist: this.artist,
        album: this.album,
        artwork: this.artwork ? [{ src: this.artwork }] : [],
      });
    ms.playbackState = this.playing ? 'playing' : 'paused';
    const set = (a: MediaSessionAction, fn: () => void) => {
      try {
        ms.setActionHandler(a, fn);
      } catch {
        /* unsupported */
      }
    };
    set('play', () => void this.play());
    set('pause', () => this.pause());
    set('seekbackward', () => this.skipBackward());
    set('seekforward', () => this.skipForward());
    set('previoustrack', () => this.previousTrack());
    set('nexttrack', () => this.nextTrack());
  }

  // ---------- playlist ----------
  private syncTrack(): void {
    if (
      this.lastLoadedTrack === this.activeTrackIndex &&
      this.activeTrack?.src === this.src
    )
      return;
    const t = this.activeTrack;
    if (!t) return;
    this.lastLoadedTrack = this.activeTrackIndex;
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
    const n = this.playlist.length;
    if (this.shuffle) {
      if (this.order.length !== n)
        this.order = audioPlayerShuffleOrder(n, this.activeTrackIndex);
      const at = this.order.indexOf(this.activeTrackIndex);
      return at + 1 < n
        ? this.order[at + 1]!
        : this.loop === 'all'
          ? this.order[0]!
          : -1;
    }
    return this.activeTrackIndex + 1 < n
      ? this.activeTrackIndex + 1
      : this.loop === 'all'
        ? 0
        : -1;
  }
  selectTrack(index: number): void {
    if (!this.playlist[index]) return;
    this.trackHistory.push(this.activeTrackIndex);
    this.activeTrackIndex = index;
    this.lastLoadedTrack = -1;
    this.crossfading = false;
    this.firedMs.clear();
    this.listened.clear();
    this.syncTrack();
    this.loaded = '';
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
    this.shuffle = !this.shuffle;
    this.order = [];
    this.send('shuffle-change', { shuffle: this.shuffle });
  }
  get shuffleOrder(): number[] {
    return this.shuffle ? (this.nextIndex(), [...this.order]) : [];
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
    const ext = (this.src.split('?')[0] ?? '').split('.').pop() || 'mp3';
    const name =
      this.downloadFilename ||
      audioPlayerSafeFilename(this.displayTitle, ext.length <= 5 ? ext : 'mp3');
    const a = this.ownerDocument.createElement('a');
    a.href = this.objectUrl || this.src;
    a.download = name;
    if (!WarAudioPlayer.testMode) a.click();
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
      } else this.later('sleep', tick, WarAudioPlayer.testMode ? 1 : 1000);
      this.requestUpdate();
    };
    this.later('sleep', tick, WarAudioPlayer.testMode ? 1 : 1000);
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

  // ---------- input ----------
  seekFraction(f: number): void {
    if (this.duration > 0) this.seek(audioPlayerClamp(f, 0, 1) * this.duration);
  }
  private fractionAt(event: PointerEvent): number {
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const f = rect.width ? (event.clientX - rect.left) / rect.width : 0;
    return audioPlayerClamp(
      this.mirrorTimeline && this.resolvedDir === 'rtl' ? 1 - f : f,
      0,
      1,
    );
  }
  private onScrubDown = (event: PointerEvent): void => {
    this.scrubbing = true;
    this.wasPlayingBeforeScrub = this.playing;
    (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
    this.preview(this.fractionAt(event));
  };
  private onScrubMove = (event: PointerEvent): void => {
    const f = this.fractionAt(event);
    this.hovering = f;
    if (this.scrubbing) this.preview(f);
    else this.requestUpdate();
  };
  private onScrubUp = (event: PointerEvent): void => {
    if (!this.scrubbing) return;
    const f = this.fractionAt(event);
    this.scrubbing = false;
    this.seekFraction(f);
    void this.wasPlayingBeforeScrub;
  };
  private preview(f: number): void {
    this.currentTime = f * this.duration;
    if (this.scrubMode === 'live') this.media.currentTime = this.currentTime;
  }
  /** The text a screen reader speaks for the timeline. */
  get valueText(): string {
    return `${audioPlayerSpokenTime(this.currentTime, this.locale || this.language)} of ${audioPlayerSpokenTime(this.duration, this.locale || this.language)}`;
  }
  private onScrubKey = (event: KeyboardEvent): void => {
    const step = this.keyboardSeekStep;
    const map: Record<string, () => void> = {
      ArrowRight: () =>
        this.seek(
          this.currentTime +
            (this.resolvedDir === 'rtl' && this.mirrorTimeline ? -step : step),
        ),
      ArrowLeft: () =>
        this.seek(
          this.currentTime -
            (this.resolvedDir === 'rtl' && this.mirrorTimeline ? -step : step),
        ),
      ArrowUp: () => this.seek(this.currentTime + step),
      ArrowDown: () => this.seek(this.currentTime - step),
      PageUp: () => this.seek(this.currentTime + step * 2),
      PageDown: () => this.seek(this.currentTime - step * 2),
      Home: () => this.seek(0),
      End: () => this.seek(this.duration),
    };
    const run = map[event.key];
    if (run) {
      event.preventDefault();
      event.stopPropagation();
      run();
    }
  };
  private onKey = (event: KeyboardEvent): void => {
    const target = event.composedPath()[0] as HTMLElement | undefined;
    if (event.key === 'Escape' && (this.menu || this.showShortcutsHelp)) {
      this.menu = '';
      this.showShortcutsHelp = false;
      this.shadowRoot?.querySelector<HTMLElement>('[data-opener]')?.focus();
      this.requestUpdate();
      return;
    }
    if (!this.enableHotkeys || event.ctrlKey || event.metaKey || event.altKey)
      return;
    if (
      target?.matches?.('input, select, textarea') ||
      target?.getAttribute?.('role') === 'slider'
    )
      return;
    if (
      target?.tagName === 'BUTTON' &&
      (event.key === ' ' || event.key === 'Enter')
    )
      return;
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    const map: Record<string, () => void> = {
      ' ': () => this.toggle(),
      k: () => this.toggle(),
      j: () => this.skipBackward(),
      l: () => this.skipForward(),
      ArrowLeft: () => this.seek(this.currentTime - this.keyboardSeekStep),
      ArrowRight: () => this.seek(this.currentTime + this.keyboardSeekStep),
      ArrowUp: () => this.setVolume(this.volume + 0.1),
      ArrowDown: () => this.setVolume(this.volume - 0.1),
      m: () => this.toggleMute(),
      Home: () => this.seek(0),
      End: () => this.seek(this.duration),
      '?': () => (this.showShortcutsHelp = !this.showShortcutsHelp),
      '>': () => this.setPlaybackRate(this.playbackRate + 0.25),
      '<': () => this.setPlaybackRate(this.playbackRate - 0.25),
    };
    const run = map[key];
    if (run) {
      event.preventDefault();
      run();
    }
  };
  private onDrop = (event: DragEvent): void => {
    if (!this.allowFileDrop) return;
    event.preventDefault();
    const f = event.dataTransfer?.files?.[0];
    if (f) {
      this.file = f;
      this.trackTitle ||= f.name ?? '';
      this.send('file-drop', { name: f.name ?? '', size: f.size });
    }
  };

  // ---------- render ----------
  private btn(
    part: string,
    label: string,
    onClick: () => void,
    body: TemplateResult | string,
    pressed?: boolean,
    extra = '',
  ): TemplateResult {
    return html`<button
      type="button"
      part=${part}
      class=${`btn ${part} ${extra}`.trim()}
      data-opener=${extra.includes('opener') ? '' : nothing}
      aria-label=${label}
      title=${label}
      aria-pressed=${pressed === undefined ? nothing : String(pressed)}
      @click=${onClick}
    >
      ${body}
    </button>`;
  }
  private bdi(text: string): TemplateResult | string {
    return this.isolateBidi ? html`<bdi>${text}</bdi>` : text;
  }
  private renderTimeline(): TemplateResult {
    const total = this.duration;
    const hover =
      this.hovering >= 0 && this.showHoverTime
        ? this.tf(this.hovering * total)
        : '';
    return html`<div
      class="timeline"
      part="scrubber-wrap"
      @pointermove=${this.onScrubMove}
      @pointerleave=${() => ((this.hovering = -1), this.requestUpdate())}
    >
      ${this.feature('visualizer') ? this.renderFeature('visualizer', 'wave') : html`<svg class="wave" part="waveform" aria-hidden="true"></svg>`}
      <div
        class="track"
        part="scrubber"
        role="slider"
        tabindex="0"
        aria-label=${this.lbl('seek')}
        aria-valuemin="0"
        aria-valuemax=${Math.floor(total)}
        aria-valuenow=${Math.floor(this.currentTime)}
        aria-valuetext=${this.valueText}
        @keydown=${this.onScrubKey}
        @pointerdown=${this.onScrubDown}
        @pointerup=${this.onScrubUp}
      >
        ${this.showBuffer ? html`<div class="buffer" part="buffer"></div>` : nothing}
        <div class="fill" part="progress"></div>
        <div class="thumb" part="thumb"></div>
        ${this.showChapterTicks ? this.chapters.map((c) => html`<span class="tick" part="chapter-tick" data-time=${c.startTime} title=${c.title}></span>`) : nothing}
        ${this.annotations.map((a) => html`<button type="button" class="pin" part="annotation" data-id=${a.id} aria-label=${a.label} @click=${() => (this.seek(a.time), this.send('annotation-select', a))}></button>`)}
        ${this.clipMode ? html`<span class="clip" part="clip" data-start=${this.clipStart} data-end=${this.clipEnd}></span>` : nothing}
      </div>
      ${hover ? html`<span class="hover-time" part="hover-time">${hover}</span>` : nothing}
      ${this.buffering ? html`<span class="spinner" part="spinner" role="status" aria-label=${this.lbl('loading')}></span>` : nothing}
    </div>`;
  }
  private renderTime(): TemplateResult | typeof nothing {
    if (!this.showTime) return nothing;
    if (this.isLive)
      return html`<span class="time" part="time"
        >${this.atLiveEdge ? 'LIVE' : `-${this.tf(this.behindLive)}`}</span
      >`;
    const left = Math.max(0, this.duration - this.currentTime);
    const text =
      this.timeDisplayMode === 'remaining-only'
        ? `-${this.tf(left)}`
        : this.timeDisplayMode === 'elapsed-remaining'
          ? `${this.tf(this.currentTime)} / -${this.tf(left)}`
          : `${this.tf(this.currentTime)} / ${this.tf(this.duration)}`;
    return html`<button
      type="button"
      class="time"
      part="time"
      aria-label=${text}
      @click=${() => this.toggleTimeDisplayMode()}
    >
      ${text}
    </button>`;
  }
  private renderControls(): TemplateResult {
    const L = (k: string) => this.lbl(k);
    return html`<div class="controls" part="controls">
      <slot name="actions-start"></slot>
      ${this.playlist.length > 1 ? this.btn('prev-button', L('previous'), () => this.previousTrack(), '|<') : nothing}
      ${this.showSkipButtons ? this.btn('skip-back-button', `${L('back')} ${this.nf(this.skipBackwardSeconds)}`, () => this.skipBackward(), html`<slot name="skip-back-icon">-${this.nf(this.skipBackwardSeconds)}</slot>`) : nothing}
      ${this.btn('play-button', this.playing ? L('pause') : L('play'), () => this.toggle(), this.playing ? html`<slot name="pause-icon">${'\u275A\u275A'}</slot>` : html`<slot name="play-icon">${'\u25B6'}</slot>`, this.playing, 'primary')}
      ${this.btn('stop-button', L('stop'), () => this.stop(), '■')}
      ${this.showSkipButtons ? this.btn('skip-forward-button', `${L('forward')} ${this.nf(this.skipForwardSeconds)}`, () => this.skipForward(), html`<slot name="skip-forward-icon">+${this.nf(this.skipForwardSeconds)}</slot>`) : nothing}
      ${this.playlist.length > 1 ? this.btn('next-button', L('next'), () => this.nextTrack(), '>|') : nothing}
      ${this.playlist.length > 1 ? this.btn('shuffle-button', 'Shuffle', () => this.toggleShuffle(), 'S', this.shuffle) : nothing}
      ${this.btn('loop-button', `Loop: ${this.loop}`, () => this.cycleLoop(), this.loop === 'none' ? 'L0' : this.loop === 'one' ? 'L1' : 'LA', this.loop !== 'none')}
      ${
        this.showSpeed
          ? html`<select
              class="speed"
              part="speed"
              aria-label=${L('speed')}
              @change=${(e: Event) => this.setPlaybackRate(Number((e.target as HTMLSelectElement).value))}
            >
              ${this.playbackRates.map((r) => html`<option value=${r} ?selected=${r === this.playbackRate}>${this.nf(r)}x</option>`)}
            </select>`
          : nothing
      }
      ${
        this.showVolume
          ? html`${this.btn('mute-button', this.muted ? L('unmute') : L('mute'), () => this.toggleMute(), html`<slot name="volume-icon">${this.muted ? 'x' : 'v'}</slot>`, this.muted)}
            ${this.showVolumeSlider ? html`<input class="volume" part="volume" type="range" min="0" max="1" step="0.01" aria-label=${L('volume')} .value=${String(this.effectiveVolume)} @input=${(e: Event) => this.setVolume(Number((e.target as HTMLInputElement).value))} />` : nothing}`
          : nothing
      }
      ${this.showDownloadButton ? this.btn('download-button', L('download'), () => this.download(), 'DL') : nothing}
      ${this.showSleepTimer ? html`<button type="button" class="btn sleep" part="sleep-button" aria-label="Sleep timer" @click=${() => this.setSleepTimer(this.sleepRemaining ? null : 15)}>${this.sleepRemaining > 0 ? this.tf(this.sleepRemaining) : 'Zz'}</button>` : nothing}
      ${
        this.showEq
          ? html`<select
              class="eq"
              part="eq"
              aria-label="Equalizer"
              @change=${(e: Event) => (this.eqPreset = (e.target as HTMLSelectElement).value)}
            >
              ${[...Object.keys(audioPlayerEqPresets), 'custom'].map((p) => html`<option value=${p} ?selected=${p === this.eqPreset}>${p}</option>`)}
            </select>`
          : nothing
      }
      ${
        this.showOutputDeviceSelector
          ? html`<select
              class="sink"
              part="sink"
              aria-label="Output device"
              @change=${(e: Event) => void this.setSinkId((e.target as HTMLSelectElement).value)}
            >
              <option value="">Default</option>
            </select>`
          : nothing
      }
      ${this.chapters.length && this.showChapterList ? this.btn('chapters-button', L('chapters'), () => ((this.menu = this.menu === 'chapters' ? '' : 'chapters'), this.requestUpdate()), 'Ch', this.menu === 'chapters', 'opener') : nothing}
      ${this.audioDescriptionSrc ? this.btn('ad-button', L('ad'), () => this.toggleAudioDescription(), 'AD', this.audioDescriptionActive) : nothing}
      ${this.btn('help-button', L('shortcuts'), () => (this.showShortcutsHelp = !this.showShortcutsHelp), '?', this.showShortcutsHelp)}
      <slot name="actions-end"></slot>
      ${this.dismissible ? this.btn('dismiss-button', 'Close', () => this.send('dismiss', {}), 'x') : nothing}
    </div>`;
  }
  private renderMeta(): TemplateResult | typeof nothing {
    const art =
      this.showArtwork && this.variant !== 'minimal'
        ? this.artwork
          ? html`<img
              class=${`art ${this.spinArtwork && this.playing && !this.reduced ? 'spin' : ''}`}
              part="artwork"
              data-shape=${this.artworkShape}
              src=${this.artwork}
              alt=${this.artworkAlt}
            />`
          : html`<span
              class="art fallback"
              part="artwork"
              data-shape=${this.artworkShape}
              aria-hidden="true"
              >${(this.trackTitle || '♪').slice(0, 1).toUpperCase()}</span
            >`
        : nothing;
    const date = this.publishedAt
      ? new Intl.DateTimeFormat(this.locale || this.language, {
          dateStyle: 'medium',
          ...(this.calendar ? { calendar: this.calendar } : {}),
          ...(this.timeZone ? { timeZone: this.timeZone } : {}),
          ...(this.dateFormat ?? {}),
        }).format(new Date(this.publishedAt))
      : '';
    return html`${art}
      <div class="meta" part="meta">
        <span
          class=${`title ${this.marqueeTitle && !this.reduced ? 'marquee' : ''}`}
          part="title"
          >${this.bdi(this.displayTitle)}</span
        >
        <span class="artist" part="artist"
          >${this.bdi(this.artist)}${date ? html` <time>${date}</time>` : nothing}</span
        >
        ${this.badge ? html`<span class="badge" part="badge">${this.badge}</span>` : nothing}
        <slot name="metadata-extra"></slot>
      </div>`;
  }
  private renderPanels(): TemplateResult {
    return html`${this.renderFeature('transcript')}
    ${this.renderFeature('panels')} ${this.renderFeature('playlist')}
    ${this.renderFeature('visualizer', 'meter')}
    ${this.autoplayBlockedState && this.muted ? html`<button type="button" class="unmute" part="unmute-prompt" @click=${() => this.toggleMute()}>${this.lbl('tapToUnmute')}</button>` : nothing}
    ${this.error ? html`<div class="error" part="error" role="alert">${this.error} <button type="button" @click=${() => this.retry()}>${this.lbl('retry')}</button></div>` : nothing}`;
  }
  protected override render(): TemplateResult {
    if (this.loading)
      return html`<div
        class="root skeleton"
        part="base"
        aria-busy="true"
        role="status"
      ></div>`;
    const name = this.ariaLabelledby
      ? undefined
      : this.label || this.trackTitle || this.lbl('player');
    return html`<div
      class=${`root v-${this.variant}`}
      part="base"
      role="region"
      dir=${this.resolvedDir}
      lang=${this.locale || nothing}
      aria-label=${name ?? nothing}
      aria-labelledby=${this.ariaLabelledby || nothing}
      data-expanded=${String(this.expanded)}
      data-live=${String(this.isLive)}
      @keydown=${this.onKey}
      @dragover=${(e: Event) => this.allowFileDrop && e.preventDefault()}
      @drop=${this.onDrop}
    >
      ${this.ambientBackdrop && this.artwork ? html`<img class="ambient" part="ambient" src=${this.artwork} alt="" aria-hidden="true" />` : nothing}
      ${this.media}
      <div class="head">${this.renderMeta()}</div>
      ${
        this.variant === 'minimal' || this.expanded
          ? html`${this.renderTimeline()}
              <div class="row">
                ${this.renderControls()}${this.renderTime()}
              </div>
              ${this.renderPanels()}`
          : html`<div class="row">
              ${this.btn('play-button', this.playing ? this.lbl('pause') : this.lbl('play'), () => this.toggle(), this.playing ? '❚❚' : '▶', this.playing, 'primary')}${this.btn('expand-button', 'Expand', () => ((this.expanded = true), this.send('expand-change', { expanded: true })), '^')}
            </div>`
      }
      <div class="sr-only" role="status" aria-live="polite">
        ${this.statusText}
      </div>
    </div>`;
  }
}

export interface WarAudioPlayerGraph {
  context: AudioContext;
  source: MediaElementAudioSourceNode;
  analyser: AnalyserNode;
  filters: BiquadFilterNode[];
}

defineWarElement('audio-player', WarAudioPlayer);

declare global {
  interface HTMLElementTagNameMap {
    'war-audio-player': WarAudioPlayer;
  }
}
