export interface GridViewportSnapshot {
  readonly anchorKey: string;
  readonly anchorDelta: number;
  readonly measurementSignature: string;
  readonly heights: Readonly<Record<string, number>>;
}

/** Signature of everything that invalidates measured heights. */
export function gridMeasurementSignature(
  width: number,
  fontSignature: string,
  density: string,
): string {
  return `${width}|${fontSignature}|${density}`;
}

export function gridTakeViewportSnapshot(
  anchorKey: string,
  anchorDelta: number,
  signature: string,
  heights: Readonly<Record<string, number>>,
): GridViewportSnapshot {
  return {
    anchorKey,
    anchorDelta,
    measurementSignature: signature,
    heights: { ...heights },
  };
}

/** Restore: reuse heights only when the signature matches; pick the nearest surviving anchor if the key vanished. */
export function gridRestoreViewport(
  snap: GridViewportSnapshot,
  signature: string,
  orderedKeys: readonly string[],
  originalKeys: readonly string[],
): {
  anchorKey: string | undefined;
  anchorDelta: number;
  heights: Readonly<Record<string, number>>;
} {
  const heights = snap.measurementSignature === signature ? snap.heights : {};
  if (orderedKeys.includes(snap.anchorKey))
    return {
      anchorKey: snap.anchorKey,
      anchorDelta: snap.anchorDelta,
      heights,
    };
  const i = originalKeys.indexOf(snap.anchorKey);
  const alive = new Set(orderedKeys);
  for (let d = 1; d < originalKeys.length; d++) {
    const before = originalKeys[i - d];
    const after = originalKeys[i + d];
    if (before !== undefined && alive.has(before))
      return { anchorKey: before, anchorDelta: 0, heights };
    if (after !== undefined && alive.has(after))
      return { anchorKey: after, anchorDelta: 0, heights };
  }
  return { anchorKey: undefined, anchorDelta: 0, heights };
}
