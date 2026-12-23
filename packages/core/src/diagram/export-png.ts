/** Raster export: pixel size and the dpi stored in the PNG. Only PNG export needs it. */
import { DiagramExportError } from './export-error.js';

/** Default cap on the pixels of a raster export (4096 x 4096). */
export const DIAGRAM_MAX_EXPORT_PIXELS = 16_777_216;

export interface DiagramRasterOptions {
  /** Pixels per model unit. Wins over `dpi` when both are given. */
  scale?: number;
  /** Target resolution; 96 dpi is a scale of 1. Also written to the PNG. */
  dpi?: number;
  maxPixels?: number;
}

export interface DiagramRasterSize {
  scale: number;
  dpi: number;
  width: number;
  height: number;
}

/**
 * Pixel size of an export of `width` x `height` model units. Throws a
 * DiagramExportError when the options are invalid or the output would hold
 * more than `maxPixels` pixels.
 */
export function resolveDiagramRasterSize(
  width: number,
  height: number,
  options: DiagramRasterOptions = {},
): DiagramRasterSize {
  const { dpi: wantedDpi, maxPixels = DIAGRAM_MAX_EXPORT_PIXELS } = options;
  const scale = options.scale ?? (wantedDpi !== undefined ? wantedDpi / 96 : 2);
  if (!Number.isFinite(scale) || scale <= 0)
    throw new DiagramExportError('Export scale must be a positive number.');
  if (wantedDpi !== undefined && (!Number.isFinite(wantedDpi) || wantedDpi <= 0))
    throw new DiagramExportError('Export dpi must be a positive number.');
  const w = Math.max(1, Math.ceil(width * scale));
  const h = Math.max(1, Math.ceil(height * scale));
  if (w * h > maxPixels)
    throw new DiagramExportError(
      `The export would be ${w} x ${h} pixels, over the limit of ${maxPixels}. Use a lower scale.`,
    );
  return {
    scale,
    dpi: Math.round(wantedDpi ?? 96 * scale),
    width: w,
    height: h,
  };
}

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

/** The CRC-32 that closes a PNG chunk. */
function getPngChecksum(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (const b of bytes) c = CRC_TABLE[(c ^ b) & 0xff]! ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

const PNG_SIGNATURE = [137, 80, 78, 71, 13, 10, 26, 10];

/** Writes (or replaces) the pHYs chunk so print tools size the image by `dpi`. */
export function setDiagramPngDpi(png: Uint8Array, dpi: number): Uint8Array {
  if (!PNG_SIGNATURE.every((b, i) => png[i] === b))
    throw new DiagramExportError('Not a PNG file.');
  const perMetre = Math.round(dpi / 0.0254);
  const chunk = new Uint8Array(21);
  const view = new DataView(chunk.buffer);
  view.setUint32(0, 9);
  chunk.set([0x70, 0x48, 0x59, 0x73], 4);
  view.setUint32(8, perMetre);
  view.setUint32(12, perMetre);
  chunk[16] = 1;
  view.setUint32(17, getPngChecksum(chunk.subarray(4, 17)));
  const out: Uint8Array[] = [png.subarray(0, 8)];
  let at = 8;
  let inserted = false;
  const input = new DataView(png.buffer, png.byteOffset, png.byteLength);
  while (at + 12 <= png.length) {
    const length = input.getUint32(at);
    const type = String.fromCharCode(...png.subarray(at + 4, at + 8));
    const end = at + 12 + length;
    if (type !== 'pHYs') out.push(png.subarray(at, end));
    if (type === 'IHDR' && !inserted) {
      out.push(chunk);
      inserted = true;
    }
    at = end;
  }
  const total = out.reduce((n, part) => n + part.length, 0);
  const result = new Uint8Array(total);
  let offset = 0;
  for (const part of out) {
    result.set(part, offset);
    offset += part.length;
  }
  return result;
}

/** The dpi stored in the pHYs chunk, or undefined when there is none. */
export function readDiagramPngDpi(png: Uint8Array): number | undefined {
  const view = new DataView(png.buffer, png.byteOffset, png.byteLength);
  let at = 8;
  while (at + 12 <= png.length) {
    const length = view.getUint32(at);
    const type = String.fromCharCode(...png.subarray(at + 4, at + 8));
    if (type === 'pHYs') return Math.round(view.getUint32(at + 8) * 0.0254);
    at += 12 + length;
  }
  return undefined;
}
