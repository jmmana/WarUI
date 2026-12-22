export interface WarBehaviorCheck<C = unknown> {
  id: string;
  statement: string;
  run(context: C):
    | Promise<{ pass: boolean; measured: unknown }>
    | {
        pass: boolean;
        measured: unknown;
      };
}

export interface WarBehaviorResult {
  id: string;
  statement: string;
  status: 'pass' | 'fail' | 'pending';
  measured: unknown;
  ms: number;
  explanation: string;
}

/** Builds the pending result for a statement with no single check. */
function createPendingWarResult(
  id: string,
  statement: string,
  count: number,
): WarBehaviorResult {
  return {
    id,
    statement,
    status: 'pending',
    measured: null,
    ms: 0,
    explanation: count ? 'More than one check.' : 'No check.',
  };
}

/** Runs one check and turns its outcome or error into a result. */
async function resolveWarCheck<C>(
  id: string,
  statement: string,
  check: WarBehaviorCheck<C> | undefined,
  context: C,
): Promise<WarBehaviorResult> {
  const started = performance.now();
  try {
    const outcome = await check?.run(context);
    return {
      id,
      statement,
      status: outcome?.pass ? 'pass' : 'fail',
      measured: outcome?.measured ?? null,
      ms: performance.now() - started,
      explanation: outcome?.pass
        ? 'The statement holds.'
        : `Measured ${JSON.stringify(outcome?.measured)}.`,
    };
  } catch (error) {
    return {
      id,
      statement,
      status: 'fail',
      measured: null,
      ms: performance.now() - started,
      explanation: error instanceof Error ? error.message : String(error),
    };
  }
}

/** Runs each check once; a statement without a check stays pending and is flagged. */
export async function resolveWarBehaviorChecks<C>(
  statements: readonly { id: string; statement: string }[],
  checks: readonly WarBehaviorCheck<C>[],
  context: C,
  only?: string,
): Promise<{
  results: WarBehaviorResult[];
  orphans: string[];
  extra: string[];
}> {
  const ids = new Set(statements.map((s) => s.id));
  const results: WarBehaviorResult[] = [];
  for (const { id, statement } of statements) {
    if (only && id !== only) continue;
    const found = checks.filter((c) => c.id === id);
    results.push(
      found.length === 1
        ? await resolveWarCheck(id, statement, found[0], context)
        : createPendingWarResult(id, statement, found.length),
    );
  }
  return {
    results,
    orphans: statements
      .filter((s) => checks.filter((c) => c.id === s.id).length !== 1)
      .map((s) => s.id),
    extra: checks.filter((c) => !ids.has(c.id)).map((c) => c.id),
  };
}

export { resolveWarBehaviorChecks as runWarBehaviorChecks };
