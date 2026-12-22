import { createAudioPlayerDefaults } from './audio-player-defaults.js';
import { ashared } from './audio-player-shared.js';
import { AudioPlayerProperties4 } from './audio-player-properties-4.js';
import { defineWarElement } from '../../base/registration.js';
import { WarKitElement } from '../../base/war-kit-element.js';
import { audioPlayerStyles } from './audio-player-styles.js';
import { audioPlayerConfig } from './audio-player-model.js';
import { defineFeatures } from '../../base/features.js';
import { peakCache } from './audio-player-constants.js';

export type { WarAudioPlayerSource, WarAudioPlayerTextTrack, WarAudioPlayerAnnotation, WarAudioPlayerBookmark, WarAudioPlayerGraph } from './audio-player-types.js';

/**
 * An accessible audio player with waveform, chapters, transcript and queue.
 *
 * @tag war-audio-player
 * @fires war-play - Playback started.
 * @fires war-pause - Playback paused.
 * @fires war-ended - Playback reached the end.
 * @fires war-seek - The position changed by a seek.
 * @fires war-timeupdate - The position advanced.
 * @fires war-waiting - The player is waiting for data.
 * @fires war-canplay - Enough data is available.
 * @fires war-error - The media failed.
 * @fires war-chapter-change - The active chapter changed.
 * @fires war-cue-change - The active transcript cue changed.
 * @fires war-track-change - The active track changed.
 * @fires war-milestone - A listening milestone was reached.
 * @slot actions-start - Content before the controls.
 * @slot actions-end - Content after the controls.
 * @slot metadata-extra - Extra content beside the title.
 * @csspart base - The player root.
 * @csspart play-button - The play button.
 * @csspart scrubber - The timeline.
 * @csspart waveform - The waveform.
 * @csspart artwork - The cover art.
 */
export class WarAudioPlayer extends AudioPlayerProperties4 {

  static readonly suffix = 'audio-player';

  static override styles = [WarKitElement.styles as never, audioPlayerStyles];

  static testMode = false;

  /** Loaded when one of their properties is set; `audio-player/full` loads all. */
  static override features = defineFeatures({
    transcript: {
      props: {
        transcriptSrc: '',
        cues: [],
        showTranscript: false,
        autoScrollTranscript: true,
        searchableTranscript: true,
        showCaptions: false,
        wordHighlight: true,
        tracks: [],
        activeTrackLang: '',
        showSpeakers: true,
        speakerFilter: '',
        showTranscriptExport: false,
      },
      load: () => import('./features/transcript.js'),
    },
    playlist: {
      props: {
        playlist: [],
        activeTrackIndex: 0,
        shuffle: false,
        reorderableQueue: false,
        searchablePlaylist: false,
        showTrackFavorites: false,
      },
      load: () => import('./features/playlist.js'),
    },
    visualizer: {
      props: {
        visualizer: 'bar',
        peaks: [],
        barWidth: 3,
        barGap: 2,
        barRadius: 2,
        barAlign: 'center',
        stereoChannels: false,
        showLevelMeter: false,
        clipThresholdDb: -0.5,
        zoomLevel: 1,
      },
      load: () => import('./features/visualizer.js'),
    },
    panels: {
      props: {
        chapters: [],
        showChapterList: false,
        showShortcutsHelp: false,
        devInspector: false,
      },
      load: () => import('./features/panels.js'),
    },
    variant: {
      props: {
        variant: 'standard',
        voiceNote: false,
        thumbShape: 'circle',
        showThumbOnHover: false,
        artworkShape: 'rounded',
        spinArtwork: false,
        marqueeTitle: false,
        ambientBackdrop: false,
        mirrorTimeline: false,
        printMode: 'summary-card',
      },
      load: () => import('./features/variant.js'),
    },
    extras: {
      props: {
        showSpeed: false,
        showDownloadButton: false,
        showSleepTimer: false,
        showEq: false,
        showOutputDeviceSelector: false,
        audioDescriptionSrc: '',
        dismissible: false,
        annotations: [],
        clipMode: false,
        publishedAt: '',
        isLive: false,
        badge: '',
        showSkipButtons: false,
        buffering: false,
      },
      load: () => import('./features/extras.js'),
    },
  });
  static override properties = {
    ...AudioPlayerProperties4.properties,
  };

  static override get observedAttributes(): string[] {
    return [...super.observedAttributes, 'dir'];
  }

  /** Adds the default `dir` on the first connection, unless the page set one. */
  override connectedCallback(): void {
    if (this.#initialDir && !this.hasAttribute('dir'))
      this.dir = this.#initialDir;
    this.#initialDir = '';
    super.connectedCallback();
  }

  /** Delay before automatic retry number n, in milliseconds. */
  static retryDelay(n: number): number {
    return 500 * 2 ** n;
  }

  static sharedContextUsers(): number {
    return ashared.shared?.users ?? 0;
  }

  static clearPeakCache(): void {
    peakCache.clear();
    for (const k of Object.keys(localStorage))
      if (k.startsWith('war-audio-peaks:')) localStorage.removeItem(k);
  }
  #initialDir = '';

  constructor() {
    super();
    // `dir` reflects to an attribute, which a constructor may not add.
    const { dir, ...d } = {
      ...createAudioPlayerDefaults(),
      ...audioPlayerConfig,
    };
    this.#initialDir = String(dir);
    Object.assign(this, d);
    this.media.preload = 'metadata';
    for (const type of [
      'play',
      'playing',
      'pause',
      'ended',
      'timeupdate',
      'durationchange',
      'loadedmetadata',
      'waiting',
      'canplay',
      'progress',
      'volumechange',
      'ratechange',
      'error',
      'seeking',
      'seeked',
    ])
      this.media.addEventListener(type, (event) => this.onMedia(type, event));
  }
}

defineWarElement('audio-player', WarAudioPlayer);

declare global {
  interface HTMLElementTagNameMap {
    'war-audio-player': WarAudioPlayer;
  }
}
