export interface WarGridParityResult {
  readonly adapter: string;
  readonly outputs: Readonly<Record<string, unknown>>;
}

/** Compares each adapter's outputs against the reference adapter and reports differences. */
export function compareGridAdapterParity(
  reference: WarGridParityResult,
  others: readonly WarGridParityResult[],
) {
  const diffs = others.flatMap((o) =>
    Object.keys(reference.outputs)
      .filter(
        (k) =>
          JSON.stringify(o.outputs[k]) !== JSON.stringify(reference.outputs[k]),
      )
      .map((scenario) => ({ adapter: o.adapter, scenario })),
  );
  return {
    ok: diffs.length === 0,
    diffs,
    adapters: others.map((o) => o.adapter),
  };
}
