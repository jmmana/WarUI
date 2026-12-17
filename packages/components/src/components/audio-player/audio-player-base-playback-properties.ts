import { props } from './audio-player-shared.js';
import type { WarAudioPlayerSource } from './audio-player-types.js';
import { AudioPlayerStateBase } from './audio-player-base-state.js';

/** Declares the playback, volume, loop and persistence properties. */
export abstract class AudioPlayerPlaybackPropertiesBase extends AudioPlayerStateBase {
  static override properties = {
    ...AudioPlayerStateBase.properties,
    ...props(`src srcObject:O file:O sources:O playing:B! currentTime:N duration:N buffering:B
      showBuffer:B scrubMode showHoverTime:B skipBackwardSeconds:N skipForwardSeconds:N
      showSkipButtons:B playbackRate:N playbackRates:O preservesPitch:B volume:N muted:B!
      volumeCurve showVolumeSlider:B showVolume:B showSpeed:B showTime:B showArtwork:B
      showDownloadButton:B timeDisplayMode loop loopStart:N loopEnd:N autoplay:B autoplayPolicy
      preload lazyLoad:B exclusivePlayback:B playbackGroup storageKey persistPosition:B
      persistSettings:B`),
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
    const defaults: Record<string, unknown> = {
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
    };
    Object.assign(this, defaults);
  }

}
