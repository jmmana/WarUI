import { WarKitElement } from '../../base/war-kit-element.js';
import { getAudioPlayerHost } from './audio-player-host.js';
import { AUDIO_EVENTS } from './audio-player-shared.js';
import type { WarAudioPlayerGraph } from './audio-player-types.js';

/** Holds the audio element and the internal state of the player. */
export abstract class AudioPlayerStateBase extends WarKitElement {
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
    this.media = document.createElement('audio');
    this.media.preload = 'metadata';
    for (const type of AUDIO_EVENTS)
      this.media.addEventListener(type, (event) => getAudioPlayerHost(this).onMedia(type, event));
  }
}
