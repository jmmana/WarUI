import { type WarAudioPlayerGraph } from './audio-player-types.js';
import { getAsText, getLbl, getResolvedDir, getTf, getNf, isReduced, applySay } from './audio-player-locale.js';
import { getAudioPlayerHost } from './audio-player-host.js';
import './audio-player-persistence.js';
import { isPaused, isEnded, getState, getBuffered, getEffectiveVolume, isAutoplayBlocked } from './audio-player-playback.js';
import { getCurrentChapter, getActiveCue } from './audio-player-transcript.js';
import { type WarAudioPlayerTrack } from './audio-player-model.js';
import { getQueue, renderTitle, getActiveTrack } from './audio-player-queue.js';
import { setVisible } from './audio-player-source.js';
import { WarKitElement } from '../../base/war-kit-element.js';

/** Behavior group 1 of the audio-player. */
export class AudioPlayerBaseBehavior1 extends WarKitElement {
  /** The real audio element. */
  readonly media = (
    typeof document === 'undefined'
      ? { addEventListener: () => undefined } // Plain Node: an inert placeholder.
      : document.createElement('audio')
  ) as HTMLAudioElement;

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

  protected order: number[] = [];

  protected fired = new Set<number>();

  protected firedMs = new Set<number>();

  protected listened = new Set<number>();

  protected lastTime = 0;

  protected objectUrl = '';

  protected graph: WarAudioPlayerGraph | undefined;

  protected channel: BroadcastChannel | undefined;

  protected disposeStream: (() => void) | undefined;

  protected loaded = '';

  protected chapterIndex = -1;

  protected cueIndex = -1;

  protected listenAt = 0;

  protected wasPlayingBeforeScrub = false;

  protected scrubbing = false;

  protected frame = 0;

  protected sourceIndex = 0;

  protected lastLoadedTrack = -1;

  protected crossfading = false;

  protected savedAt = 0;

  protected io: IntersectionObserver | undefined;

  protected adResume = 0;

  protected statusText = '';

  protected autoplayBlockedState = false;

  protected wanted = false;

  protected loadedLang = '';
  /** The transcript already fetched: a late feature marks the property again. */
  protected fetchedSrc?: string;

  override asText(): string[] { return getAsText(getAudioPlayerHost(this)); }

  /** A label in the active language. */
  lbl(key: string): string { return getLbl(getAudioPlayerHost(this), key); }

  get resolvedDir(): 'ltr' | 'rtl' { return getResolvedDir(getAudioPlayerHost(this)); }

  protected tf(seconds: number): string { return getTf(getAudioPlayerHost(this), seconds); }

  protected nf(value: number): string { return getNf(getAudioPlayerHost(this), value); }

  get reduced(): boolean { return isReduced(getAudioPlayerHost(this)); }

  protected say(message: string): void { applySay(getAudioPlayerHost(this), message); }

  get paused(): boolean { return isPaused(getAudioPlayerHost(this)); }

  get ended(): boolean { return isEnded(getAudioPlayerHost(this)); }

  get state(): 'idle' | 'loading' | 'playing' | 'paused' | 'ended' | 'error' { return getState(getAudioPlayerHost(this)); }

  get buffered(): [number, number][] { return getBuffered(getAudioPlayerHost(this)); }

  get currentChapter(): number { return getCurrentChapter(getAudioPlayerHost(this)); }

  get activeCue(): number { return getActiveCue(getAudioPlayerHost(this)); }

  get effectiveVolume(): number { return getEffectiveVolume(getAudioPlayerHost(this)); }

  get queue(): WarAudioPlayerTrack[] { return getQueue(getAudioPlayerHost(this)); }

  get displayTitle(): string { return renderTitle(getAudioPlayerHost(this)); }

  get activeTrack(): WarAudioPlayerTrack | undefined { return getActiveTrack(getAudioPlayerHost(this)); }

  get autoplayBlocked(): boolean { return isAutoplayBlocked(getAudioPlayerHost(this)); }

  override attributeChangedCallback(
    name: string,
    old: string | null,
    value: string | null,
  ): void {
    super.attributeChangedCallback(name, old, value);
    if (name === 'dir') this.requestUpdate();
  }

  protected lastLayout = '';

  /** Marks the player as shown or hidden; hidden players stop drawing. */
  setVisible(visible: boolean): void { setVisible(getAudioPlayerHost(this), visible); }
}
