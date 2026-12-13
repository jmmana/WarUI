export interface WarGridLimitation {
  readonly id: string;
  readonly area: string;
  readonly statement: string;
  readonly evidenceRunId?: string;
  readonly notReproducibleReason?: string;
  readonly workaround?: string;
  readonly status: 'open' | 'fixed' | 'wontfix';
  readonly lastVerifiedVersion: string;
}

/** Limitations that link to neither a scenario run nor a reason. */
export function limitationsMissingEvidence(
  items: readonly WarGridLimitation[],
): string[] {
  return items
    .filter((l) => !l.evidenceRunId && !l.notReproducibleReason)
    .map((l) => l.id);
}

/** Entries not verified against the current release are stale. */
export function staleLimitations(
  items: readonly WarGridLimitation[],
  currentVersion: string,
): string[] {
  return items
    .filter(
      (l) => l.status === 'open' && l.lastVerifiedVersion !== currentVersion,
    )
    .map((l) => l.id);
}
