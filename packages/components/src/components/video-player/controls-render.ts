/** The control bar under the video. */
import { html, nothing, type TemplateResult } from 'lit';
import { formatMediaTime } from '../../controllers/media-time.js';
import {
  getTimeline,
  renderTimeline,
  type Timeline,
} from './controls-timeline.js';
import { renderVideoIcon } from './video-player-icons.js';
import { setCaptionTrack } from './features/captions.js';
import type { ControlsController } from './controls-controller.js';
import type { WarVideoPlayer } from './war-video-player.js';

type Icon = Parameters<typeof renderVideoIcon>[0];

/** Renders one icon button. */
function renderButton(
  part: string,
  label: string,
  icon: Icon,
  handle: () => void,
  pressed: boolean | typeof nothing = nothing,
): TemplateResult {
  return html`<button
    type="button"
    class="control ${part}"
    part=${part}
    aria-label=${label}
    title=${label}
    aria-pressed=${pressed}
    @click=${handle}
  >
    ${renderVideoIcon(icon)}
  </button>`;
}

/** Renders the mute button and the volume slider. */
function renderVolume(host: WarVideoPlayer): TemplateResult {
  const level = host.muted ? 0 : host.volume;
  const label = host.getText(host.muted ? 'videoUnmute' : 'videoMute');
  return html`${renderButton(
      'mute-button',
      label,
      level ? 'volume' : 'muted',
      () => {
        host.muted = !host.muted;
      },
    )}
    <input
      class="volume"
      part="volume"
      type="range"
      dir="ltr"
      min="0"
      max="1"
      step="0.05"
      .value=${String(level)}
      aria-label=${host.getText('videoVolume')}
      aria-valuetext="${Math.round(level * 100)}%"
      @input=${(event: Event) => {
        host.volume = Number((event.target as HTMLInputElement).value);
        host.muted = false;
      }}
    />`;
}

/** Renders the current time and the length, or the live badge. */
function renderTime(host: WarVideoPlayer, line: Timeline): TemplateResult {
  if (host.duration === Infinity)
    return html`<span class="time live" part="time"
      >${host.getText('videoLive')}</span
    >`;
  const format = (value: number) => formatMediaTime(value, host.textLocale);
  return html`<span class="time" part="time" dir="ltr"
    >${format(line.at)} / ${format(line.length)}</span
  >`;
}

/** Renders the speed menu. */
function renderSpeed(host: WarVideoPlayer): unknown {
  if (!host.playbackRates.length) return nothing;
  return html`<select
    class="control speed"
    part="speed"
    aria-label=${host.getText('videoSpeed')}
    title=${host.getText('videoSpeed')}
    @change=${(event: Event) => {
      host.playbackRate = Number((event.target as HTMLSelectElement).value);
    }}
  >
    ${host.playbackRates.map(
      (rate) =>
        html`<option value=${rate} .selected=${rate === host.playbackRate}>
          ${rate}x
        </option>`,
    )}
  </select>`;
}

/** Renders the captions button and, with several languages, their menu. */
function renderCaptionControls(host: WarVideoPlayer): unknown {
  const choices = host.captionChoices;
  if (!choices.length) return nothing;
  const button = renderButton(
    'captions-button',
    host.getText('videoCaptions'),
    'captions',
    () => void host.toggleCaptions(),
    !!host.captionLanguage,
  );
  if (choices.length < 2) return button;
  return html`${button}<select
      class="control language"
      part="captions-menu"
      aria-label=${host.getText('videoCaptionLanguage')}
      @change=${(event: Event) =>
        setCaptionTrack(host, (event.target as HTMLSelectElement).value)}
    >
      <option value="" .selected=${!host.captionLanguage}>
        ${host.getText('videoCaptionsOff')}
      </option>
      ${choices.map(
        (choice) =>
          html`<option
            value=${choice.language}
            .selected=${choice.language === host.captionLanguage}
          >
            ${choice.label}
          </option>`,
      )}
    </select>`;
}

/** Renders picture-in-picture and full screen, where the browser has them. */
function renderScreenButtons(host: WarVideoPlayer): TemplateResult {
  const document = host.ownerDocument;
  const root = host.getRootNode() as Document | ShadowRoot;
  const isFull = root.fullscreenElement === host;
  const label = host.getText(
    isFull ? 'videoExitFullscreen' : 'videoFullscreen',
  );
  return html`${
    document.pictureInPictureEnabled
      ? renderButton(
          'pip-button',
          host.getText('videoPictureInPicture'),
          'pip',
          () => void host.togglePictureInPicture(),
        )
      : nothing
  }
  ${renderButton(
    'fullscreen-button',
    label,
    isFull ? 'exit' : 'full',
    () => void host.toggleFullscreen(),
  )}`;
}

/** Renders the whole control bar. */
export function renderControlBar(
  controller: ControlsController,
): TemplateResult {
  const { host } = controller;
  const line = getTimeline(host);
  const isPlaying = host.state === 'playing' || host.state === 'loading';
  const playLabel = host.getText(
    isPlaying
      ? 'videoPause'
      : host.state === 'ended'
        ? 'videoReplay'
        : 'videoPlay',
  );
  const icon = isPlaying ? 'pause' : host.state === 'ended' ? 'replay' : 'play';
  return html`<div
    class="controls"
    part="controls"
    role="group"
    aria-label=${host.getText('videoControls')}
    @pointerenter=${(event: PointerEvent) =>
      controller.setOverBar(event.pointerType === 'mouse')}
    @pointerleave=${() => controller.setOverBar(false)}
  >
    <div class="progress">
      ${renderTimeline(controller, line)} ${renderTime(host, line)}
    </div>
    <div class="row">
      ${renderButton('play-button', playLabel, icon, () => host.togglePlay())}
      <slot name="controls-start"></slot>
      ${renderVolume(host)}
      <span class="spacer"></span>
      <slot name="controls-end"></slot>
      ${renderCaptionControls(host)} ${renderSpeed(host)}
      ${renderScreenButtons(host)}
    </div>
  </div>`;
}
