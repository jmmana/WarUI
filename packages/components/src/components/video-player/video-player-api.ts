/** The methods and read-only state that follow `HTMLMediaElement`. */
import { loadFeature } from '../../base/features.js';
import { VideoPlayerBase } from './video-player-base.js';
import {
  applyDetach,
  getMediaLink,
  syncSources,
} from './video-player-media.js';
import type { WarVideoState } from './video-player-types.js';

export abstract class VideoPlayerApi extends VideoPlayerBase {
  /** Position in seconds; can be set before the video has loaded. */
  get currentTime(): number {
    const video = this.media;
    const pending = getMediaLink(this).pendingTime;
    return pending ?? video?.currentTime ?? 0;
  }

  set currentTime(value: number) {
    this.seek(value);
  }

  /** Length in seconds; `NaN` until known, `Infinity` for a live stream. */
  get duration(): number {
    return this.media?.duration ?? NaN;
  }

  get paused(): boolean {
    return this.media?.paused ?? true;
  }

  get ended(): boolean {
    return this.state === 'ended';
  }

  get buffered(): TimeRanges | null {
    return this.media?.buffered ?? null;
  }

  get readyState(): number {
    return this.media?.readyState ?? 0;
  }

  get currentSrc(): string {
    return this.media?.currentSrc ?? '';
  }

  get error(): MediaError | null {
    return this.media?.error ?? null;
  }

  get videoWidth(): number {
    return this.media?.videoWidth ?? 0;
  }

  get videoHeight(): number {
    return this.media?.videoHeight ?? 0;
  }

  /** `idle`, `loading`, `playing`, `paused`, `ended` or `error`. */
  get playerState(): WarVideoState {
    return this.state;
  }

  /** Starts or resumes; rejects like `HTMLMediaElement.play()`. */
  async play(): Promise<void> {
    if (!this.hasUpdated) await this.updateComplete;
    this.isRequested = true;
    if (this.state === 'error') return this.retry();
    const ready = syncSources(this);
    if (this.adapter) await ready;
    const video = this.media!;
    const isPastClip = this.endTime > 0 && video.currentTime >= this.endTime;
    if (isPastClip || (this.state === 'ended' && video.ended))
      video.currentTime = this.startTime;
    this.isBlocked = false;
    if (this.state !== 'playing') this.state = 'loading';
    try {
      await video.play();
    } catch (error) {
      this.#handleRefusal(error);
      throw error;
    }
  }

  pause(): void {
    this.media?.pause();
  }

  /** Plays when paused or ended, else pauses. */
  togglePlay(): void {
    if (this.paused || this.state === 'ended') void this.play().catch(() => {});
    else this.pause();
  }

  /** Moves to a position, kept inside the clip. */
  seek(time: number): void {
    if (!Number.isFinite(time)) return;
    const video = this.media;
    const end = this.endTime > 0 ? this.endTime : video?.duration || Infinity;
    const target = Math.min(Math.max(time, this.startTime), end);
    if (!video || video.readyState === 0) {
      getMediaLink(this).pendingTime = target;
      return;
    }
    if (this.state === 'ended' && target < end) this.state = 'paused';
    video.currentTime = target;
  }

  /** Loads the sources again from the start. */
  load(): void {
    this.isRequested = true;
    this.errorKind = '';
    this.isBuffering = false;
    this.state = 'idle';
    applyDetach(this);
    void syncSources(this);
  }

  canPlayType(type: string): CanPlayTypeResult {
    return this.media?.canPlayType(type) ?? '';
  }

  /** Loads again and goes on from where it failed. */
  async retry(): Promise<void> {
    const at = this.media?.currentTime ?? 0;
    this.load();
    getMediaLink(this).resumeTime = at || null;
    await this.play().catch(() => {});
  }

  /** Enters or leaves full screen (the player, or the video on iPhone). */
  async toggleFullscreen(): Promise<void> {
    const root = this.getRootNode() as Document | ShadowRoot;
    if (root.fullscreenElement === this)
      return this.ownerDocument.exitFullscreen();
    if (this.requestFullscreen) return this.requestFullscreen();
    const video: (HTMLVideoElement & { webkitEnterFullscreen?(): void }) | null =
      this.media;
    video?.webkitEnterFullscreen?.();
  }

  /** Enters or leaves picture-in-picture, where the browser has it. */
  async togglePictureInPicture(): Promise<void> {
    const video = this.media;
    if (!video?.requestPictureInPicture) return;
    const root = this.shadowRoot as ShadowRoot & {
      pictureInPictureElement?: Element | null;
    };
    if (root.pictureInPictureElement === video)
      return this.ownerDocument.exitPictureInPicture();
    await video.requestPictureInPicture().catch(() => {});
  }

  /** Turns the captions on (last or first language) or off. */
  async toggleCaptions(): Promise<void> {
    const feature = await loadFeature<typeof import('./features/captions.js')>(
      this,
      'captions',
    );
    feature?.toggleCaptionTrack(this);
  }

  /** The browser refused to play: say so, or show the error. */
  #handleRefusal(error: unknown): void {
    const name = (error as { name?: string }).name;
    if (name === 'AbortError') return;
    if (name === 'NotAllowedError') {
      this.state = 'idle';
      this.isBlocked = true;
    } else if (name === 'NotSupportedError' && this.state !== 'error') {
      this.state = 'error';
      this.errorKind = 'source';
    }
  }
}
