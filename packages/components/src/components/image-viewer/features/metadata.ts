import { type WarImageMetadata, sniffFormat, readExif, averageHash, pickMetadata } from '../image-tools.js';
import { getSimilarGroups } from '../similar-groups.js';
import { getCropRect } from '../crop-rect.js';
import type { ImageViewerHost } from '../image-viewer-host.js';

/** The protected helpers of the element that the metadata tools use. */
type Toolkit = {
  send(name: string, detail: unknown): void;
  speak(message: string, mode?: string): void;
};

/** Returns the host typed with its protected helpers. */
function getToolkit(host: ImageViewerHost): Toolkit {
  return host as unknown as Toolkit;
}

/** Shows the `metadataFields` of the current picture, unless it changed while reading. */
export async function renderMetadata(host: ImageViewerHost): Promise<void> {
  const src = host.current?.src;
  if (!src || !host.metadataFields) return;
  host.metadataFor = src;
  const meta = await host.readMetadata(src);
  if (host.metadataFor !== src) return;
  host.metadata = pickMetadata(
    meta,
    host.metadataFields.split(/[\s,]+/).filter(Boolean),
    host.hidePrivate,
  );
}

/** Reads what the file says about itself, locally. */
export async function loadImageMetadata(host: ImageViewerHost, src = host.current?.src): Promise<WarImageMetadata> {
  if (!src) return {};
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
    // Some sources cannot be read as data; the picture itself still gives its size.
  }
  const size = await measureImage(host, src);
  if (size) {
    meta.width = size.width;
    meta.height = size.height;
  }
  return meta;
}



function measureImage(
  host: ImageViewerHost,
  src: string,
): Promise<{ width: number; height: number } | null> {
  const Img = host.ownerDocument.defaultView?.Image;
  if (!Img) return Promise.resolve(null);
  return new Promise((resolve) => {
    const image = new Img();
    image.onload = () =>
      resolve({ width: image.naturalWidth, height: image.naturalHeight });
    image.onerror = () => resolve(null);
    image.src = src;
  });
}



async function getImagePixels(
  host: ImageViewerHost,
  src: string,
  size = 8,
): Promise<Uint8ClampedArray | null> {
  const doc = host.ownerDocument;
  const image = doc.createElement('img');
  image.crossOrigin = 'anonymous';
  const loaded = new Promise<boolean>((resolve) => {
    image.onload = () => resolve(true);
    image.onerror = () => resolve(false);
  });
  image.src = src;
  if (!(await loaded)) return null;
  const canvas = doc.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) return null;
  context.drawImage(image, 0, 0, size, size);
  try {
    return context.getImageData(0, 0, size, size).data;
  } catch {
    return null;
  }
}



/**
 * Finds exact and near duplicates among the images, locally. `threshold` is
 * the share of equal hash bits (0 to 1). Images are read in steps of `step`
 * so the page stays responsive; `war-progress` reports each step.
 */
export async function computeDuplicates(
  host: ImageViewerHost,
  options: { threshold?: number; step?: number } = {},
): Promise<string[][]> {
  const { threshold = 0.95, step = 4 } = options;
  const list = host.shown;
  const hashes: string[] = [];
  const known: number[] = [];
  for (let i = 0; i < list.length; i++) {
    const data = await getImagePixels(host, list[i]!.src);
    if (data) {
      hashes.push(averageHash(data));
      known.push(i);
    }
    if ((i + 1) % step === 0 || i === list.length - 1) {
      getToolkit(host).send('progress', { done: i + 1, total: list.length });
      getToolkit(host).speak(
        host.text('viewerProgress', { done: i + 1, total: list.length }),
        'minimal',
      );
      await new Promise((resolve) => setTimeout(resolve, 0));
    }
  }
  const groups = getSimilarGroups(hashes, threshold).map((g) =>
    g.map((at) => list[known[at]!]!.src),
  );
  host.duplicateGroups = groups;
  getToolkit(host).send('duplicates', { groups });
  return groups;
}



/**
 * Straightens and crops the shown image into a new picture. The original
 * is not touched; the result is a PNG made in the browser.
 */
export async function createEditedImage(
  host: ImageViewerHost,
  options: { ratio?: string | number; angle?: number } = {},
): Promise<{
  blob: Blob;
  url: string;
  width: number;
  height: number;
} | null> {
  const src = host.current?.src;
  if (!src || host.permissions?.edit === false) return null;
  const doc = host.ownerDocument;
  const image = doc.createElement('img');
  image.crossOrigin = 'anonymous';
  const loaded = new Promise<boolean>((resolve) => {
    image.onload = () => resolve(true);
    image.onerror = () => resolve(false);
  });
  image.src = src;
  if (!(await loaded)) return null;
  const angle = ((options.angle ?? host.straighten) * Math.PI) / 180;
  const crop = getCropRect(
    image.naturalWidth,
    image.naturalHeight,
    options.ratio ?? host.cropRatio,
  );
  const canvas = doc.createElement('canvas');
  canvas.width = crop.width;
  canvas.height = crop.height;
  const context = canvas.getContext('2d');
  if (!context) return null;
  context.translate(crop.width / 2, crop.height / 2);
  context.rotate(angle);
  context.drawImage(
    image,
    -(crop.x + crop.width / 2),
    -(crop.y + crop.height / 2),
  );
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/png'),
  );
  if (!blob) return null;
  const url = URL.createObjectURL(blob);
  if (host.edited) URL.revokeObjectURL(host.edited.url);
  host.edited = { url, width: crop.width, height: crop.height };
  getToolkit(host).send('edit', { src, width: crop.width, height: crop.height, url });
  return { blob, url, width: crop.width, height: crop.height };
}


