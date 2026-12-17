import { type WarAudioPlayerGraph } from './audio-player-types.js';
import { type PropertyDeclarations } from 'lit';
import { AudioPlayerProperties3 } from './audio-player-properties-3.js';

/** Reactive properties group 4 of the audio-player. */
export class AudioPlayerProperties4 extends AudioPlayerProperties3 {
  static override properties = {
    ...AudioPlayerProperties3.properties,
    enableHotkeys: { type: Boolean, attribute: 'enable-hotkeys', reflect: false },
    keyboardSeekStep: { type: Number, attribute: 'keyboard-seek-step', reflect: false },
    milestones: { attribute: false },
    onAudioGraphReady: { attribute: false },
    crossOrigin: { type: String, attribute: 'cross-origin', reflect: false },
    authHeaders: { attribute: false },
    fetchAudio: { attribute: false },
    sinkId: { type: String, attribute: 'sink-id', reflect: false },
    showOutputDeviceSelector: { type: Boolean, attribute: 'show-output-device-selector', reflect: false },
    extractMetadata: { type: Boolean, attribute: 'extract-metadata', reflect: false },
    allowFileDrop: { type: Boolean, attribute: 'allow-file-drop', reflect: false },
    cuePoints: { attribute: false },
    skipSilence: { type: Boolean, attribute: 'skip-silence', reflect: false },
    silenceThresholdDb: { type: Number, attribute: 'silence-threshold-db', reflect: false },
    fadeDuration: { type: Number, attribute: 'fade-duration', reflect: false },
    cachePeaks: { type: Boolean, attribute: 'cache-peaks', reflect: false },
    surface: { type: String, attribute: 'surface', reflect: true },
    playButtonStyle: { type: String, attribute: 'play-button-style', reflect: true },
    thumbShape: { type: String, attribute: 'thumb-shape', reflect: true },
    showThumbOnHover: { type: Boolean, attribute: 'show-thumb-on-hover', reflect: true },
    printMode: { type: String, attribute: 'print-mode', reflect: true },
    mirrorTimeline: { type: Boolean, attribute: 'mirror-timeline', reflect: true },
    isolateBidi: { type: Boolean, attribute: 'isolate-bidi', reflect: false },
    publishedAt: { type: String, attribute: 'published-at', reflect: false },
    accentInsensitiveSearch: { type: Boolean, attribute: 'accent-insensitive-search', reflect: false },
    announceChanges: { type: Boolean, attribute: 'announce-changes', reflect: false },
    pauseVisualizerOffscreen: { type: Boolean, attribute: 'pause-visualizer-offscreen', reflect: false },
    warnOnUnloadWhileLive: { type: Boolean, attribute: 'warn-on-unload-while-live', reflect: false },
    crossTabSync: { type: Boolean, attribute: 'cross-tab-sync', reflect: false },
    syncChannel: { type: String, attribute: 'sync-channel', reflect: false },
    devInspector: { type: Boolean, attribute: 'dev-inspector', reflect: false },
    audioContextFactory: { attribute: false },
    audioDecoder: { attribute: false },
    streamLoader: { attribute: false },
    ariaLabelledby: { attribute: 'aria-labelledby' },
  };

  declare enableHotkeys: boolean;

  declare keyboardSeekStep: number;

  declare milestones: number[];

  declare onAudioGraphReady: ((graph: WarAudioPlayerGraph) => void) | null;

  declare crossOrigin: string;

  declare authHeaders: Record<string, string> | null;

  declare fetchAudio:
    ((src: string, headers: Record<string, string>) => Promise<Blob>) | null;

  declare sinkId: string;

  declare showOutputDeviceSelector: boolean;

  declare extractMetadata: boolean;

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

  }
}
