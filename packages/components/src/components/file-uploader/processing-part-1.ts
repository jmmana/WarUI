
import { stripMetadata } from './processing-part-2.js';
/** Client-side processing of WarFileUploader: images, metadata, compression. */

export interface WarFileUploaderCrop {
  /** Fractions of the source, from 0 to 1. */
  x: number;
  y: number;
  width: number;
  height: number;
}


export interface WarFileUploaderImageOps {
  maxWidth?: number;
  maxHeight?: number;
  /** Clockwise degrees: 0, 90, 180 or 270. */
  rotate?: number;
  crop?: WarFileUploaderCrop;
  /** Percentages; 100 leaves the picture as it is. */
  brightness?: number;
  contrast?: number;
  saturation?: number;
  grayscale?: number;
  /** Target MIME type, e.g. `image/webp`. */
  type?: string;
  /** 0 to 1, for lossy types. */
  quality?: number;
}


export interface WarFileUploaderProcessing extends WarFileUploaderImageOps {
  /** Removes EXIF, GPS and text blocks of JPEG and PNG without re-encoding. */
  stripMetadata?: boolean;
  /** Gzips files that are not images, audio, video or archives. */
  gzip?: boolean;
  /** Draws images in a web worker when the browser can. */
  worker?: boolean;
}


export type WarFileUploaderImageRenderer = (
  blob: Blob,
  ops: WarFileUploaderImageOps,
) => Promise<Blob>;


/** Self-contained on purpose: its source also runs inside the worker. */
export async function renderImage(
  blob: Blob,
  ops: WarFileUploaderImageOps,
): Promise<Blob> {
  const bitmap = await createImageBitmap(blob);
  const c = ops.crop || { x: 0, y: 0, width: 1, height: 1 };
  const sx = Math.round(bitmap.width * c.x);
  const sy = Math.round(bitmap.height * c.y);
  const sw = Math.max(1, Math.round(bitmap.width * c.width));
  const sh = Math.max(1, Math.round(bitmap.height * c.height));
  const turn = (((ops.rotate || 0) % 360) + 360) % 360;
  const side = turn === 90 || turn === 270;
  const rw = side ? sh : sw;
  const rh = side ? sw : sh;
  const scale = Math.min(
    1,
    (ops.maxWidth || rw) / rw,
    (ops.maxHeight || rh) / rh,
  );
  const w = Math.max(1, Math.round(rw * scale));
  const h = Math.max(1, Math.round(rh * scale));
  const canvas =
    typeof OffscreenCanvas === 'function'
      ? new OffscreenCanvas(w, h)
      : Object.assign(document.createElement('canvas'), {
          width: w,
          height: h,
        });
  const g = canvas.getContext('2d') as OffscreenCanvasRenderingContext2D;
  g.filter =
    'brightness(' +
    (ops.brightness ?? 100) +
    '%) contrast(' +
    (ops.contrast ?? 100) +
    '%) saturate(' +
    (ops.saturation ?? 100) +
    '%) grayscale(' +
    (ops.grayscale ?? 0) +
    '%)';
  g.translate(w / 2, h / 2);
  g.rotate((turn * Math.PI) / 180);
  const dw = side ? h : w;
  const dh = side ? w : h;
  g.drawImage(bitmap, sx, sy, sw, sh, -dw / 2, -dh / 2, dw, dh);
  bitmap.close();
  const type = ops.type || blob.type || 'image/png';
  if ('convertToBlob' in canvas)
    return canvas.convertToBlob({ type, quality: ops.quality });
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (out) => (out ? resolve(out) : reject(new Error('encode failed'))),
      type,
      ops.quality,
    );
  });
}


/** Runs `renderImage` in a worker; falls back to the page. */
export const workerRenderer: WarFileUploaderImageRenderer = async (
  blob,
  ops,
) => {
  if (typeof Worker !== 'function' || typeof OffscreenCanvas !== 'function')
    return renderImage(blob, ops);
  const code = `const render=${renderImage.toString()};onmessage=async(e)=>{try{postMessage({blob:await render(e.data.blob,e.data.ops)})}catch(error){postMessage({error:String(error)})}}`;
  const url = URL.createObjectURL(
    new Blob([code], { type: 'text/javascript' }),
  );
  let worker: Worker | undefined;
  try {
    worker = new Worker(url);
    const own = worker;
    return await new Promise<Blob>((resolve, reject) => {
      own.onmessage = (e: MessageEvent<{ blob?: Blob; error?: string }>) => {
        if (e.data.blob) resolve(e.data.blob);
        else reject(new Error(e.data.error));
      };
      own.onerror = () => {
        reject(new Error('worker failed'));
      };
      own.postMessage({ blob, ops });
    });
  } catch {
    // A content security policy may forbid blob workers.
    return renderImage(blob, ops);
  } finally {
    worker?.terminate();
    URL.revokeObjectURL(url);
  }
};


export interface WarFileUploaderMetadata {
  make?: string;
  model?: string;
  date?: string;
  orientation?: number;
  gps: boolean;
  /** Names of the metadata blocks found. */
  blocks: string[];
}


export interface Block {
  name: string;
  start: number;
  end: number;
}


export const ascii = (b: Uint8Array, at: number, n: number): string =>
  String.fromCharCode(...b.subarray(at, at + n));
