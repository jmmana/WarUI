import type { WarAudioPlayerTrack } from './audio-player-model.js';
import { props } from './audio-player-shared.js';
import { AudioPlayerTranscriptPropertiesBase } from './audio-player-base-transcript-properties.js';

/** Declares the metadata, queue, live, sleep timer and equalizer properties. */
export abstract class AudioPlayerQueuePropertiesBase extends AudioPlayerTranscriptPropertiesBase {
  static override properties = {
    ...AudioPlayerTranscriptPropertiesBase.properties,
    ...props(`enableMediaSession:B trackTitle artist album artwork artworkAlt artworkShape spinArtwork:B
      badge marqueeTitle:B playlist:O activeTrackIndex:N shuffle:B reorderableQueue:B gapless:B
      crossfadeDuration:N isLive:B liveEdgeTolerance:N activeCodec downloadFilename
      showSleepTimer:B sleepTimerMinutes:N eqPreset eqBands:O showEq:B`),
  };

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

  constructor() {
    super();
    const defaults: Record<string, unknown> = {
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
    };
    Object.assign(this, defaults);
  }

}
