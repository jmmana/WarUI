/** Pure helpers of the rendering engine. */

/** Approximate canvas limits of the major engines; the viewer default stays below all of them. */
export const warDocumentViewerCanvasLimits = {
  chromium: { maxPixels: 268_435_456, maxDimension: 32_767 },
  gecko: { maxPixels: 472_907_776, maxDimension: 32_767 },
  webkit: { maxPixels: 16_777_216, maxDimension: 16_384 },
} as const;

export const DEFAULT_MAX_CANVAS_PIXELS = 16_777_216;
export const DEFAULT_MAX_CANVAS_DIMENSION = 16_384;

export interface ClampResult {
  /** Scale (css size to backing store) that fits the limits. */
  scale: number;
  clamped: boolean;
  width: number;
  height: number;
}

/**
 * Reduces a render scale until the backing store fits both the area and the
 * dimension limit. A page that fits is returned unchanged.
 */
export function clampRenderScale(
  pageWidth: number,
  pageHeight: number,
  requested: number,
  limits: { maxPixels: number; maxDimension: number },
): ClampResult {
  let scale = requested;
  const wide = Math.max(pageWidth, pageHeight) * scale;
  if (limits.maxDimension > 0 && wide > limits.maxDimension)
    scale = (limits.maxDimension / Math.max(pageWidth, pageHeight)) * 0.99999;
  const area = pageWidth * scale * (pageHeight * scale);
  if (limits.maxPixels > 0 && area > limits.maxPixels)
    scale *= Math.sqrt(limits.maxPixels / area) * 0.99999;
  const clamped = scale < requested;
  return {
    scale,
    clamped,
    width: Math.max(1, Math.floor(pageWidth * scale)),
    height: Math.max(1, Math.floor(pageHeight * scale)),
  };
}
