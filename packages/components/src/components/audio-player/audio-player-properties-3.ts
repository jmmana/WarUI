import { type WarAudioPlayerTrack } from './audio-player-model.js';
import { type PropertyDeclarations } from 'lit';
import { AudioPlayerProperties2 } from './audio-player-properties-2.js';

/** Reactive properties group 3 of the audio-player. */
export class AudioPlayerProperties3 extends AudioPlayerProperties2 {
  static override properties = {
    ...AudioPlayerProperties2.properties,
    trackTitle: { type: String, attribute: 'track-title', reflect: false },
    artist: { type: String, attribute: 'artist', reflect: false },
    album: { type: String, attribute: 'album', reflect: false },
    artwork: { type: String, attribute: 'artwork', reflect: false },
    artworkAlt: { type: String, attribute: 'artwork-alt', reflect: false },
    artworkShape: { type: String, attribute: 'artwork-shape', reflect: false },
    spinArtwork: { type: Boolean, attribute: 'spin-artwork', reflect: false },
    badge: { type: String, attribute: 'badge', reflect: false },
    marqueeTitle: { type: Boolean, attribute: 'marquee-title', reflect: false },
    playlist: { attribute: false },
    activeTrackIndex: { type: Number, attribute: 'active-track-index', reflect: false },
    shuffle: { type: Boolean, attribute: 'shuffle', reflect: false },
    reorderableQueue: { type: Boolean, attribute: 'reorderable-queue', reflect: false },
    gapless: { type: Boolean, attribute: 'gapless', reflect: false },
    crossfadeDuration: { type: Number, attribute: 'crossfade-duration', reflect: false },
    isLive: { type: Boolean, attribute: 'is-live', reflect: false },
    liveEdgeTolerance: { type: Number, attribute: 'live-edge-tolerance', reflect: false },
    activeCodec: { type: String, attribute: 'active-codec', reflect: false },
    downloadFilename: { type: String, attribute: 'download-filename', reflect: false },
    showSleepTimer: { type: Boolean, attribute: 'show-sleep-timer', reflect: false },
    sleepTimerMinutes: { type: Number, attribute: 'sleep-timer-minutes', reflect: false },
    eqPreset: { type: String, attribute: 'eq-preset', reflect: false },
    eqBands: { attribute: false },
    showEq: { type: Boolean, attribute: 'show-eq', reflect: false },
    onRefreshSource: { attribute: false },
    autoRetryCount: { type: Number, attribute: 'auto-retry-count', reflect: false },
    clipMode: { type: Boolean, attribute: 'clip-mode', reflect: false },
    clipStart: { type: Number, attribute: 'clip-start', reflect: false },
    clipEnd: { type: Number, attribute: 'clip-end', reflect: false },
    minClipDuration: { type: Number, attribute: 'min-clip-duration', reflect: false },
    maxClipDuration: { type: Number, attribute: 'max-clip-duration', reflect: false },
    searchablePlaylist: { type: Boolean, attribute: 'searchable-playlist', reflect: false },
    showTrackFavorites: { type: Boolean, attribute: 'show-track-favorites', reflect: false },
    variant: { type: String, attribute: 'variant', reflect: true },
    expanded: { type: Boolean, attribute: 'expanded', reflect: true },
    dismissible: { type: Boolean, attribute: 'dismissible', reflect: false },
    voiceNote: { type: Boolean, attribute: 'voice-note', reflect: true },
    unplayed: { type: Boolean, attribute: 'unplayed', reflect: true },
    ambientBackdrop: { type: Boolean, attribute: 'ambient-backdrop', reflect: true },
    showShortcutsHelp: { type: Boolean, attribute: 'show-shortcuts-help', reflect: false },
  };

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

  constructor() {
    super();

  }
}
