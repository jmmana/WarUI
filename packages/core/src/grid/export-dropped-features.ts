export interface GridDroppedFeature {
  readonly feature: string;
  readonly reason: string;
}

/** Collects the file features an import or export could not carry, and reports them as console-style warnings plus a result list. */
export class GridDroppedFeaturesReport {
  readonly dropped: GridDroppedFeature[] = [];
  constructor(
    private readonly format: string,
    private readonly supported: ReadonlySet<string>,
    private readonly warn: (message: string) => void = () => undefined,
  ) {}
  check(features: readonly string[]): void {
    for (const feature of features) {
      if (this.supported.has(feature)) continue;
      if (this.dropped.some((d) => d.feature === feature)) continue;
      const entry = {
        feature,
        reason: `${this.format} cannot carry ${feature}`,
      };
      this.dropped.push(entry);
      this.warn(entry.reason);
    }
  }
  result(): { ok: boolean; dropped: readonly GridDroppedFeature[] } {
    return { ok: this.dropped.length === 0, dropped: this.dropped };
  }
}
