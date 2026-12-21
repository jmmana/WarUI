import type { ImageViewerHost } from '../image-viewer-host.js';

/** Shares the shown image link with the share sheet, or copies it, and returns the link. */
export async function handleShare(host: ImageViewerHost): Promise<string> {
  const item = host.current;
  if (!item || !host.action('share')) return '';
  const url = new URL(item.src, host.ownerDocument.baseURI).href;
  const nav = host.ownerDocument.defaultView?.navigator;
  if (nav?.share) await nav.share({ url }).catch(() => {});
  else await nav?.clipboard?.writeText(url).catch(() => {});
  return url;
}

/** Enters or leaves fullscreen. */
export async function toggleFullscreen(host: ImageViewerHost): Promise<void> {
  const doc = host.ownerDocument;
  if (doc.fullscreenElement) await doc.exitFullscreen();
  else await host.requestFullscreen?.().catch(() => {});
}
