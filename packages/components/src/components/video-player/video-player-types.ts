/** One candidate file; the browser takes the first one it can play. */
export interface WarVideoSource {
  src: string;
  /** MIME type, with codecs if you know them: `video/webm; codecs="vp9,opus"`. */
  type?: string;
  /** Media query that the source needs, such as `(min-width: 800px)`. */
  media?: string;
}

/** A WebVTT text track. */
export interface WarVideoTrack {
  src: string;
  srclang?: string;
  label?: string;
  /** `subtitles` unless set. */
  kind?: 'captions' | 'subtitles' | 'chapters' | 'descriptions';
  /** Shown (or used) without the viewer choosing it. */
  default?: boolean;
}

export interface WarVideoChapter {
  title: string;
  /** Seconds in the media. */
  startTime: number;
  endTime?: number;
}

/**
 * Connects a streaming library (HLS, DASH) that your page supplies. WarUI ships
 * and imports none.
 */
export interface WarVideoAdapter {
  /**
   * True when the adapter should play this source. Return false to leave it to
   * the browser, for example when `video.canPlayType(source.type)` is enough.
   */
  canPlay(source: WarVideoSource, video: HTMLVideoElement): boolean;
  /**
   * Attaches the library to the video. Return a function that detaches it; it
   * runs when the source changes, on retry and when the player leaves the page.
   */
  attach(
    video: HTMLVideoElement,
    source: WarVideoSource,
    context: WarVideoAdapterContext,
  ): void | (() => void) | Promise<void | (() => void)>;
}

export interface WarVideoAdapterContext {
  /** Aborted when this attachment is no longer wanted. */
  signal: AbortSignal;
  /** Shows the error state with Retry. */
  fail(kind?: WarVideoErrorKind): void;
}

export type WarVideoErrorKind = 'aborted' | 'network' | 'decode' | 'source';

export interface WarVideoErrorDetail {
  kind: WarVideoErrorKind;
  /** `MediaError.code`, or 0 when the browser gave none. */
  code: number;
  message: string;
}

export type WarVideoState =
  'idle' | 'loading' | 'playing' | 'paused' | 'ended' | 'error';

/** A caption language the viewer can choose. */
export interface WarVideoCaptionChoice {
  language: string;
  label: string;
}

export interface WarVideoTimeDetail {
  currentTime: number;
  duration: number;
}
