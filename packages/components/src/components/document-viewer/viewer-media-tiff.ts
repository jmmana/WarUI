import { u16, u32 } from './viewer-media-images.js';

export interface TiffPage {
  width: number;
  height: number;
  compression: number;
  bitsPerSample: number;
  samples: number;
  photometric: number;
  xResolution: number;
  yResolution: number;
  offsets: number[];
  counts: number[];
  rowsPerStrip: number;
}

export const TIFF_COMPRESSION: Record<number, string> = {
  1: 'none',
  5: 'LZW',
  6: 'JPEG (old)',
  7: 'JPEG',
  8: 'Deflate',
  32773: 'PackBits',
};

/** Parses every IFD of a TIFF. */
/** Reads all tag entries of one TIFF IFD into a TiffPage structure. */
function parseTiffIfd(ifd: number, count: number, rd16: (at: number) => number, rd32: (at: number) => number, page: TiffPage): void {
    const values = (entry: number): number[] => {
      const type = rd16(entry + 2);
      const n = rd32(entry + 4);
      const size = ({ 3: 2, 4: 4, 5: 8 } as Record<number, number>)[type] ?? 1;
      const base = n * size <= 4 ? entry + 8 : rd32(entry + 8);
      return Array.from({ length: Math.min(n, 100_000) }, (_, i) =>
        type === 3
          ? rd16(base + i * 2)
          : type === 5
            ? rd32(base + i * 8) / Math.max(1, rd32(base + i * 8 + 4))
            : rd32(base + i * 4),
      );
    };
    for (let i = 0; i < count; i += 1) {
      const entry = ifd + 2 + i * 12;
      const tag = rd16(entry);
      const v = values(entry);
      if (tag === 256) page.width = v[0] ?? 0;
      else if (tag === 257) page.height = v[0] ?? 0;
      else if (tag === 258) page.bitsPerSample = v[0] ?? 8;
      else if (tag === 259) page.compression = v[0] ?? 1;
      else if (tag === 262) page.photometric = v[0] ?? 1;
      else if (tag === 273) page.offsets = v;
      else if (tag === 277) page.samples = v[0] ?? 1;
      else if (tag === 278) page.rowsPerStrip = v[0] ?? 0;
      else if (tag === 279) page.counts = v;
      else if (tag === 282) page.xResolution = v[0] ?? 0;
      else if (tag === 283) page.yResolution = v[0] ?? 0;
    }
}

/** Executes parseTiff. */
export function parseTiff(b: Uint8Array): TiffPage[] {
  const little = b[0] === 0x49;
  const rd16 = (at: number): number => u16(b, at, little);
  const rd32 = (at: number): number => u32(b, at, little);
  const pages: TiffPage[] = [];
  let ifd = rd32(4);
  const seen = new Set<number>();
  while (
    ifd > 0 &&
    ifd + 2 < b.length &&
    !seen.has(ifd) &&
    pages.length < 10_000
  ) {
    seen.add(ifd);
    const count = rd16(ifd);
    if (ifd + 2 + count * 12 + 4 > b.length) break;
    const page: TiffPage = {
      width: 0,
      height: 0,
      compression: 1,
      bitsPerSample: 8,
      samples: 1,
      photometric: 1,
      xResolution: 0,
      yResolution: 0,
      offsets: [],
      counts: [],
      rowsPerStrip: 0,
    };
    parseTiffIfd(ifd, count, rd16, rd32, page);
    pages.push(page);
    ifd = rd32(ifd + 2 + count * 12);
  }
  return pages;
}

/** Paints an uncompressed 8-bit gray or RGB(A) TIFF page onto a canvas; returns false when unsupported. */
export function paintTiffPage(
  b: Uint8Array,
  page: TiffPage,
  host: HTMLElement,
): boolean {
  if (
    page.compression !== 1 ||
    page.bitsPerSample !== 8 ||
    ![1, 3, 4].includes(page.samples)
  )
    return false;
  const doc = host.ownerDocument;
  const canvas = doc.createElement('canvas');
  canvas.width = page.width;
  canvas.height = page.height;
  canvas.className = 'page-canvas';
  const context = canvas.getContext?.('2d');
  if (context) {
    const image = context.createImageData(page.width, page.height);
    const data = new Uint8Array(page.width * page.height * page.samples);
    let at = 0;
    page.offsets.forEach((offset, i) => {
      const chunk = b.subarray(offset, offset + (page.counts[i] ?? 0));
      data.set(chunk.subarray(0, data.length - at), at);
      at += chunk.length;
    });
    for (let p = 0; p < page.width * page.height; p += 1) {
      const s = p * page.samples;
      const gray = page.photometric === 0 ? 255 - data[s]! : data[s]!;
      image.data[p * 4] = page.samples === 1 ? gray : data[s]!;
      image.data[p * 4 + 1] = page.samples === 1 ? gray : data[s + 1]!;
      image.data[p * 4 + 2] = page.samples === 1 ? gray : data[s + 2]!;
      image.data[p * 4 + 3] = page.samples === 4 ? data[s + 3]! : 255;
    }
    context.putImageData(image, 0, 0);
  }
  host.append(canvas);
  return true;
}
