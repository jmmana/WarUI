/** The error and blocked messages: loaded once playing has failed. */
import { html, nothing, type TemplateResult } from 'lit';
import { getErrorText } from '../video-player-media.js';
import type { VideoPlayerBase } from '../video-player-base.js';
import type { WarVideoPlayer } from '../war-video-player.js';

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

/** Renders the error, or the note that the browser refused to play. */
export function render(host: WarVideoPlayer): unknown {
  if (host.state === 'error') return renderFailure(host);
  return host.isBlocked
    ? html`<span class="panel">${host.getText('videoBlocked')}</span>`
    : nothing;
}

/** The browser refused to play: say so, or show the error. */
export function handleRefusal(host: VideoPlayerBase, error: unknown): void {
  const name = (error as { name?: string }).name;
  if (name === 'AbortError') return;
  if (name === 'NotAllowedError') {
    host.state = 'idle';
    host.isBlocked = true;
  } else if (name === 'NotSupportedError' && host.state !== 'error') {
    host.state = 'error';
    host.errorKind = 'source';
  }
}
