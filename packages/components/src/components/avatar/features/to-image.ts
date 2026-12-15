/** Canvas export of the avatar (loaded on first `toImage()` call). */
import type { WarAvatar } from '../war-avatar.js';

export async function renderImage(host: WarAvatar, dimension: number): Promise<Blob> {
      const canvas = host.ownerDocument.createElement('canvas');
  canvas.width = dimension;
  canvas.height = dimension;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas rendering is unavailable');
  const frame = host.shadowRoot?.querySelector<HTMLElement>('[part~="frame"]');
  const face = host.shadowRoot?.querySelector<HTMLElement>('[part~="base"]');
  const computed = host.ownerDocument.defaultView?.getComputedStyle(face ?? frame ?? host);
  if (host.shape === 'circle') {
    context.beginPath();
    context.arc(dimension / 2, dimension / 2, dimension / 2, 0, Math.PI * 2);
    context.clip();
  } else if (host.shape === 'rounded' && typeof context.roundRect === 'function') {
    context.beginPath();
    context.roundRect(0, 0, dimension, dimension, dimension * 0.18);
    context.clip();
  }
  const image = host.shadowRoot?.querySelector<HTMLImageElement>('[part~="image"]');
  if (image?.complete && image.naturalWidth > 0) {
    context.drawImage(image, 0, 0, dimension, dimension);
  } else {
    const initials = host.shadowRoot?.querySelector<HTMLElement>('[part~="initials"]')?.textContent?.trim();
    context.fillStyle = computed?.backgroundColor || 'Canvas';
    context.fillRect(0, 0, dimension, dimension);
    if (initials) {
      context.fillStyle = computed?.color || 'CanvasText';
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.font = `600 ${Math.round(dimension * 0.38)}px sans-serif`;
      context.fillText(initials, dimension / 2, dimension / 2);
    }
  }
  if (host.ring) {
    context.beginPath();
    context.arc(dimension / 2, dimension / 2, dimension / 2 - 1, 0, Math.PI * 2);
    context.strokeStyle = computed?.borderTopColor || 'currentColor';
    context.lineWidth = Math.max(1, dimension * 0.04);
    context.stroke();
  }
  return await new Promise<Blob>((resolve, reject) => {
    try {
      canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('Avatar image export failed')));
    } catch (error) {
      reject(error instanceof Error ? error : new Error('Avatar image export failed'));
    }
  });
}
