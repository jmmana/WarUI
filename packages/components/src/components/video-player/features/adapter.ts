/** Hands a source to the adapter of the page (HLS, DASH and the like). */
import type { VideoPlayerBase } from '../video-player-base.js';
import { getMediaLink, handleMediaFailure } from '../video-player-media.js';
import type { WarVideoSource } from '../video-player-types.js';

/** Attaches the first source the adapter takes; false when it takes none. */
export async function applyAdapter(
  host: VideoPlayerBase,
  video: HTMLVideoElement,
  sources: readonly WarVideoSource[],
): Promise<boolean> {
  const adapter = host.adapter;
  const source = sources.find((item) => adapter?.canPlay(item, video));
  if (!adapter || !source) return false;
  const { signal } = getMediaLink(host).abort;
  try {
    const detach = await adapter.attach(video, source, {
      signal,
      fail: (kind = 'network') => {
        if (!signal.aborted) handleMediaFailure(host, kind);
      },
    });
    if (typeof detach !== 'function') return true;
    if (signal.aborted) detach();
    else signal.addEventListener('abort', () => detach(), { once: true });
  } catch {
    if (!signal.aborted) handleMediaFailure(host, 'source');
  }
  return true;
}
