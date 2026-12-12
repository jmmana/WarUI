/** One declaration-derived API row. Missing documentation remains explicit. */
export interface WarStepperApiEntry {
  name: string;
  category: string;
  type: string;
  description: string;
  default?: string;
  deprecated?: string;
  since?: string;
  example?: string;
}

/** Filters generated declarations without hiding undocumented members. */
export function warStepperFilterApi(entries: readonly WarStepperApiEntry[], query = '', category = 'all', showDeprecated = false): WarStepperApiEntry[] {
  const needle = query.trim().toLocaleLowerCase();
  return entries.filter((entry) => (showDeprecated || entry.deprecated === undefined)
    && (category === 'all' || entry.category === category)
    && `${entry.name} ${entry.description} ${entry.type}`.toLocaleLowerCase().includes(needle));
}

/** Strict documentation gate: callers must fail CI when this list is nonempty. */
export function warStepperMissingApiDescriptions(entries: readonly WarStepperApiEntry[]): string[] {
  return entries.filter((entry) => !entry.description.trim()).map((entry) => entry.name);
}
