import type { WarSignaturePadStroke } from '../signature-model.js';

type ImageType = 'image/png' | 'image/jpeg' | 'image/svg+xml';

/** Turns SVG markup into a data URL, rasterized for PNG and JPEG. */
export async function formatDataUrl(
  pad: HTMLElement,
  markup: string,
  type: ImageType,
  quality?: number,
): Promise<string> {
  const source = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
  if (type === 'image/svg+xml') return source;
  const view = pad.ownerDocument.defaultView!;
  const image = new view.Image();
  image.src = source;
  await image.decode();
  const canvas = pad.ownerDocument.createElement('canvas');
  canvas.width = image.width;
  canvas.height = image.height;
  canvas.getContext('2d')?.drawImage(image, 0, 0);
  return canvas.toDataURL(type, quality);
}

/** The picture of a data URL as a blob. */
export function parseBlob(url: string, type: ImageType): Blob {
  const comma = url.indexOf(',');
  const data = url.slice(comma + 1);
  const bytes = url.slice(0, comma).includes('base64')
    ? Uint8Array.from(atob(data), (c) => c.charCodeAt(0))
    : new TextEncoder().encode(decodeURIComponent(data));
  return new Blob([bytes], { type });
}

/** Timing, device and a SHA-256 of the strokes. */
export async function computeMetadata(
  strokes: readonly WarSignaturePadStroke[],
  pointerType: string,
) {
  const bytes = new TextEncoder().encode(JSON.stringify(strokes));
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return {
    strokes: strokes.length,
    duration: strokes.reduce((n, s) => n + (s.points.at(-1)?.[3] ?? 0), 0),
    pointerType,
    hash: [...new Uint8Array(digest)]
      .map((b) => b.toString(16).padStart(2, '0'))
      .join(''),
  };
}

/** Saves a data URL as a file. */
export function handleDownload(doc: Document, url: string, name: string): void {
  const link = doc.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
}
