/** Opens an image from a file, a blob or an address, within the limits. */
import { fitSize } from '@warlockcode/warui-core/image-editor/geometry';
import type {
  WarImageEditorErrorCode,
  WarImageEditorSource,
} from './image-editor-types.js';
import { getContext2d, createCanvas } from './image-render.js';

export interface LoadedImage {
  image: CanvasImageSource;
  width: number;
  height: number;
}

export interface LoadLimits {
  crossOrigin: string;
  maxFileSize: number;
  maxPixels: number;
}

export class ImageLoadError extends Error {
  constructor(readonly code: WarImageEditorErrorCode) {
    super(code);
  }
}

/** An image element; the browser applies the EXIF orientation when drawing it. */
function loadElement(url: string, crossOrigin: string): Promise<LoadedImage> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    if (crossOrigin && crossOrigin !== 'none') image.crossOrigin = crossOrigin;
    image.onload = () =>
      resolve({
        image,
        width: image.naturalWidth,
        height: image.naturalHeight,
      });
    image.onerror = () => reject(new ImageLoadError('load'));
    image.src = url;
  });
}

/** Whether reading the pixels back is forbidden. */
function isTainted(image: CanvasImageSource): boolean {
  const context = getContext2d(createCanvas(1, 1));
  try {
    context.drawImage(image, 0, 0, 1, 1);
    context.getImageData(0, 0, 1, 1);
    return false;
  } catch {
    return true;
  }
}

/** Decodes a file, turned upright as its EXIF orientation says. */
async function loadBlob(blob: Blob): Promise<LoadedImage> {
  try {
    const image = await createImageBitmap(blob, {
      imageOrientation: 'from-image',
    });
    return { image, width: image.width, height: image.height };
  } catch {
    // SVG files, for one, only open through an image element.
    const url = URL.createObjectURL(blob);
    try {
      return await loadElement(url, '');
    } catch {
      throw new ImageLoadError('decode');
    } finally {
      URL.revokeObjectURL(url);
    }
  }
}

/** Reads a source and checks its limits. */
export async function loadImage(
  source: WarImageEditorSource,
  limits: LoadLimits,
): Promise<LoadedImage> {
  const isFile = typeof source !== 'string';
  if (isFile && source.size > limits.maxFileSize)
    throw new ImageLoadError('file-size');
  const loaded = isFile
    ? await loadBlob(source)
    : await loadElement(source, limits.crossOrigin);
  if (!loaded.width || !loaded.height) throw new ImageLoadError('decode');
  if (loaded.width * loaded.height > limits.maxPixels)
    throw new ImageLoadError('pixels');
  if (!isFile && isTainted(loaded.image)) throw new ImageLoadError('tainted');
  return loaded;
}

/** A smaller copy to edit on screen, so that large photos stay quick. */
export function createPreview(
  loaded: LoadedImage,
  longest: number,
): [CanvasImageSource, number] {
  const size = fitSize(loaded, longest, longest);
  if (size.width === loaded.width) return [loaded.image, 1];
  const canvas = createCanvas(size.width, size.height);
  const context = getContext2d(canvas);
  context.imageSmoothingQuality = 'high';
  context.drawImage(loaded.image, 0, 0, size.width, size.height);
  return [canvas, size.width / loaded.width];
}
