import {
  sniffFormat,
  readExif,
  pixelText,
  type WarImageMetadata,
} from './image-tools.js';
import { histogram } from './compare-tools.js';
import type { ImageComparerHost } from './image-comparer-host.js';

/** The pixels of an image, drawn at the given size. */
export async function loadPixelData(
  host: ImageComparerHost,
  src: string,
  width: number,
  height: number,
) {
  const view = host.ownerDocument.defaultView!;
  const image = new view.Image();
  image.crossOrigin = 'anonymous';
  image.src = src;
  await image.decode();
  const canvas = host.ownerDocument.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d', { willReadFrequently: true })!;
  context.drawImage(image, 0, 0, width, height);
  return context.getImageData(0, 0, width, height).data;
}

/** What the file says about itself, read here: size, format, camera, date. */
export async function loadMetadata(
  host: ImageComparerHost,
  side: 'before' | 'after',
): Promise<WarImageMetadata> {
  const src = side === 'before' ? host.beforeSrc : host.afterSrc;
  const meta: WarImageMetadata = {};
  try {
    const response = await fetch(src);
    const buffer = await response.arrayBuffer();
    meta.bytes = buffer.byteLength;
    meta.format =
      sniffFormat(new Uint8Array(buffer)) ??
      response.headers.get('content-type') ??
      undefined;
    Object.assign(meta, readExif(buffer));
  } catch {
    // Not every source can be read as data; the picture still gives its size.
  }
  const Img = host.ownerDocument.defaultView?.Image;
  if (Img) {
    const size = await new Promise<{ width: number; height: number } | null>(
      (resolve) => {
        const image = new Img();
        image.onload = () =>
          resolve({ width: image.naturalWidth, height: image.naturalHeight });
        image.onerror = () => resolve(null);
        image.src = src;
      },
    );
    if (size) Object.assign(meta, size);
  }
  return meta;
}

/** Counts of brightness of one side in `bins` steps. */
export async function computeHistogram(
  host: ImageComparerHost,
  side: 'before' | 'after',
  bins: number,
): Promise<number[]> {
  const data = await host.loadPixels(
    side === 'before' ? host.beforeSrc : host.afterSrc,
    100,
    63,
  );
  return histogram(data, bins);
}

/** Colour of both images at a point given as fractions (0 to 1) of the picture. */
export async function loadColorSample(
  host: ImageComparerHost,
  x: number,
  y: number,
): Promise<{ before: string; after: string } | null> {
  try {
    const [a, b] = await Promise.all([
      host.loadPixels(host.beforeSrc, 200, 125),
      host.loadPixels(host.afterSrc, 200, 125),
    ]);
    const i =
      (Math.min(124, Math.floor(y * 125)) * 200 +
        Math.min(199, Math.floor(x * 200))) *
      4;
    return {
      before: pixelText(a.slice(i, i + 4)).hex,
      after: pixelText(b.slice(i, i + 4)).hex,
    };
  } catch {
    return null;
  }
}
