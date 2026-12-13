export interface WarGridSupportedEnvironment {
  readonly browsers: Readonly<Record<string, number>>;
  readonly unsupported: readonly string[];
  readonly node: number;
}

/** Compares a detected environment against the support matrix. */
export function checkGridEnvironment(
  matrix: WarGridSupportedEnvironment,
  env: { browser: string; version: number; node?: number },
): { status: 'supported' | 'partial' | 'unsupported'; reasons: string[] } {
  const reasons: string[] = [];
  if (matrix.unsupported.includes(env.browser))
    return {
      status: 'unsupported',
      reasons: [`${env.browser} is not supported`],
    };
  const min = matrix.browsers[env.browser];
  if (min === undefined)
    return {
      status: 'unsupported',
      reasons: [`${env.browser} is not in the support matrix`],
    };
  if (env.version < min)
    return {
      status: 'unsupported',
      reasons: [`${env.browser} ${min}+ is required`],
    };
  if (env.node !== undefined && env.node < matrix.node)
    reasons.push(`Node ${matrix.node}+ is required for SSR and builds`);
  return { status: reasons.length ? 'partial' : 'supported', reasons };
}
