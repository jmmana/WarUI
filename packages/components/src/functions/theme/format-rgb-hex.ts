import { computeClampedByte } from './compute-clamped-byte.js';

/** Formats the rgb hex. */
export function formatRgbHex(r: number, g: number, b: number): string {
  const prefix = String.fromCharCode(35);
  return (
    prefix +
    [r, g, b]
      .map((channel) => computeClampedByte(channel).toString(16).padStart(2, '0'))
      .join('')
  );
}
