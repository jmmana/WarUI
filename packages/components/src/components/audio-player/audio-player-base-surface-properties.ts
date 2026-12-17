import { props } from './audio-player-shared.js';
import { AudioPlayerBehaviorPropertiesBase } from './audio-player-base-behavior-properties.js';

/** Declares the drop, cue point, silence, surface style, bidi and sync properties. */
export abstract class AudioPlayerSurfacePropertiesBase extends AudioPlayerBehaviorPropertiesBase {
  static override properties = {
    ...AudioPlayerBehaviorPropertiesBase.properties,
    ...props(`allowFileDrop:B cuePoints:O skipSilence:B silenceThresholdDb:N fadeDuration:N cachePeaks:B
      surface:! playButtonStyle:! thumbShape:! showThumbOnHover:B! printMode:! mirrorTimeline:B!
      isolateBidi:B publishedAt accentInsensitiveSearch:B announceChanges:B
      pauseVisualizerOffscreen:B warnOnUnloadWhileLive:B crossTabSync:B syncChannel
      devInspector:B audioContextFactory:O audioDecoder:O streamLoader:O`),
    ariaLabelledby: { attribute: 'aria-labelledby' },
  };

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

  constructor() {
    super();
    const defaults: Record<string, unknown> = {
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
      dir: 'auto',
      ariaLabelledby: '',
    };
    Object.assign(this, defaults);
  }

}
