export interface WarGridVisualScenario {
  readonly id: string;
  readonly theme: 'light' | 'dark';
  readonly viewport: readonly [number, number];
}

/** Builds the visual regression manifest: scenarios x themes, with stabilisation CSS and diff threshold. */
export function buildGridVisualManifest(
  scenarios: readonly string[],
  viewport: readonly [number, number] = [1280, 720],
  diffThreshold = 0.001,
) {
  const list: WarGridVisualScenario[] = scenarios.flatMap((id) =>
    (['light', 'dark'] as const).map((theme) => ({ id, theme, viewport })),
  );
  return {
    scenarios: list,
    diffThreshold,
    stabilisationCss:
      '*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}',
    passes: (diffRatio: number) => diffRatio <= diffThreshold,
  };
}
