/** Properties, state and defaults of the video player. */
import { resolveLocale } from '@warlockcode/warui-core/i18n/locale';
import { en } from '@warlockcode/warui-core/i18n/messages/video-player';
import { closestAttribute } from '../../base/locale-watch.js';
import { lookupMessage, registerMessages } from '../../base/messages.js';
import { WarElement } from '../../base/war-element.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import type {
  WarVideoAdapter,
  WarVideoCaptionChoice,
  WarVideoChapter,
  WarVideoErrorKind,
  WarVideoSource,
  WarVideoState,
  WarVideoTrack,
} from './video-player-types.js';

registerMessages('videoPlayer', 'en', en);

/** Speeds offered by the speed menu unless `playbackRates` says otherwise. */
export const DEFAULT_PLAYBACK_RATES: readonly number[] = Object.freeze([
  0.5, 0.75, 1, 1.25, 1.5, 2,
]);

export abstract class VideoPlayerBase extends WarElement {
  static override properties = {
    src: { type: String },
    sources: { type: Array },
    poster: { type: String },
    preload: { type: String },
    autoplay: { type: Boolean, reflect: true },
    muted: { type: Boolean, reflect: true },
    loop: { type: Boolean, reflect: true },
    volume: { type: Number },
    playbackRate: { type: Number, attribute: 'playback-rate' },
    playbackRates: { type: Array, attribute: 'playback-rates' },
    startTime: { type: Number, attribute: 'start-time' },
    endTime: { type: Number, attribute: 'end-time' },
    crossOrigin: { type: String, attribute: 'crossorigin' },
    label: { type: String },
    tracks: { type: Array },
    chapters: { type: Array },
    captionLanguage: { type: String, attribute: 'caption-language' },
    hideControls: { type: Boolean, attribute: 'hide-controls', reflect: true },
    persistControls: { type: Boolean, attribute: 'persist-controls' },
    controlsTimeout: { type: Number, attribute: 'controls-timeout' },
    seekStep: { type: Number, attribute: 'seek-step' },
    disableShortcuts: { type: Boolean, attribute: 'disable-shortcuts' },
    adapter: { attribute: false },
    state: { state: true },
    errorKind: { state: true },
    hasControlsFailed: { state: true },
    isBuffering: { state: true },
    isIdle: { state: true },
    isAutoMuted: { state: true },
    isBlocked: { state: true },
    announcement: { state: true },
    clock: { state: true },
    captionText: { state: true },
    captionChoices: { state: true },
    textChapters: { state: true },
  };

  declare src: string;
  /** Candidate files in order of preference; used instead of `src` when set. */
  declare sources: readonly WarVideoSource[];
  declare poster: string;
  /** With `none`, nothing of the video or its tracks is requested before play. */
  declare preload: 'none' | 'metadata' | 'auto';
  /** Starts on its own, muted if the browser requires it; not with reduced motion. */
  declare autoplay: boolean;
  declare muted: boolean;
  declare loop: boolean;
  /** From 0 to 1. */
  declare volume: number;
  declare playbackRate: number;
  declare playbackRates: readonly number[];
  /** Where playback starts, in seconds. */
  declare startTime: number;
  /** Where playback stops, in seconds; 0 means the end of the file. */
  declare endTime: number;
  declare crossOrigin: string;
  /** Accessible name of the player. */
  declare label: string;
  declare tracks: readonly WarVideoTrack[];
  /** Chapters on the seek bar; used instead of a `chapters` track when set. */
  declare chapters: readonly WarVideoChapter[];
  /** `srclang` of the captions shown; an empty string hides them. */
  declare captionLanguage: string;
  declare hideControls: boolean;
  /** Keeps the controls visible while playing. */
  declare persistControls: boolean;
  /** Milliseconds without input before the controls hide. */
  declare controlsTimeout: number;
  /** Seconds that the arrow keys move. */
  declare seekStep: number;
  declare disableShortcuts: boolean;
  declare adapter: WarVideoAdapter | null;

  /** @internal */ declare state: WarVideoState;
  /** @internal */ declare errorKind: WarVideoErrorKind | '';
  /** @internal */ declare hasControlsFailed: boolean;
  /** @internal */ declare isBuffering: boolean;
  /** @internal */ declare isIdle: boolean;
  /** @internal */ declare isAutoMuted: boolean;
  /** @internal */ declare isBlocked: boolean;
  /** @internal */ declare announcement: string;
  /** @internal Changes on every time and buffer update, to render again. */
  declare clock: string;
  /** @internal */ declare captionText: string;
  /** @internal */ declare captionChoices: readonly WarVideoCaptionChoice[];
  /** @internal */ declare textChapters: readonly WarVideoChapter[];

  /** @internal True once the viewer or the page asked for the media. */
  isRequested = false;

  constructor() {
    super();
    Object.assign(this, {
      src: '',
      sources: [],
      poster: '',
      preload: 'metadata',
      autoplay: false,
      muted: false,
      loop: false,
      volume: 1,
      playbackRate: 1,
      playbackRates: DEFAULT_PLAYBACK_RATES,
      startTime: 0,
      endTime: 0,
      crossOrigin: '',
      label: '',
      tracks: [],
      chapters: [],
      captionLanguage: '',
      hideControls: false,
      persistControls: false,
      controlsTimeout: 2500,
      seekStep: 5,
      disableShortcuts: false,
      adapter: null,
      state: 'idle',
      errorKind: '',
      hasControlsFailed: false,
      isBuffering: false,
      isIdle: false,
      isAutoMuted: false,
      isBlocked: false,
      announcement: '',
      clock: '',
      captionText: '',
      captionChoices: [],
      textChapters: [],
    });
  }

  /** The `<video>` inside the player, once it has rendered. */
  get media(): HTMLVideoElement | null {
    return this.renderRoot?.querySelector('video') ?? null;
  }

  /** @internal The locale of the nearest `lang` or of the configuration. */
  get textLocale(): string {
    return resolveLocale(
      WarUIConfig.get().locale,
      closestAttribute(this, 'lang'),
    );
  }

  /** @internal A built-in text in the current locale. */
  getText(key: string, values: Record<string, string> = {}): string {
    return lookupMessage(key, this.textLocale, values);
  }

  /** @internal Tells screen readers about something the viewer did. */
  emitAnnouncement(message: string): void {
    this.announcement = message;
  }

  /** @internal Dispatches a player event from the feature modules. */
  emitPlayerEvent<T>(name: string, detail: T): boolean {
    return this.emit(name, detail);
  }
}
