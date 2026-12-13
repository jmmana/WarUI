export interface WarGridRecordInsightRequest {
  readonly record: Record<string, unknown>;
  readonly related: readonly Record<string, unknown>[];
  readonly question: string;
}

/** Builds the request for a single record using only allowed fields and related rows. */
export function buildRecordInsight(
  record: Record<string, unknown>,
  question: string,
  options: {
    fields: readonly string[];
    related?: readonly Record<string, unknown>[];
  },
): WarGridRecordInsightRequest {
  const pick = (r: Record<string, unknown>) =>
    Object.fromEntries(
      options.fields.filter((f) => f in r).map((f) => [f, r[f]]),
    );
  return {
    record: pick(record),
    related: (options.related ?? []).map(pick),
    question,
  };
}

/** Lists the fields an answer used, restricted to the ones that were sent. */
export function insightFieldsUsed(
  request: WarGridRecordInsightRequest,
  mentioned: readonly string[],
): string[] {
  const sent = new Set(Object.keys(request.record));
  return mentioned.filter((f) => sent.has(f));
}
