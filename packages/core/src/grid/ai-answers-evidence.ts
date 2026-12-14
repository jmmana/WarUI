export interface WarGridAiEvidence {
  readonly op: string;
  readonly args: Record<string, unknown>;
}
export type WarGridAiAnswer =
  | { readonly answer: string; readonly evidence: readonly WarGridAiEvidence[] }
  | { readonly choices: readonly string[] };

/** Builds an answer with the read commands used, or at most five choices when ambiguous. */
export function buildAiAnswer(
  answer: string,
  evidence: readonly WarGridAiEvidence[],
  ambiguous: readonly string[] = [],
): WarGridAiAnswer {
  if (ambiguous.length > 1) return { choices: ambiguous.slice(0, 5) };
  return { answer, evidence };
}

/** Turns an evidence command into a query string reproducing the data view. */
export function evidenceLink(e: WarGridAiEvidence): string {
  const q = Object.entries(e.args).map(
    ([k, v]) =>
      `${encodeURIComponent(k)}=${encodeURIComponent(`${v as string}`)}`,
  );
  return `#${e.op}${q.length ? `?${q.join('&')}` : ''}`;
}
