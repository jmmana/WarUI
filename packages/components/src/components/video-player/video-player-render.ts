/** The parts drawn by the core: video, big button, spinner, error, status. */
import { html, nothing, type TemplateResult } from 'lit';
import { renderVideoIcon } from './video-player-icons.js';
import { getErrorText } from './video-player-media.js';
import type { WarVideoPlayer } from './war-video-player.js';

/** Renders the error message and its Retry button. */
function renderFailure(host: WarVideoPlayer): TemplateResult {
  return html`<div class="panel" part="error" role="alert">
    <p>${getErrorText(host, host.errorKind || 'source')}</p>
    <button
      type="button"
      class="pill"
      part="retry"
      @click=${() => host.retry()}
    >
      ${host.getText('videoRetry')}
    </button>
  </div>`;
}

/** Renders the big play or replay button, shown while nothing plays. */
function renderBigPlay(host: WarVideoPlayer): TemplateResult {
  const isEnded = host.state === 'ended';
  return html`<button
    type="button"
    class="big"
    part="big-play-button"
    aria-label=${host.getText(isEnded ? 'videoReplay' : 'videoPlay')}
    @click=${() => host.handleBigPlay()}
  >
    ${renderVideoIcon(isEnded ? 'replay' : 'play')}
  </button>`;
}

/** Renders what sits in the middle of the video. */
function renderCenter(host: WarVideoPlayer): unknown {
  if (host.state === 'error') return renderFailure(host);
  if (host.state === 'loading' || host.isBuffering)
    return html`<span class="spinner" part="spinner"></span>
      <span class="sr-only">${host.getText('videoLoading')}</span>`;
  if (host.state === 'playing') return nothing;
  // Paused midway, the control bar already has the play button.
  if (host.state === 'paused' && !host.hideControls) return nothing;
  return html`${renderBigPlay(host)}${
    host.isBlocked
      ? html`<span class="panel">${host.getText('videoBlocked')}</span>`
      : nothing
  }`;
}

/** Renders the button that gives sound back after a muted autoplay. */
function renderUnmute(host: WarVideoPlayer): unknown {
  if (!host.isAutoMuted || !host.muted) return nothing;
  return html`<button
    type="button"
    class="pill unmute"
    part="unmute-button"
    @click=${() => {
      host.muted = false;
    }}
  >
    ${host.getText('videoUnmute')}
  </button>`;
}

/** Renders the layers over the video. */
export function renderOverlays(host: WarVideoPlayer): TemplateResult {
  return html`<div class="center">${renderCenter(host)}</div>
    ${renderUnmute(host)}
    ${
      host.hasControlsFailed
        ? html`<div class="panel" role="alert" part="error">
            <p>${host.getText('videoErrorFeature')}</p>
            <button
              type="button"
              class="pill"
              @click=${() => host.loadControls()}
            >
              ${host.getText('videoRetry')}
            </button>
          </div>`
        : nothing
    }
    <span class="sr-only" role="status">${host.announcement}</span>`;
}
