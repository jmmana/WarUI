import { computeLinearChannel } from './compute-linear-channel.js';

/** Relative luminance (WCAG 2) of an [r, g, b] colour with 0-255 channels. */
export function computeRelativeLuminance(
  rgb: readonly [number, number, number],
): number {
  return (
    0.2126 * computeLinearChannel(rgb[0]) +
    0.7152 * computeLinearChannel(rgb[1]) +
    0.0722 * computeLinearChannel(rgb[2])
  );
}
