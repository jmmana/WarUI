import { type WarAudioPlayerSource } from './audio-player-types.js';
import { type PropertyDeclarations } from 'lit';
import { AudioPlayerBaseBehavior5 } from './audio-player-base-behavior-5.js';
import { WarKitElement } from '../../base/war-kit-element.js';

/** Reactive properties group 1 of the audio-player. */
export class AudioPlayerProperties1 extends AudioPlayerBaseBehavior5 {
  static override properties = {
    ...WarKitElement.properties,
    src: { type: String, attribute: 'src', reflect: false },
    srcObject: { attribute: false },
    file: { attribute: false },
    sources: { attribute: false },
    playing: { type: Boolean, attribute: 'playing', reflect: true },
    currentTime: { type: Number, attribute: 'current-time', reflect: false },
    duration: { type: Number, attribute: 'duration', reflect: false },
    buffering: { type: Boolean, attribute: 'buffering', reflect: false },
    showBuffer: { type: Boolean, attribute: 'show-buffer', reflect: false },
    scrubMode: { type: String, attribute: 'scrub-mode', reflect: false },
    showHoverTime: { type: Boolean, attribute: 'show-hover-time', reflect: false },
    skipBackwardSeconds: { type: Number, attribute: 'skip-backward-seconds', reflect: false },
    skipForwardSeconds: { type: Number, attribute: 'skip-forward-seconds', reflect: false },
    showSkipButtons: { type: Boolean, attribute: 'show-skip-buttons', reflect: false },
    playbackRate: { type: Number, attribute: 'playback-rate', reflect: false },
    playbackRates: { attribute: false },
    preservesPitch: { type: Boolean, attribute: 'preserves-pitch', reflect: false },
    volume: { type: Number, attribute: 'volume', reflect: false },
    muted: { type: Boolean, attribute: 'muted', reflect: true },
    volumeCurve: { type: String, attribute: 'volume-curve', reflect: false },
    showVolumeSlider: { type: Boolean, attribute: 'show-volume-slider', reflect: false },
    showVolume: { type: Boolean, attribute: 'show-volume', reflect: false },
    showSpeed: { type: Boolean, attribute: 'show-speed', reflect: false },
    showTime: { type: Boolean, attribute: 'show-time', reflect: false },
    showArtwork: { type: Boolean, attribute: 'show-artwork', reflect: false },
    showDownloadButton: { type: Boolean, attribute: 'show-download-button', reflect: false },
    timeDisplayMode: { type: String, attribute: 'time-display-mode', reflect: false },
    loop: { type: String, attribute: 'loop', reflect: false },
    loopStart: { type: Number, attribute: 'loop-start', reflect: false },
    loopEnd: { type: Number, attribute: 'loop-end', reflect: false },
    autoplay: { type: Boolean, attribute: 'autoplay', reflect: false },
    autoplayPolicy: { type: String, attribute: 'autoplay-policy', reflect: false },
    preload: { type: String, attribute: 'preload', reflect: false },
    lazyLoad: { type: Boolean, attribute: 'lazy-load', reflect: false },
    exclusivePlayback: { type: Boolean, attribute: 'exclusive-playback', reflect: false },
    playbackGroup: { type: String, attribute: 'playback-group', reflect: false },
    storageKey: { type: String, attribute: 'storage-key', reflect: false },
    persistPosition: { type: Boolean, attribute: 'persist-position', reflect: false },
    persistSettings: { type: Boolean, attribute: 'persist-settings', reflect: false },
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

  constructor() {
    super();

  }
}
