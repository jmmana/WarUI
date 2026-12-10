export interface HeatmapOptions {
  readonly min: number;
  readonly max: number;
  /** Number of discrete steps, 2 to 12. Defaults to 5. */
  readonly steps?: number;
  /** Reverse the scale so low values are the strong end. */
  readonly reverse?: boolean;
}

/** Step 0..steps-1 for a value, or undefined for blanks. Values outside the range clamp to the ends. */
export function heatLevel(
  value: number | null | undefined,
  options: HeatmapOptions,
): number | undefined {
  if (value === null || value === undefined || Number.isNaN(value))
    return undefined;
  const steps = Math.min(12, Math.max(2, Math.round(options.steps ?? 5)));
  const { min, max } = options;
  const ratio =
    max <= min ? 0 : Math.min(1, Math.max(0, (value - min) / (max - min)));
  const level = Math.min(steps - 1, Math.floor(ratio * steps));
  return options.reverse ? steps - 1 - level : level;
}

/**
 * Style rules for the levels. Colours come from the theme token --war-color-primary mixed with
 * transparency, so dark and high-contrast themes work. Cells carry data-heat="n" and the class.
 */
export function heatmapCss(selector = '.war-heat', steps = 5): string {
  const n = Math.min(12, Math.max(2, Math.round(steps)));
  const rules: string[] = [];
  for (let level = 0; level < n; level++) {
    const pct = Math.round(((level + 1) / n) * 80);
    rules.push(
      `${selector}[data-heat="${String(level)}"] { background-color: color-mix(in srgb, var(--war-color-primary) ${String(pct)}%, transparent); }`,
    );
  }
  rules.push(
    '@media (forced-colors: active) { ' +
      selector +
      '[data-heat] { forced-color-adjust: none; border-bottom: 2px solid CanvasText; } }',
  );
  return rules.join('\n');
}

/** Applies the level to a cell and adds a non-colour cue for accessibility. */
export function applyHeat(
  cell: HTMLElement,
  value: number | null | undefined,
  options: HeatmapOptions,
): void {
  const level = heatLevel(value, options);
  cell.classList.add('war-heat');
  if (level === undefined) {
    delete cell.dataset.heat;
    cell.removeAttribute('aria-description');
  } else {
    cell.dataset.heat = String(level);
    cell.setAttribute(
      'aria-description',
      `level ${String(level + 1)} of ${String(Math.min(12, Math.max(2, Math.round(options.steps ?? 5))))}`,
    );
  }
}
