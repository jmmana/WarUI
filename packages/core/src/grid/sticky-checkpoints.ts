export interface GridCheckpointRow {
  readonly id: string;
  readonly top: number;
  readonly isCheckpoint: boolean;
}

/** Active sticky checkpoint: the last checkpoint at or above the band, until its successor reaches the band. */
export function gridActiveCheckpoint(
  rows: readonly GridCheckpointRow[],
  scrollTop: number,
  checkpointInset = 0,
): string | undefined {
  const band = scrollTop + checkpointInset;
  let active: string | undefined;
  for (const r of rows) if (r.isCheckpoint && r.top <= band) active = r.id;
  return active;
}

/** Tracks changes and reports them; deleting the active marker selects the nearest preceding valid one. */
export class GridCheckpointTracker {
  active: string | undefined;
  constructor(
    private readonly onCheckpointChange: (
      id: string | undefined,
    ) => void = () => undefined,
  ) {}
  update(
    rows: readonly GridCheckpointRow[],
    scrollTop: number,
    inset = 0,
  ): void {
    const next = gridActiveCheckpoint(rows, scrollTop, inset);
    if (next !== this.active) {
      this.active = next;
      this.onCheckpointChange(next);
    }
  }
  removeActive(rows: readonly GridCheckpointRow[]): GridCheckpointRow[] {
    const remaining = rows.filter((r) => r.id !== this.active);
    const idx = rows.findIndex((r) => r.id === this.active);
    const prev = rows
      .slice(0, Math.max(0, idx))
      .filter((r) => r.isCheckpoint)
      .pop();
    this.active = prev?.id;
    this.onCheckpointChange(this.active);
    return remaining;
  }
}
