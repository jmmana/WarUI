export type WarGridHeaderRotation = 0 | 45 | 90 | -90;

/** Computes header presentation for rotated labels, including the minimum height. */
export function resolveGridHeaderOrientation(
  label: string,
  rotation: WarGridHeaderRotation = 0,
  charWidth = 8,
  lineHeight = 20,
) {
  const textLength = label.length * charWidth;
  const minHeight =
    rotation === 0
      ? lineHeight + 12
      : Math.ceil(Math.abs(Math.sin((rotation * Math.PI) / 180)) * textLength) +
        12;
  return {
    writingMode:
      rotation === 90 || rotation === -90
        ? ('vertical-rl' as const)
        : ('horizontal-tb' as const),
    rotation,
    minHeight,
  };
}
