import { props } from './audio-player-shared.js';
import type { WarAudioPlayerAnnotation } from './audio-player-types.js';
import { AudioPlayerPlaybackPropertiesBase } from './audio-player-base-playback-properties.js';

/** Declares the waveform, visualizer, level meter and zoom properties. */
export abstract class AudioPlayerWaveformPropertiesBase extends AudioPlayerPlaybackPropertiesBase {
  static override properties = {
    ...AudioPlayerPlaybackPropertiesBase.properties,
    ...props(`visualizer:! peaks:O barWidth:N barGap:N barRadius:N barAlign autoGeneratePeaks:B
      peakSamples:N fftSize:N smoothingTimeConstant:N strokeWidth:N liveMode:B stereoChannels:B
      showLevelMeter:B clipThresholdDb:N annotations:O zoomLevel:N autoScrollZoom:B
      respectReducedMotion:B`),
  };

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

  constructor() {
    super();
    const defaults: Record<string, unknown> = {
      visualizer: 'bar',
      peaks: [],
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
      annotations: [],
      zoomLevel: 1,
      autoScrollZoom: true,
      respectReducedMotion: true,
    };
    Object.assign(this, defaults);
  }

}
