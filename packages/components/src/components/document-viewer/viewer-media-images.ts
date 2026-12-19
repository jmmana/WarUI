import type { WarDocumentViewerMarkdownOptions } from './viewer-types.js';

export interface ImageFacts {
  width: number;
  height: number;
  transparency: boolean;
  orientation: number;
  animated: boolean;
}

export const u16 = (b: Uint8Array, at: number, little = false): number =>
  little ? b[at]! | (b[at + 1]! << 8) : (b[at]! << 8) | b[at + 1]!;
export const u32 = (b: Uint8Array, at: number, little = false): number =>
  little
    ? (b[at]! | (b[at + 1]! << 8) | (b[at + 2]! << 16) | (b[at + 3]! << 24)) >>>
      0
    : ((b[at]! << 24) | (b[at + 1]! << 16) | (b[at + 2]! << 8) | b[at + 3]!) >>>
      0;

/** EXIF orientation (1 to 8) of a JPEG, or 1 when absent. */
export function jpegOrientation(b: Uint8Array): number {
  let at = 2;
  while (at + 4 < b.length && b[at] === 0xff) {
    const marker = b[at + 1]!;
    const size = u16(b, at + 2);
    if (
      marker === 0xe1 &&
      String.fromCharCode(...b.subarray(at + 4, at + 8)) === 'Exif'
    ) {
      const base = at + 10;
      const little = b[base] === 0x49;
      const ifd = base + u32(b, base + 4, little);
      const count = u16(b, ifd, little);
      for (let i = 0; i < count; i += 1) {
        const entry = ifd + 2 + i * 12;
        if (u16(b, entry, little) === 0x0112) return u16(b, entry + 8, little);
      }
      return 1;
    }
    if (marker === 0xda) break;
    at += 2 + size;
  }
  return 1;
}

/** Reads size, transparency, orientation and animation from image headers. */
/** Reads JPEG dimensions and EXIF orientation into ImageFacts. */
function readJpegFacts(b: Uint8Array, facts: ImageFacts): void {
    let at = 2;
    while (at + 9 < b.length) {
      if (b[at] !== 0xff) break;
      const marker = b[at + 1]!;
      if (
        marker >= 0xc0 &&
        marker <= 0xcf &&
        marker !== 0xc4 &&
        marker !== 0xc8 &&
        marker !== 0xcc
      ) {
        facts.height = u16(b, at + 5);
        facts.width = u16(b, at + 7);
        break;
      }
      at += 2 + u16(b, at + 2);
    }
    facts.orientation = jpegOrientation(b);
}

/** Reads WebP VP8X/VP8/VP8L dimensions, transparency, and animation flags. */
function readWebpFacts(b: Uint8Array, facts: ImageFacts): void {
    const kind = String.fromCharCode(...b.subarray(12, 16));
    if (kind === 'VP8X') {
      facts.width = 1 + (b[24]! | (b[25]! << 8) | (b[26]! << 16));
      facts.height = 1 + (b[27]! | (b[28]! << 8) | (b[29]! << 16));
      facts.transparency = (b[20]! & 0x10) !== 0;
      facts.animated = (b[20]! & 0x02) !== 0;
    } else if (kind === 'VP8 ') {
      facts.width = u16(b, 26, true) & 0x3fff;
      facts.height = u16(b, 28, true) & 0x3fff;
    } else if (kind === 'VP8L') {
      const bits = u32(b, 21, true);
      facts.width = (bits & 0x3fff) + 1;
      facts.height = ((bits >> 14) & 0x3fff) + 1;
      facts.transparency = true;
    }
}

/** Executes readImageFacts. */
export function readImageFacts(b: Uint8Array, format: string): ImageFacts {
  const facts: ImageFacts = {
    width: 0,
    height: 0,
    transparency: false,
    orientation: 1,
    animated: false,
  };
  if (format === 'png' && b.length >= 26) {
    facts.width = u32(b, 16);
    facts.height = u32(b, 20);
    const colorType = b[25];
    facts.transparency =
      colorType === 4 ||
      colorType === 6 ||
      String.fromCharCode(...b).includes('tRNS');
    facts.animated = String.fromCharCode(
      ...b.subarray(0, Math.min(b.length, 4096)),
    ).includes('acTL');
  } else if (format === 'gif' && b.length >= 11) {
    facts.width = u16(b, 6, true);
    facts.height = u16(b, 8, true);
    facts.transparency = true;
    let frames = 0;
    for (let i = 0; i < b.length - 2; i += 1)
      if (b[i] === 0x21 && b[i + 1] === 0xf9) frames += 1;
    facts.animated = frames > 1;
  } else if (format === 'jpeg') readJpegFacts(b, facts);
  else if (format === 'webp' && b.length >= 30) readWebpFacts(b, facts);
  return facts;
}

/** CSS transform that makes an EXIF-oriented image upright. */
export function exifTransform(orientation: number): string {
  return (
    [
      '',
      '',
      'scaleX(-1)',
      'rotate(180deg)',
      'scaleY(-1)',
      'rotate(90deg) scaleY(-1)',
      'rotate(90deg)',
      'rotate(-90deg) scaleY(-1)',
      'rotate(-90deg)',
    ][orientation] ?? ''
  );
}

