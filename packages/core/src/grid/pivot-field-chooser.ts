export type GridChooserZone = 'rows' | 'columns' | 'values' | 'available';

export interface GridChooserField {
  readonly name: string;
  readonly eligible?: boolean;
  readonly allowedZones?: readonly GridChooserZone[];
}

export interface GridChooserState {
  readonly zones: Readonly<Record<GridChooserZone, readonly string[]>>;
}

export interface GridChooserOptions {
  readonly deferUpdates?: boolean;
}

/** Field list: every eligible field exactly once. */
export function gridChooserFieldList(
  fields: readonly GridChooserField[],
): string[] {
  return [
    ...new Set(fields.filter((f) => f.eligible !== false).map((f) => f.name)),
  ];
}

/** Controller with deferred apply, cancel and a mirror of the programmatic config. */
export class GridFieldChooser {
  private applied: GridChooserState;
  private pending: GridChooserState;
  recomputes = 0;

  constructor(
    private readonly fields: readonly GridChooserField[],
    initial: GridChooserState,
    private readonly opts: GridChooserOptions = {},
  ) {
    this.applied = initial;
    this.pending = initial;
  }

  /** Returns false (and changes nothing) when the zone is forbidden for the field. */
  drop(field: string, zone: GridChooserZone): boolean {
    const def = this.fields.find((f) => f.name === field);
    if (
      !def ||
      def.eligible === false ||
      (def.allowedZones && !def.allowedZones.includes(zone))
    )
      return false;
    const zones = {
      rows: [] as string[],
      columns: [] as string[],
      values: [] as string[],
      available: [] as string[],
    };
    for (const z of Object.keys(zones) as GridChooserZone[])
      zones[z] = this.pending.zones[z].filter((f) => f !== field);
    zones[zone].push(field);
    this.pending = { zones };
    if (!this.opts.deferUpdates) this.apply();
    return true;
  }

  apply(): void {
    if (this.pending === this.applied) return;
    this.applied = this.pending;
    this.recomputes += 1;
  }

  cancel(): void {
    this.pending = this.applied;
  }

  /** Programmatic config changes show up in the panel. */
  setConfig(state: GridChooserState): void {
    this.applied = state;
    this.pending = state;
    this.recomputes += 1;
  }

  get state(): GridChooserState {
    return this.applied;
  }

  get pendingState(): GridChooserState {
    return this.pending;
  }
}
