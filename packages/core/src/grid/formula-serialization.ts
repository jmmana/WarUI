export interface WarGridFormulaSnapshot {
  readonly version: 1;
  readonly sheets: Record<string, Record<string, string>>;
  readonly names: Record<string, string>;
}

/** Serializes sheets and named expressions to versioned JSON. */
export function serializeFormulaEngine(
  sheets: Record<string, Record<string, string>>,
  names: Record<string, string> = {},
): string {
  const snap: WarGridFormulaSnapshot = { version: 1, sheets, names };
  return JSON.stringify(snap);
}

/** Restores a snapshot; formulas using functions not registered yield #NAME?. */
export function deserializeFormulaEngine(
  json: string,
  registered: ReadonlySet<string>,
) {
  const snap = JSON.parse(json) as WarGridFormulaSnapshot;
  if (snap.version !== 1)
    throw new Error(`Unsupported snapshot version ${String(snap.version)}`);
  const errors: Record<string, string> = {};
  for (const [sheet, cells] of Object.entries(snap.sheets))
    for (const [addr, f] of Object.entries(cells))
      for (const m of f.matchAll(/([A-Z][A-Z0-9.]*)\(/g))
        if (!registered.has(m[1] ?? '')) errors[`${sheet}!${addr}`] = '#NAME?';
  return { snapshot: snap, errors };
}
