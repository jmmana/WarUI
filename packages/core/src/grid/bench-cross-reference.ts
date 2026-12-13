export interface WarGridEquivalenceItem {
  readonly operation: string;
  readonly confirmed: boolean;
}

/** Output equivalence: both libraries show the same visible row ids in the same order. */
export function visibleIdsEquivalent(
  a: readonly string[],
  b: readonly string[],
): boolean {
  return a.length === b.length && a.every((id, i) => id === b[i]);
}

/** A headline claim is publishable only when every checklist item passes. */
export function canPublishHeadline(
  checklist: readonly WarGridEquivalenceItem[],
  outputsEquivalent: boolean,
): { ok: boolean; blockers: string[] } {
  const blockers = checklist
    .filter((c) => !c.confirmed)
    .map((c) => c.operation);
  if (!outputsEquivalent) blockers.push('output equivalence');
  return { ok: blockers.length === 0, blockers };
}
