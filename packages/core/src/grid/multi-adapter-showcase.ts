export interface GridSharedState {
  readonly sort: readonly { field: string; direction: 'asc' | 'desc' }[];
  readonly filter: Readonly<Record<string, string>>;
  readonly page: number;
}

export interface GridShowcasePanel {
  readonly adapter: string;
  state: GridSharedState;
  failed: boolean;
}

/** getState/applyState are plain JSON, so any adapter's state applies to every other. */
export function gridGetState(panel: GridShowcasePanel): string {
  return JSON.stringify(panel.state);
}

export function gridApplyState(panel: GridShowcasePanel, json: string): void {
  if (panel.failed) throw new Error(`${panel.adapter} panel failed`);
  panel.state = JSON.parse(json) as GridSharedState;
}

/** Syncs one action to every other panel; a failing panel does not break the others. */
export function gridSyncPanels(
  panels: readonly GridShowcasePanel[],
  source: number,
): { diverged: string[]; errors: string[] } {
  const src = panels[source];
  if (!src) return { diverged: [], errors: [] };
  const json = gridGetState(src);
  const errors: string[] = [];
  panels.forEach((p, i) => {
    if (i === source) return;
    try {
      gridApplyState(p, json);
    } catch (e) {
      errors.push(e instanceof Error ? e.message : 'failed');
    }
  });
  const diverged = panels
    .filter((p) => gridGetState(p) !== json)
    .map((p) => p.adapter);
  return { diverged, errors };
}
