/** Warnings, deprecations, stability and security report of `war-bar-chart`. */
export interface WarWarning {
  code: string;
  message: string;
  component: 'war-bar-chart';
  details: Record<string, unknown>;
  docsUrl: string;
  severity: 'warn' | 'error';
}

export type WarningLevel = 'off' | 'warn' | 'error';

export interface WarningSuppression {
  code: string;
  reason?: string;
}

export interface WarBarChartDeprecation {
  /** Deprecated option, method or event name. */
  name: string;
  since: string;
  removal: string;
  replacement?: string;
  codemod?: string;
  notes?: string;
}

export const DOCS = 'https://ui.warlockcode.com/components/bar-chart/warnings#';

/** Every deprecation that is still active. Aliases keep working until `removal`. */
export const deprecations: readonly WarBarChartDeprecation[] = [
  {
    name: 'barRadius',
    since: '0.2.0',
    removal: '1.0.0',
    replacement: 'cornerRadius',
    codemod: 'war-codemod bar-radius-to-corner-radius',
    notes: 'Same value, renamed to match the other chart components.',
  },
];

export const stability: Readonly<
  Record<string, 'stable' | 'experimental' | 'internal'>
> = {
  barRadius: 'stable',
  domainMode: 'experimental',
  breaks: 'experimental',
  transforms: 'experimental',
  remote: 'experimental',
};

export interface ConflictInput {
  layout?: string;
  stacked?: boolean;
  valueAxis?: {
    type?: string;
    max?: number;
    min?: number;
    breaks?: { from: number; to: number }[];
  };
  barPadding?: number;
  breaks?: { from: number; to: number }[];
  label?: string;
  ariaLabelledby?: string;
  /** Axis binding and stack group of each series. */
  seriesAxes?: { label: string; stack?: string; axis?: string }[];
  axisIds?: string[];
  /** Conflicts found while laying out the axes. */
  layoutIssues?: { code: string; axes: string[] }[];
}

const make = (
  code: string,
  message: string,
  details: Record<string, unknown>,
  severity: 'warn' | 'error' = 'warn',
): WarWarning => ({
  code,
  message,
  component: 'war-bar-chart',
  details,
  docsUrl: DOCS + code,
  severity,
});

/** Contradictory or ineffective option combinations, each naming both options. */
export function conflicts(o: ConflictInput): WarWarning[] {
  const out: WarWarning[] = [];
  const stacked = o.stacked || o.layout === 'stacked' || o.layout === 'percent';
  if (o.layout === 'percent' && o.valueAxis?.max !== undefined)
    out.push(
      make(
        'BARC-W001',
        'layout="percent" and valueAxis.max conflict: the percent scale wins, valueAxis.max is ignored.',
        { wins: 'layout', ignored: 'valueAxis.max' },
      ),
    );
  if (o.valueAxis?.type === 'log' && stacked)
    out.push(
      make(
        'BARC-W002',
        'valueAxis.type="log" with a stacked layout: segments cannot be compared on a log scale. The log scale is applied and stacks are summed first.',
        { wins: 'valueAxis.type' },
      ),
    );
  if (o.barPadding !== undefined && (o.barPadding < 0 || o.barPadding > 1))
    out.push(
      make(
        'BARC-W003',
        `barPadding ${o.barPadding} is outside 0 to 1 and was clamped.`,
        {
          value: o.barPadding,
          clamped: Math.min(1, Math.max(0, o.barPadding)),
        },
      ),
    );
  const sorted = [...(o.valueAxis?.breaks ?? [])].sort(
    (a, b) => a.from - b.from,
  );
  if (sorted.some((b, i) => i > 0 && b.from <= sorted[i - 1]!.to))
    out.push(
      make('BARC-W005', 'valueAxis.breaks overlap and were merged.', {
        breaks: sorted,
      }),
    );
  for (const a of o.seriesAxes ?? [])
    if (a.axis !== undefined && !(o.axisIds ?? []).includes(a.axis))
      out.push(
        make(
          'BARC-W006',
          `Series ${a.label} uses unknown valueAxisId "${a.axis}"; it falls back to the primary axis.`,
          { series: a.label, axis: a.axis },
        ),
      );
  const stackAxes = new Map<string, Set<string>>();
  for (const a of o.seriesAxes ?? [])
    if (a.stack !== undefined)
      stackAxes.set(
        a.stack,
        (stackAxes.get(a.stack) ?? new Set()).add(a.axis ?? 'primary'),
      );
  for (const [stack, axes] of stackAxes)
    if (axes.size > 1)
      out.push(
        make(
          'BARC-W008',
          `Stack group "${stack}" spans several value axes and was split per axis.`,
          { stack, axes: [...axes] },
        ),
      );
  for (const issue of o.layoutIssues ?? [])
    out.push(
      make(
        'BARC-W007',
        `Fixed min or max on ${issue.axes.join(', ')} conflicts with syncZero; the fixed values win.`,
        { axes: issue.axes },
      ),
    );
  if (!o.label && !o.ariaLabelledby)
    out.push(
      make(
        'BARC-W004',
        'The chart has no accessible name: set label or ariaLabelledby.',
        {},
        'error',
      ),
    );
  return out;
}

export const clamp01 = (value: number | undefined): number | undefined =>
  value === undefined ? undefined : Math.min(1, Math.max(0, value));

export const isDev = (): boolean =>
  (globalThis as { process?: { env?: { NODE_ENV?: string } } }).process?.env
    ?.NODE_ENV !== 'production';

export interface WarningSettings {
  level?: WarningLevel;
  suppress?: WarningSuppression[];
  onWarning?: (warning: WarWarning) => void;
}

/** Fires each warning once while it stays active; a resolved one warns again if it returns. */
export class WarningHub {
  private active = new Set<string>();
  readonly suppressed = new Map<string, string>();
  /** Returns the warnings that were reported by this pass. */
  update(
    found: WarWarning[],
    settings: WarningSettings,
    strictNames = false,
  ): WarWarning[] {
    const level = settings.level ?? 'warn';
    const fresh: WarWarning[] = [];
    const now = new Set<string>();
    this.suppressed.clear();
    for (const rule of settings.suppress ?? []) {
      if (!rule.reason)
        fresh.push(
          make('BARC-W900', `Suppressing ${rule.code} without a reason.`, {
            code: rule.code,
          }),
        );
      else this.suppressed.set(rule.code, rule.reason);
    }
    for (const warning of found) {
      const key = warning.code + JSON.stringify(warning.details);
      now.add(key);
      if (this.suppressed.has(warning.code)) continue;
      if (!this.active.has(key))
        fresh.push(
          strictNames && warning.code === 'BARC-W004'
            ? { ...warning, severity: 'error' }
            : warning,
        );
    }
    for (const w of fresh) now.add(w.code + JSON.stringify(w.details));
    this.active = now;
    if (level === 'off') return [];
    for (const warning of fresh) {
      try {
        if (settings.onWarning) settings.onWarning(warning);
        else
          console.warn(`${warning.code} ${warning.message} ${warning.docsUrl}`);
      } catch {
        // A handler that throws must not break rendering.
      }
    }
    if (level === 'error' && isDev() && fresh.length)
      throw new Error(`${fresh[0]!.code} ${fresh[0]!.message}`);
    return fresh;
  }
}

/** One warning per experimental option in use while `experimental` is off. */
export function experimentalUse(
  used: readonly string[],
  optedIn: boolean,
): WarWarning[] {
  if (optedIn) return [];
  return used.map((name) =>
    make(
      'BARC-X001',
      `${name} is experimental and may change in a minor release. Set experimental to opt in.`,
      { option: name, stability: 'experimental' },
    ),
  );
}

/** Deprecation lifecycle: warn once per symbol, the new key wins over its alias. */
export class DeprecationTracker {
  private seen = new Set<string>();
  check(
    used: ReadonlySet<string>,
    both: ReadonlySet<string>,
    silence = false,
  ): WarWarning[] {
    const out: WarWarning[] = [];
    for (const d of deprecations) {
      if (!used.has(d.name)) continue;
      if (both.has(d.name))
        out.push(
          make(
            'BARC-D002',
            `${d.name} and ${d.replacement ?? ''} are both set: ${d.replacement ?? ''} wins.`,
            { ...d },
          ),
        );
      if (this.seen.has(d.name)) continue;
      this.seen.add(d.name);
      if (!silence)
        out.push(
          make(
            'BARC-D001',
            `${d.name} is deprecated since ${d.since} and will be removed in ${d.removal}. Use ${d.replacement ?? 'nothing'}${d.codemod ? ` (${d.codemod})` : ''}.`,
            { ...d },
          ),
        );
    }
    return out;
  }
  reset(): void {
    this.seen.clear();
  }
}

/** Rewrites deprecated names to their replacements and reports what changed. */
export function migrateOptions(options: Record<string, unknown>): {
  options: Record<string, unknown>;
  changes: string[];
} {
  const out = { ...options };
  const changes: string[] = [];
  for (const d of deprecations) {
    if (!(d.name in out) || !d.replacement) continue;
    if (!(d.replacement in out)) out[d.replacement] = out[d.name];
    delete out[d.name];
    changes.push(`${d.name} -> ${d.replacement}`);
  }
  return { options: out, changes };
}

/** Stamped by the release workflow; the workspace itself is unversioned. */
export const version = '0.0.0';

export const buildInfo = Object.freeze({
  name: '@warlockcode/warui',
  license: 'Apache-2.0',
  /** Runtime dependencies of the chart: none. */
  dependencies: Object.freeze([] as string[]),
  devDependencies: Object.freeze(['lit'] as string[]),
  sbomUrl: 'https://ui.warlockcode.com/sbom/bar-chart.cdx.json',
});

export interface SecurityReport {
  schema: 1;
  library: { name: string; license: string; version: string };
  sanitizer: 'none' | 'custom';
  unsafeOptions: { option: string; severity: 'high' }[];
  /** The chart itself never opens a connection. */
  networkAccess: 'none';
  /** True when a `remote` source is configured; its fetch is the host's. */
  remoteSource: boolean;
  storage: boolean;
  privacyMode: boolean;
  limits: Record<string, number> | null;
}

export function securityReport(
  options: Record<string, unknown>,
  version: string,
): SecurityReport {
  const unsafeOptions = Object.entries(options)
    .filter(
      ([key, value]) => /^(dangerously|unsafe)/i.test(key) && Boolean(value),
    )
    .map(([option]) => ({ option, severity: 'high' as const }));
  return {
    schema: 1,
    library: { name: buildInfo.name, license: buildInfo.license, version },
    sanitizer: typeof options.sanitizer === 'function' ? 'custom' : 'none',
    unsafeOptions,
    networkAccess: 'none',
    remoteSource: Boolean(options.remote),
    storage: Boolean(options.stateOptions),
    privacyMode: Boolean(options.privacyMode),
    limits: (options.limits as Record<string, number> | undefined) ?? null,
  };
}
