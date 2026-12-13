export type WarGridProvenance =
  'detected' | 'estimated' | 'user-entered' | 'unavailable';
export interface WarGridEnvField {
  readonly value: string | number;
  readonly provenance: WarGridProvenance;
}
export type WarGridEnvironmentInfo = Record<string, WarGridEnvField>;

/** Collects environment fields from an injectable source; missing APIs become unavailable and never throw. */
export function collectGridBenchEnvironment(
  source: Record<string, () => string | number | undefined>,
  overrides: Record<string, string | number> = {},
): WarGridEnvironmentInfo {
  const out: WarGridEnvironmentInfo = {};
  for (const [key, read] of Object.entries(source)) {
    try {
      const v = read();
      out[key] =
        v === undefined
          ? { value: 'unavailable', provenance: 'unavailable' }
          : { value: v, provenance: 'detected' };
    } catch {
      out[key] = { value: 'unavailable', provenance: 'unavailable' };
    }
  }
  for (const [key, value] of Object.entries(overrides))
    out[key] = { value, provenance: 'user-entered' };
  return out;
}
