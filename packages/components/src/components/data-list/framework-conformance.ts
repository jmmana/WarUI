export const WAR_DATA_LIST_THEME_TOKENS = [
  '--war-list-item-background',
  '--war-list-item-selected-background',
  '--war-list-focus-ring',
  '--war-list-gap',
] as const;


export const WAR_DATA_LIST_PARTS = ['item', 'item-selected', 'empty'] as const;


/** Builds the CSS applied identically to the element and any adapter (F18). */
export function themeCss(
  tokens: Partial<Record<(typeof WAR_DATA_LIST_THEME_TOKENS)[number], string>>,
  unstyled = false,
): string {
  const lines = Object.entries(tokens).map(
    ([name, value]) => `${name}: ${value};`,
  );
  const base = unstyled
    ? 'war-data-list::part(item) { background: none; border: 0; } war-data-list:focus-visible { outline: auto; }'
    : '';
  return `war-data-list { ${lines.join(' ')} } ${base}`.trim();
}


export interface WarDataListPackageInfo {
  sideEffects?: boolean | string[];
  dependencies?: Record<string, string>;
  peerDependencies?: Record<string, string>;
  exports?: Record<string, unknown>;
}


export interface WarDataListAuditResult {
  ok: boolean;
  findings: string[];
}


const TELEMETRY = /telemetry|analytics|segment|sentry|mixpanel|posthog/i;


/** Dependency-light and zero-telemetry audit of a package manifest (F19). */
export function auditPackage(
  info: WarDataListPackageInfo,
): WarDataListAuditResult {
  const findings: string[] = [];
  if (info.sideEffects === undefined)
    findings.push('sideEffects flag is missing');
  if (info.dependencies && Object.keys(info.dependencies).length > 2)
    findings.push('more than two runtime dependencies');
  for (const name of Object.keys({
    ...info.dependencies,
    ...info.peerDependencies,
  }))
    if (TELEMETRY.test(name))
      findings.push(`telemetry-like dependency: ${name}`);
  if (!info.exports || !('.' in info.exports))
    findings.push('exports map has no root entry');
  return { ok: findings.length === 0, findings };
}


export interface WarDataListScenario {
  name: string;
  run(adapter: WarDataListConformanceAdapter): void;
  expected: WarDataListCoreStateLike;
}

export type WarDataListCoreStateLike = Record<string, unknown>;

export interface WarDataListConformanceAdapter {
  name: string;
  select(key: unknown): void;
  sortBy(field: string): void;
  setFilter(text: string): void;
  snapshot(): WarDataListCoreStateLike;
}


export interface WarDataListScenarioResult {
  adapter: string;
  scenario: string;
  passed: boolean;
  diff: { key: string; expected: unknown; actual: unknown }[];
}


/** Runs one scenario against an adapter and compares state snapshots (F20). */
export function runListScenario(
  adapter: WarDataListConformanceAdapter,
  scenario: WarDataListScenario,
): WarDataListScenarioResult {
  scenario.run(adapter);
  const actual = adapter.snapshot();
  const diff = Object.keys(scenario.expected)
    .filter(
      (k) => JSON.stringify(actual[k]) !== JSON.stringify(scenario.expected[k]),
    )
    .map((k) => ({
      key: k,
      expected: scenario.expected[k],
      actual: actual[k],
    }));
  return {
    adapter: adapter.name,
    scenario: scenario.name,
    passed: !diff.length,
    diff,
  };
}


export function runMatrix(
  adapters: readonly (() => WarDataListConformanceAdapter)[],
  scenarios: readonly WarDataListScenario[],
): WarDataListScenarioResult[] {
  return adapters.flatMap((make) =>
    scenarios.map((s) => runListScenario(make(), s)),
  );
}
