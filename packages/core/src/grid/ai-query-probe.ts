export interface WarGridQueryProbeOptions {
  readonly limit?: number;
  readonly maxRetries?: number;
}
export type WarGridQueryProbeResult =
  | { readonly ok: true; readonly sql: string; readonly attempts: number }
  | {
      readonly ok: false;
      readonly lastError: string;
      readonly attempts: number;
    };

/** Probes generated SQL with a row limit, feeding errors back to the generator up to maxRetries. */
export async function probeAiQuery(
  generate: (previousError?: string) => Promise<string>,
  probe: (sql: string, limit: number) => Promise<void>,
  options: WarGridQueryProbeOptions = {},
): Promise<WarGridQueryProbeResult> {
  const retries = options.maxRetries ?? 2;
  let err: string | undefined;
  for (let attempt = 1; attempt <= retries + 1; attempt++) {
    const sql = await generate(err);
    try {
      await probe(sql, options.limit ?? 5);
      return { ok: true, sql, attempts: attempt };
    } catch (e) {
      err = (e as Error).message;
    }
  }
  return { ok: false, lastError: err ?? 'unknown', attempts: retries + 1 };
}
