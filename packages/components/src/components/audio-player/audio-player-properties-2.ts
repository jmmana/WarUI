import { type WarAudioPlayerAnnotation, type WarAudioPlayerTextTrack, type WarAudioPlayerBookmark } from './audio-player-types.js';
import { type WarAudioPlayerChapter, type WarAudioPlayerCue } from './audio-player-model.js';
import { type PropertyDeclarations } from 'lit';
import { AudioPlayerProperties1 } from './audio-player-properties-1.js';

/** Reactive properties group 2 of the audio-player. */
export class AudioPlayerProperties2 extends AudioPlayerProperties1 {
  static override properties = {
    ...AudioPlayerProperties1.properties,
    visualizer: { type: String, attribute: 'visualizer', reflect: true },
    peaks: { attribute: false },
    barWidth: { type: Number, attribute: 'bar-width', reflect: false },
    barGap: { type: Number, attribute: 'bar-gap', reflect: false },
    barRadius: { type: Number, attribute: 'bar-radius', reflect: false },
    barAlign: { type: String, attribute: 'bar-align', reflect: false },
    autoGeneratePeaks: { type: Boolean, attribute: 'auto-generate-peaks', reflect: false },
    peakSamples: { type: Number, attribute: 'peak-samples', reflect: false },
    fftSize: { type: Number, attribute: 'fft-size', reflect: false },
    smoothingTimeConstant: { type: Number, attribute: 'smoothing-time-constant', reflect: false },
    strokeWidth: { type: Number, attribute: 'stroke-width', reflect: false },
    liveMode: { type: Boolean, attribute: 'live-mode', reflect: false },
    stereoChannels: { type: Boolean, attribute: 'stereo-channels', reflect: false },
    showLevelMeter: { type: Boolean, attribute: 'show-level-meter', reflect: false },
    clipThresholdDb: { type: Number, attribute: 'clip-threshold-db', reflect: false },
    annotations: { attribute: false },
    zoomLevel: { type: Number, attribute: 'zoom-level', reflect: false },
    autoScrollZoom: { type: Boolean, attribute: 'auto-scroll-zoom', reflect: false },
    respectReducedMotion: { type: Boolean, attribute: 'respect-reduced-motion', reflect: false },
    chapters: { attribute: false },
    showChapterTicks: { type: Boolean, attribute: 'show-chapter-ticks', reflect: false },
    showChapterList: { type: Boolean, attribute: 'show-chapter-list', reflect: false },
    transcriptSrc: { type: String, attribute: 'transcript-src', reflect: false },
    cues: { attribute: false },
    showTranscript: { type: Boolean, attribute: 'show-transcript', reflect: false },
    autoScrollTranscript: { type: Boolean, attribute: 'auto-scroll-transcript', reflect: false },
    searchableTranscript: { type: Boolean, attribute: 'searchable-transcript', reflect: false },
    showCaptions: { type: Boolean, attribute: 'show-captions', reflect: false },
    wordHighlight: { type: Boolean, attribute: 'word-highlight', reflect: false },
    tracks: { attribute: false },
    activeTrackLang: { type: String, attribute: 'active-track-lang', reflect: false },
    showSpeakers: { type: Boolean, attribute: 'show-speakers', reflect: false },
    speakerFilter: { type: String, attribute: 'speaker-filter', reflect: false },
    syncUrlParam: { type: String, attribute: 'sync-url-param', reflect: false },
    bookmarks: { attribute: false },
    showTranscriptExport: { type: Boolean, attribute: 'show-transcript-export', reflect: false },
    audioDescriptionSrc: { type: String, attribute: 'audio-description-src', reflect: false },
    audioDescriptionActive: { type: Boolean, attribute: 'audio-description-active', reflect: false },
    enableMediaSession: { type: Boolean, attribute: 'enable-media-session', reflect: false },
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

  declare chapters: WarAudioPlayerChapter[];

  declare showChapterTicks: boolean;

  declare showChapterList: boolean;

  declare transcriptSrc: string;

  declare cues: WarAudioPlayerCue[];

  declare showTranscript: boolean;

  declare autoScrollTranscript: boolean;

  declare searchableTranscript: boolean;

  declare showCaptions: boolean;

  declare wordHighlight: boolean;

  declare tracks: WarAudioPlayerTextTrack[];

  declare activeTrackLang: string;

  declare showSpeakers: boolean;

  declare speakerFilter: string;

  declare syncUrlParam: string;

  declare bookmarks: WarAudioPlayerBookmark[];

  declare showTranscriptExport: boolean;

  declare audioDescriptionSrc: string;

  declare audioDescriptionActive: boolean;

  declare enableMediaSession: boolean;

  constructor() {
    super();

  }
}
