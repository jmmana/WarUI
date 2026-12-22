/** Warnings, deprecations, stability and security report of `war-bar-chart`. */
import { DOCS, createWarning as make } from './bar-chart-warning-factory.js';
import { getConflicts } from './bar-chart-conflicts.js';
import type { ConflictInput } from './bar-chart-conflicts.js';
import {
  buildInfo,
  computeSecurityReport,
  VERSION,
} from './bar-chart-security.js';
import type { SecurityReport } from './bar-chart-security.js';
export {
  DOCS,
  getConflicts as conflicts,
  buildInfo,
  computeSecurityReport as securityReport,
  VERSION as version,
};
export type { ConflictInput, SecurityReport };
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
