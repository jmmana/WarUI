import { defineWarElement } from '../../base/registration.js';
import { WarKitElement } from '../../base/war-kit-element.js';
import { defineFeatures } from '../../base/features.js';
import { audioPlayerStyles } from './audio-player-styles.js';
import { audioPlayerConfig } from './audio-player-model.js';
import { AudioPlayerRenderBase } from './audio-player-base-render.js';

export type {
  WarAudioPlayerSource,
  WarAudioPlayerTextTrack,
  WarAudioPlayerAnnotation,
  WarAudioPlayerBookmark,
  WarAudioPlayerGraph,
} from './audio-player-types.js';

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
export class WarAudioPlayer extends AudioPlayerRenderBase {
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
  });

  constructor() {
    super();
    Object.assign(this, audioPlayerConfig);
  }
}

defineWarElement('audio-player', WarAudioPlayer);

declare global {
  interface HTMLElementTagNameMap {
    'war-audio-player': WarAudioPlayer;
  }
}
