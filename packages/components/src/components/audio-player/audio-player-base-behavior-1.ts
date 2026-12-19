import { type WarAudioPlayerGraph } from './audio-player-types.js';
import { asText, lbl, resolvedDir, tf, nf, reduced, say } from './audio-player-locale.js';
import { getAudioPlayerHost } from './audio-player-host.js';
import { key } from './audio-player-persistence.js';
import { paused, ended, state, buffered, effectiveVolume, autoplayBlocked } from './audio-player-playback.js';
import { currentChapter, activeCue } from './audio-player-transcript.js';
import { type WarAudioPlayerTrack } from './audio-player-model.js';
import { queue, displayTitle, activeTrack } from './audio-player-queue.js';
import { setVisible } from './audio-player-source.js';
import { WarKitElement } from '../../base/war-kit-element.js';

/** Behavior group 1 of the audio-player. */
export class AudioPlayerBaseBehavior1 extends WarKitElement {
  /** The real audio element. */
  readonly media: HTMLAudioElement = document.createElement('audio');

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

  override asText(): string[] { return asText(getAudioPlayerHost(this)); }

  /** A label in the active language. */
  lbl(key: string): string { return lbl(getAudioPlayerHost(this), key); }

  get resolvedDir(): 'ltr' | 'rtl' { return resolvedDir(getAudioPlayerHost(this)); }

  protected tf(seconds: number): string { return tf(getAudioPlayerHost(this), seconds); }

  protected nf(value: number): string { return nf(getAudioPlayerHost(this), value); }

  get reduced(): boolean { return reduced(getAudioPlayerHost(this)); }

  protected say(message: string): void { say(getAudioPlayerHost(this), message); }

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
