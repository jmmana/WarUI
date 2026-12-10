export interface HighlightRect {
  readonly top: number;
  readonly left: number;
  readonly bottom: number;
  readonly right: number;
}

export interface HighlightRegion extends HighlightRect {
  readonly name: string;
  /** Style class chosen by the host. Colours come from theme tokens. */
  readonly tone?: string;
}

export interface HighlightRegions {
  set(region: HighlightRegion): void;
  remove(name: string): boolean;
  list(): readonly HighlightRegion[];
  /** Names of the regions that contain the cell, in the order they were set. */
  at(row: number, column: number): string[];
  /** The part of every region that is inside the viewport. Regions outside it are left out. */
  visible(viewport: HighlightRect): HighlightRegion[];
}

const normalise = (r: HighlightRect): HighlightRect => ({
  top: Math.min(r.top, r.bottom),
  bottom: Math.max(r.top, r.bottom),
  left: Math.min(r.left, r.right),
  right: Math.max(r.left, r.right),
});

export function createHighlightRegions(): HighlightRegions {
  const regions = new Map<string, HighlightRegion>();
  return {
    set(region) {
      regions.set(region.name, { ...region, ...normalise(region) });
    },
    remove: (name) => regions.delete(name),
    list: () => [...regions.values()],
    at: (row, column) =>
      [...regions.values()]
        .filter(
          (r) =>
            row >= r.top &&
            row <= r.bottom &&
            column >= r.left &&
            column <= r.right,
        )
        .map((r) => r.name),
    visible(viewport) {
      const out: HighlightRegion[] = [];
      for (const r of regions.values()) {
        const clipped = {
          top: Math.max(r.top, viewport.top),
          bottom: Math.min(r.bottom, viewport.bottom),
          left: Math.max(r.left, viewport.left),
          right: Math.min(r.right, viewport.right),
        };
        if (clipped.top <= clipped.bottom && clipped.left <= clipped.right)
          out.push({ ...r, ...clipped });
      }
      return out;
    },
  };
}
