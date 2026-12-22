/** `autoplay`: starting on its own, muted if the browser asks for it. */
import { html, nothing } from 'lit';
import type { WarVideoPlayer } from '../war-video-player.js';

/** Tells the page that autoplay did not happen. */
function emitBlocked(host: WarVideoPlayer, error: unknown): void {
  if ((error as Error).name === 'NotAllowedError')
    host.emitPlayerEvent('autoplay-blocked', {});
}

/** Starts on its own, muting first if the browser asks for it. */
export async function handleAutoplay(host: WarVideoPlayer): Promise<void> {
  const view = host.ownerDocument.defaultView;
  if (view?.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  const video = host.media!;
  video.muted = host.muted;
  try {
    await host.play();
  } catch (error) {
    if ((error as Error).name !== 'NotAllowedError' || host.muted)
      return emitBlocked(host, error);
    host.muted = video.muted = true;
    host.isAutoMuted = true;
    try {
      await host.play();
      host.emitAnnouncement(host.getText('videoMutedStart'));
    } catch (again) {
      host.isAutoMuted = false;
      host.muted = video.muted = false;
      emitBlocked(host, again);
    }
  }
}

/** Renders the button that gives sound back after a muted autoplay. */
export function render(host: WarVideoPlayer): unknown {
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
