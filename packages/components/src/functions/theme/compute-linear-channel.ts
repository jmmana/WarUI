/** Converts an sRGB channel (0-255) to its linear-light value (0-1). */
export function computeLinearChannel(channel: number): number {
  const c = channel / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}
