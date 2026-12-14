import { enc } from './viewer-test-kit.js';

/** A JPEG header with an EXIF orientation tag and a 4x3 frame. */
export function jpegWith(orientation: number): Uint8Array {
  const exif = [
    0x45,
    0x78,
    0x69,
    0x66,
    0,
    0,
    0x4d,
    0x4d,
    0,
    0x2a,
    0,
    0,
    0,
    8,
    0,
    1,
    0x01,
    0x12,
    0,
    3,
    0,
    0,
    0,
    1,
    0,
    orientation,
    0,
    0,
    0,
    0,
    0,
    0,
  ];
  const sof = [0xff, 0xc0, 0, 11, 8, 0, 3, 0, 4, 1, 1, 0x11, 0];
  return Uint8Array.from([
    0xff,
    0xd8,
    0xff,
    0xe1,
    0,
    exif.length + 2,
    ...exif,
    ...sof,
    0xff,
    0xd9,
  ]);
}

/** A GIF with the given number of frames (graphic control extensions). */
export function gifWith(frames: number): Uint8Array {
  const head = [...enc('GIF89a'), 2, 0, 2, 0, 0, 0, 0];
  const frame = [
    0x21, 0xf9, 4, 0, 10, 0, 0, 0, 0x2c, 0, 0, 0, 0, 2, 0, 2, 0, 0, 2, 2, 0x44,
    1, 0,
  ];
  return Uint8Array.from([
    ...head,
    ...Array.from({ length: frames }, () => frame).flat(),
    0x3b,
  ]);
}

/** A little-endian TIFF with one IFD per page description. */
export function tiffWith(
  pages: {
    width: number;
    height: number;
    compression: number;
    data: number[];
  }[],
): Uint8Array {
  const out: number[] = [0x49, 0x49, 0x2a, 0, 8, 0, 0, 0];
  const le16 = (n: number): number[] => [n & 255, (n >> 8) & 255];
  const le32 = (n: number): number[] => [
    n & 255,
    (n >> 8) & 255,
    (n >> 16) & 255,
    (n >>> 24) & 255,
  ];
  const entries = 9;
  const ifdSize = 2 + entries * 12 + 4;
  let at = 8;
  pages.forEach((p, i) => {
    const ifdAt = at;
    const dataAt = ifdAt + ifdSize;
    const next = i === pages.length - 1 ? 0 : dataAt + p.data.length;
    const e = (tag: number, type: number, value: number): number[] => [
      ...le16(tag),
      ...le16(type),
      ...le32(1),
      ...(type === 3 ? [...le16(value), 0, 0] : le32(value)),
    ];
    const ifd = [
      ...le16(entries),
      ...e(256, 3, p.width),
      ...e(257, 3, p.height),
      ...e(258, 3, 8),
      ...e(259, 3, p.compression),
      ...e(262, 3, 1),
      ...e(273, 4, dataAt),
      ...e(277, 3, 1),
      ...e(278, 3, p.height),
      ...e(279, 4, p.data.length),
      ...le32(next),
    ];
    out.push(...ifd, ...p.data);
    at = out.length;
  });
  return Uint8Array.from(out);
}

export const evilSvg = enc(
  `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="10" height="10" onload="alert(1)"><script>alert(1)</script><foreignObject><div>x</div></foreignObject><image xlink:href="https://evil.example/x.png"/><rect width="10" height="10" fill="currentColor"/></svg>`,
);
