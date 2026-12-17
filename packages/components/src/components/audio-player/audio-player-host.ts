import type { WarAudioPlayer } from './war-audio-player.js';
import type { WarAudioPlayerGraph } from './audio-player-types.js';
import type { WarAudioPlayerChapter, WarAudioPlayerCue, WarAudioPlayerTrack } from './audio-player-model.js';

/** The private and protected members that the base classes reach through the host. */
export interface AudioPlayerInternals {
  chapterIndex: number;
  cueIndex: number;
  autoplayBlockedState: boolean;
  startFrames: () => void;
  stopFrames: () => void;
  io: IntersectionObserver | undefined;
  wanted: boolean;
  restore: (timeToo?: boolean) => void;
  disposeStream: (() => void) | undefined;
  channel: BroadcastChannel | undefined;
  onSync: (d: { type?: string | undefined; id?: string | undefined; at?: number | undefined; }) => void;
  objectUrl: string;
  releaseGraph: () => void;
  loaded: string;
  setSinkId: (id: string) => Promise<void>;
  scrubbing: boolean;
  applyEq: () => void;
  syncUrl: () => void;
  play: () => Promise<void>;
  fetchCues: (src: string) => Promise<void>;
  setCaptionTrack: (lang: string) => Promise<void>;
  syncTrack: () => void;
  syncChapter: () => void;
  setSleepTimer: (value: number | "end-of-track" | null) => void;
  joinGroup: () => void;
  openChannel: () => void;
  maybePeaks: () => void;
  mediaSession: () => void;
  lastLayout: string;
  sourceIndex: number;
  adResume: number;
  seek: (time: number) => void;
  readMetadata: (url: string) => Promise<void>;
  say: (message: string) => void;
  lastPlayAt: number;
  postSync: (message: { type: string; id: string; at: number; }) => void;
  syncId: string;
  flushListen: () => void;
  save: () => void;
  lastTime: number;
  listened: Set<number>;
  firedMs: Set<number>;
  fired: Set<number>;
  crossfading: boolean;
  hasNext: () => boolean;
  fadeTo: (target: number, ms: number) => Promise<void>;
  advance: (play: boolean) => void;
  ensureLoaded: () => Promise<void>;
  nf: (value: number) => string;
  savedAt: number;
  listenAt: number;
  graph: WarAudioPlayerGraph | undefined;
  frame: number;
  loadedLang: string;
  previousTrack: () => void;
  nextTrack: () => void;
  lastLoadedTrack: number;
  order: number[];
  wasPlayingBeforeScrub: boolean;
  tf: (seconds: number) => string;
  onScrubMove: (event: PointerEvent) => void;
  onScrubKey: (event: KeyboardEvent) => void;
  onScrubDown: (event: PointerEvent) => void;
  onScrubUp: (event: PointerEvent) => void;
  onKey: (event: KeyboardEvent) => void;
  onDrop: (event: DragEvent) => void;
  statusText: string;
  onMedia: (type: string, event: Event) => void;
}

/** The element type the base classes use to reach members declared later in the chain. */
export type AudioPlayerHost = Pick<WarAudioPlayer, keyof WarAudioPlayer> & AudioPlayerInternals;

/** Returns the element typed with its internals. */
export function getAudioPlayerHost(element: HTMLElement): AudioPlayerHost {
  return element as unknown as AudioPlayerHost;
}
