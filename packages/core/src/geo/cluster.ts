/** A group of points that are closer than the cluster radius. */
export interface GeoCluster {
  x: number;
  y: number;
  /** Indexes of the points it holds. */
  members: number[];
  value: number;
}

/**
 * Groups points by a square grid of side `size` (0 or less: every point alone).
 * Each group sits at the mean of its points. Linear in the number of points.
 */
export function clusterPoints(
  points: readonly { x: number; y: number; value?: number }[],
  size: number,
): GeoCluster[] {
  const cells = new Map<string | number, GeoCluster>();
  points.forEach((point, i) => {
    const key =
      size > 0
        ? `${Math.floor(point.x / size)},${Math.floor(point.y / size)}`
        : i;
    let cell = cells.get(key);
    if (!cell) cells.set(key, (cell = { x: 0, y: 0, members: [], value: 0 }));
    cell.x += point.x;
    cell.y += point.y;
    cell.value += point.value ?? 0;
    cell.members.push(i);
  });
  return [...cells.values()].map((cell) => {
    cell.x /= cell.members.length;
    cell.y /= cell.members.length;
    return cell;
  });
}
