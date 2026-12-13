export interface WarGridScenarioConfig {
  readonly rows: number;
  readonly columns: number;
  readonly seed: number;
}

export const benchScenarioLimits = {
  maxRows: 2_000_000,
  maxColumns: 1000,
} as const;

/** Field-level validation with the documented hard limits. */
export function validateScenarioConfig(
  c: Partial<WarGridScenarioConfig>,
): Record<string, string> {
  const e: Record<string, string> = {};
  if (!Number.isInteger(c.rows) || (c.rows ?? 0) < 1)
    e.rows = 'rows must be a positive integer';
  else if ((c.rows ?? 0) > benchScenarioLimits.maxRows)
    e.rows = `rows exceeds the limit of ${benchScenarioLimits.maxRows}`;
  if (!Number.isInteger(c.columns) || (c.columns ?? 0) < 1)
    e.columns = 'columns must be a positive integer';
  else if ((c.columns ?? 0) > benchScenarioLimits.maxColumns)
    e.columns = `columns exceeds the limit of ${benchScenarioLimits.maxColumns}`;
  if (!Number.isInteger(c.seed)) e.seed = 'seed must be an integer';
  return e;
}

/** Share link carrying the full config, no server storage. */
export function scenarioShareUrl(
  c: WarGridScenarioConfig,
  base = 'https://bench.example/#',
): string {
  return base + encodeURIComponent(JSON.stringify(c));
}

/** Reads a config back from a share link. */
export function scenarioFromShareUrl(
  url: string,
): WarGridScenarioConfig | undefined {
  const raw = url.split('#')[1];
  if (!raw) return undefined;
  try {
    return JSON.parse(decodeURIComponent(raw)) as WarGridScenarioConfig;
  } catch {
    return undefined;
  }
}
