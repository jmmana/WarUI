import { html, nothing } from 'lit';
import { defineFeatures, loadFeature } from '../../base/features.js';
import { watchLocale } from '../../base/locale-watch.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { VideoPlayerApi } from './video-player-api.js';
import { DEFAULT_PLAYBACK_RATES } from './video-player-base.js';
import {
  applyDetach,
  getMediaLink,
  getSourceList,
  loadMediaListeners,
  syncSources,
} from './video-player-media.js';
import { renderOverlays } from './video-player-render.js';
import { videoPlayerStyles } from './video-player-styles.js';

export type * from './video-player-types.js';

/**
 * A video player with its own controls, captions, chapters and keyboard
 * shortcuts over a native `<video>`. HLS and DASH come through an `adapter`
 * that the page supplies. Spanish texts: `@warlockcode/warui/locales/es`.
 * @tag war-video-player
 *
 * @slot controls-start - Controls after the play button.
 * @slot controls-end - Controls before the captions button.
 * @csspart base - The frame around the video.
 * @csspart video - The `<video>` element.
 * @csspart big-play-button - Play or replay button in the middle.
 * @csspart spinner - Loading and buffering indicator.
 * @csspart error - Error message.
 * @csspart retry - Retry button.
 * @csspart unmute-button - Shown after a muted autoplay.
 * @csspart captions - Caption text.
 * @csspart controls - The control bar.
 * @csspart seek - The seek bar.
 * @csspart buffered - One buffered range.
 * @csspart played - The played part of the seek bar.
 * @csspart chapter - A chapter boundary on the seek bar.
 * @csspart preview - Time and chapter above the seek bar.
 * @csspart play-button - Play button of the control bar.
 * @csspart mute-button - Mute button.
 * @csspart volume - Volume slider.
 * @csspart time - Current time and duration.
 * @csspart speed - Speed menu.
 * @csspart captions-button - Captions button.
 * @csspart captions-menu - Caption language menu.
 * @csspart pip-button - Picture-in-picture button.
 * @csspart fullscreen-button - Full screen button.
 * @cssprop --war-video-accent - Played bar, sliders and big button.
 * @cssprop --war-video-bg - Behind the video.
 * @cssprop --war-video-controls-bg - Control bar, buttons and captions menu.
 * @cssprop --war-video-color - Text and icons.
 * @cssprop --war-video-radius - Corner radius.
 * @cssprop --war-video-aspect-ratio - Shape of the frame (default 16 / 9).
 * @cssprop --war-video-object-fit - How the video fills the frame.
 * @cssprop --war-video-caption-size - Size of the captions.
 * @fires war-play - Playback was asked to start.
 * @fires war-playing - Frames are running.
 * @fires war-pause - Playback paused.
 * @fires war-ended - The video or the clip reached its end.
 * @fires war-timeupdate - The position advanced.
 * @fires war-durationchange - The length became known or changed.
 * @fires war-loadedmetadata - Size and length are known.
 * @fires war-waiting - Waiting for data.
 * @fires war-canplay - Enough data to play.
 * @fires war-progress - More data arrived.
 * @fires war-seeking - A seek started.
 * @fires war-seeked - A seek finished.
 * @fires war-volumechange - Volume or mute changed.
 * @fires war-ratechange - The speed changed.
 * @fires {CustomEvent<WarVideoErrorDetail>} war-error - The video could not be played.
 * @fires war-autoplay-blocked - The browser refused to start on its own.
 * @fires {CustomEvent<{language: string}>} war-caption-change - The viewer chose captions.
 * @fires {CustomEvent<{chapter: WarVideoChapter | null}>} war-chapter-change - Another chapter began.
 */
export class WarVideoPlayer extends VideoPlayerApi {
  static override styles = [WarElement.styles, videoPlayerStyles];

  static override features = defineFeatures({
    controls: {
      props: {
        persistControls: false,
        controlsTimeout: 2500,
        seekStep: 5,
        playbackRates: DEFAULT_PLAYBACK_RATES,
        disableShortcuts: false,
      },
      load: () => import('./features/controls.js'),
    },
    captions: {
      props: { tracks: [], chapters: [], captionLanguage: '' },
      load: () => import('./features/captions.js'),
    },
    adapter: {
      props: { adapter: null },
      load: () => import('./features/adapter.js'),
    },
  });

  override connectedCallback(): void {
    super.connectedCallback();
    this.disposables.add(watchLocale(this, () => this.requestUpdate()));
    this.addEventListener('keydown', this.#handleKeydown);
    this.disposables.add(() => {
      this.removeEventListener('keydown', this.#handleKeydown);
      this.media?.pause();
      applyDetach(this);
    });
    // A value set before the element was defined hides the accessor.
    if (Object.hasOwn(this, 'currentTime')) {
      const self = this as { currentTime?: number };
      const value = self.currentTime!;
      delete self.currentTime;
      this.seek(value);
    }
    if (this.hasUpdated) void syncSources(this);
  }

  /** @internal Plays or replays from the big button and keeps the focus. */
  handleBigPlay(): void {
    this.renderRoot.querySelector<HTMLElement>('.frame')?.focus();
    this.togglePlay();
  }

  /** @internal Downloads the control bar; a failure offers Retry. */
  async loadControls(): Promise<void> {
    this.hasControlsFailed = false;
    if (!this.hideControls || !this.disableShortcuts)
      this.hasControlsFailed = !(await loadFeature(this, 'controls'));
  }

  /** Starts on its own, muting first if the browser asks for it. */
  async #handleAutoplay(): Promise<void> {
    const view = this.ownerDocument.defaultView;
    if (view?.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const video = this.media!;
    video.muted = this.muted;
    try {
      await this.play();
    } catch (error) {
      if ((error as Error).name !== 'NotAllowedError' || this.muted)
        return this.#emitBlocked(error);
      this.muted = video.muted = true;
      this.isAutoMuted = true;
      try {
        await this.play();
        this.emitAnnouncement(this.getText('videoMutedStart'));
      } catch (again) {
        this.isAutoMuted = false;
        this.muted = video.muted = false;
        this.#emitBlocked(again);
      }
    }
  }

  /** Tells the page that autoplay did not happen. */
  #emitBlocked(error: unknown): void {
    if ((error as Error).name === 'NotAllowedError')
      this.emit('autoplay-blocked', {});
  }

  /** Space and K work even before the control bar has arrived. */
  readonly #handleKeydown = (event: KeyboardEvent): void => {
    const controls =
      this.feature<typeof import('./features/controls.js')>('controls');
    if (event.defaultPrevented || this.disableShortcuts) return;
    if (controls) return controls.handleShortcutKey(this, event);
    const origin = event.composedPath()[0] as Element;
    const isPlayKey = event.key === ' ' || event.key === 'k';
    if (!isPlayKey || origin.closest?.('button, input, select, a')) return;
    event.preventDefault();
    this.togglePlay();
  };

  /** Copies the settings of the player to the video. */
  #syncSettings(video: HTMLVideoElement, changed: Map<string, unknown>): void {
    if (changed.has('volume'))
      video.volume = Math.min(1, Math.max(0, this.volume || 0));
    if (changed.has('muted')) video.muted = this.muted;
    if (changed.has('playbackRate') && this.playbackRate > 0) {
      video.defaultPlaybackRate = this.playbackRate;
      video.playbackRate = this.playbackRate;
    }
    // The native loop goes back to 0: a clip repeats from its own start.
    video.loop = this.loop && !(this.endTime > 0) && !(this.startTime > 0);
  }

  override firstUpdated(): void {
    loadMediaListeners(this);
    void this.loadControls();
  }

  override updated(changed: Map<string, unknown>): void {
    super.updated(changed);
    const video = this.media;
    if (!video) return;
    this.#syncSettings(video, changed);
    const isNewMedia = ['src', 'sources', 'adapter'].some((name) =>
      changed.has(name),
    );
    if (!isNewMedia && !changed.has('preload')) return;
    // A new file starts afresh: `preload="none"` holds it back again.
    if (isNewMedia && getMediaLink(this).key) {
      this.isRequested = false;
      this.isAutoMuted = false;
      this.errorKind = '';
      this.isBuffering = false;
      this.state = 'idle';
    }
    void syncSources(this);
    if (isNewMedia && this.autoplay && getSourceList(this).length)
      void this.#handleAutoplay();
  }

  override render() {
    return html`<div
      class="frame"
      part="base"
      role="region"
      tabindex="0"
      aria-label=${this.label || this.getText('videoPlayerLabel')}
      aria-describedby=${this.disableShortcuts ? nothing : 'keys'}
      data-state=${this.state}
      ?data-idle=${this.isIdle}
    >
      <video
        part="video"
        playsinline
        preload=${this.preload}
        poster=${this.poster || nothing}
        crossorigin=${this.crossOrigin || nothing}
        tabindex="-1"
      ></video>
      ${this.renderFeature('captions')} ${renderOverlays(this)}
      ${
        this.hideControls || this.state === 'error'
          ? nothing
          : this.renderFeature('controls')
      }
      <span class="sr-only" id="keys">${this.getText('videoShortcuts')}</span>
    </div>`;
  }
}

defineWarElement('video-player', WarVideoPlayer);

declare global {
  interface HTMLElementTagNameMap {
    'war-video-player': WarVideoPlayer;
  }
}
