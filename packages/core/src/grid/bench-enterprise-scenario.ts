export interface WarGridBenchScenarioDef {
  readonly id: string;
  readonly rows: number;
  readonly columns: number;
  readonly pinnedColumns: number;
  readonly operations: readonly string[];
  readonly sortKeys: number;
  readonly groupLevels: number;
}

/** Serializable definition of the enterprise 100K x 100 scenario. */
export const enterpriseScenario: WarGridBenchScenarioDef = {
  id: 'enterprise-100k-100',
  rows: 100_000,
  columns: 100,
  pinnedColumns: 2,
  operations: ['render', 'sort', 'multiSort', 'filter', 'group', 'edit'],
  sortKeys: 2,
  groupLevels: 2,
};

/** Estimated memory need in MB for a rows x columns dataset. */
export function estimateScenarioMemoryMb(
  def: Pick<WarGridBenchScenarioDef, 'rows' | 'columns'>,
  bytesPerCell = 24,
): number {
  return Math.ceil((def.rows * def.columns * bytesPerCell) / 1_048_576);
}

/** Pre-run warning when the device hint is below the estimate. */
export function scenarioMemoryWarning(
  def: Pick<WarGridBenchScenarioDef, 'rows' | 'columns'>,
  deviceMemoryGb?: number,
): string | undefined {
  const need = estimateScenarioMemoryMb(def);
  if (deviceMemoryGb === undefined || deviceMemoryGb * 1024 >= need * 4)
    return undefined;
  return `This scenario needs about ${need} MB of data and several times that while running`;
}
