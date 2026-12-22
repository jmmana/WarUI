/** Renders a state at full size and encodes it, within the limits asked for. */
import {
  cropRegion,
  fitSize,
} from '@warlockcode/warui-core/image-editor/geometry';
import type {
  EditSize,
  ImageEditState,
} from '@warlockcode/warui-core/image-editor/state';
import {
  ANNOTATION_COLORS,
  safeColor,
} from '@warlockcode/warui-core/image-editor/state';
import type { WarImageEditorExportOptions } from './image-editor-types.js';
import { createCanvas, renderImage, type AnyCanvas } from './image-render.js';

export interface ExportJob {
  size: EditSize;
  state: ImageEditState;
  options: WarImageEditorExportOptions;
  maxPixels: number;
}

export interface Encoded {
  blob: Blob;
  width: number;
  height: number;
}

/** The file of a canvas; browsers without the type answer with PNG. */
function createFile(
  canvas: AnyCanvas,
  type: string,
  quality: number,
): Promise<Blob> {
  if ('convertToBlob' in canvas) return canvas.convertToBlob({ type, quality });
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Encoding failed.'))),
      type,
      quality,
    ),
  );
}

/** The best quality whose file fits, or the smallest one tried. */
async function createFileWithin(
  canvas: AnyCanvas,
  type: string,
  quality: number,
  maxBytes: number,
): Promise<Blob> {
  let blob = await createFile(canvas, type, quality);
  if (blob.size <= maxBytes || type === 'image/png') return blob;
  let low = 0.3;
  let high = quality;
  let best = await createFile(canvas, type, low);
  if (best.size > maxBytes) return best;
  for (let step = 0; step < 5; step++) {
    const middle = (low + high) / 2;
    blob = await createFile(canvas, type, middle);
    if (blob.size <= maxBytes) [low, best] = [middle, blob];
    else high = middle;
  }
  return best;
}

/** Renders and encodes; the output has only pixels, no metadata. */
export async function createExport(
  source: CanvasImageSource,
  job: ExportJob,
): Promise<Encoded> {
  const { size, state, options, maxPixels } = job;
  const type = options.type ?? 'image/png';
  const quality = Math.min(1, Math.max(0, options.quality ?? 0.92));
  const maxBytes = options.maxBytes || Infinity;
  const region = cropRegion(size, state);
  let target = fitSize(
    state.resize ?? region,
    options.maxWidth || Infinity,
    options.maxHeight || Infinity,
    maxPixels,
  );
  for (let attempt = 0; attempt < 6; attempt++) {
    const canvas = createCanvas(target.width, target.height);
    renderImage(canvas, {
      source,
      size,
      state,
      region,
      ...target,
      background:
        type === 'image/jpeg'
          ? safeColor(options.background, ANNOTATION_COLORS.paper)
          : undefined,
    });
    const blob = await createFileWithin(canvas, type, quality, maxBytes);
    if (blob.size <= maxBytes) return { blob, ...target };
    const shrink = Math.sqrt(maxBytes / blob.size) * 0.9;
    target = fitSize(target, target.width * shrink);
  }
  throw new Error('The image cannot be made that small.');
}
