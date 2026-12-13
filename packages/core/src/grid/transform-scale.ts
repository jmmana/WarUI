export interface GridRectLike {
  readonly width: number;
  readonly height: number;
}

export const gridTransformScaleLimits = { min: 0.25, max: 4 } as const;

/** Detects the scale applied by CSS transforms from rendered vs layout size; an override wins. */
export function gridDetectTransformScale(
  rendered: GridRectLike,
  layout: GridRectLike,
  override?: number,
): number {
  const raw =
    override ?? (layout.width === 0 ? 1 : rendered.width / layout.width);
  return Math.min(
    gridTransformScaleLimits.max,
    Math.max(gridTransformScaleLimits.min, raw),
  );
}

/** Converts a pointer delta in screen px to layout px so hit testing, resizing and drag follow the pointer. */
export function gridToLayoutPx(screenDelta: number, scale: number): number {
  return screenDelta / scale;
}

/** Popup position in layout space for an anchor given in screen coordinates. */
export function gridPopupPosition(
  anchorScreen: { x: number; y: number },
  containerScreen: { x: number; y: number },
  scale: number,
): { x: number; y: number } {
  return {
    x: (anchorScreen.x - containerScreen.x) / scale,
    y: (anchorScreen.y - containerScreen.y) / scale,
  };
}
