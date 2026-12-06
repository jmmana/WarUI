/**
 * Security hardening preset and self-check (GRID-A29-F22).
 * Pure module: no top-level side effects, no network, no globals. The preset and the checker are
 * separate named exports so a bundler (package.json `sideEffects: false`) drops what is unused.
 */

export type GridSecurityPresetName = 'default' | 'strict';
export type GridSecurityFindingSeverity = 'info' | 'warning' | 'high';
export type GridSecurityFindingKind = 'risk' | 'weakened';

/** Plain object mirroring the real option names of the grid hardening modules. */
export interface GridSecurityConfig {
  readonly securityPreset?: GridSecurityPresetName;
  readonly renderMode?: 'text' | 'html';
  /** Opaque: any custom HTML sanitizer function or object. */
  readonly sanitizer?: unknown;
  readonly columns?: readonly {
    readonly field?: string;
    readonly renderMode?: 'text' | 'html';
    readonly sanitizer?: unknown;
    readonly sensitive?: boolean;
    readonly revealMode?: 'none' | 'per-cell' | 'column';
  }[];
  readonly formulaGuard?: 'prefix' | 'typed-text' | 'off';
  readonly clipboard?: {
    readonly formulaGuard?: 'prefix' | 'typed-text' | 'off';
    readonly pasteFormat?: 'text' | 'html-sanitized';
  };
  readonly imagePolicy?: {
    readonly allowDataUris?: boolean;
    readonly blockRemoteUntilConsent?: boolean;
  };
  readonly filter?: {
    readonly mode?: 'contains' | 'regex';
    readonly regex?: {
      readonly maxLength?: number;
      readonly timeBudgetMs?: number;
    };
  };
  readonly persistence?: {
    readonly enabled?: boolean;
    readonly include?: {
      readonly columns?: boolean;
      readonly sort?: boolean;
      readonly filterStructure?: boolean;
      readonly filterValues?: boolean;
      readonly selection?: boolean;
    };
    readonly excludeFilterValues?: boolean;
    readonly ttlMs?: number;
  };
  readonly expressionEngine?: {
    readonly allowedFunctions?: readonly string[];
    readonly maxDepth?: number;
    readonly maxLength?: number;
    readonly maxSteps?: number;
  };
  readonly exportOptions?: { readonly includeSensitive?: boolean };
  readonly errorOptions?: { readonly debugMode?: boolean };
  readonly securityEvents?: { readonly redactValues?: boolean };
}

export interface GridSecurityFinding {
  /** Stable ID: WG-SEC-0nn for a risk, WG-SEC-1nn for the same rule weakened under strict. */
  readonly id: string;
  readonly severity: GridSecurityFindingSeverity;
  readonly kind: GridSecurityFindingKind;
  /** Option path such as `formulaGuard` or `columns[0].renderMode`. */
  readonly option: string;
  readonly message: string;
  readonly docs: string;
}

export interface GridSecurityCheckResult {
  readonly preset: GridSecurityPresetName;
  readonly findings: readonly GridSecurityFinding[];
  readonly overrides: readonly string[];
}

export interface GridSecurityCheckOptions {
  readonly preset?: GridSecurityPresetName;
}

export interface AppliedGridSecurityPreset {
  readonly options: GridSecurityConfig;
  /** Sorted option paths where the user value differs from the preset value. */
  readonly overrides: readonly string[];
}

function deepFreeze<T>(value: T): T {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const key of Object.keys(value)) {
      deepFreeze((value as Record<string, unknown>)[key]);
    }
  }
  return value;
}

/** The hardened values. Every value is the safest choice the matching module supports. */
export const strictGridSecurityPreset: GridSecurityConfig =
  /* @__PURE__ */ deepFreeze({
    securityPreset: 'strict',
    renderMode: 'text',
    formulaGuard: 'prefix',
    clipboard: { formulaGuard: 'prefix', pasteFormat: 'text' },
    imagePolicy: { allowDataUris: false, blockRemoteUntilConsent: true },
    filter: { mode: 'contains', regex: { maxLength: 100, timeBudgetMs: 50 } },
    persistence: {
      enabled: false,
      include: {
        columns: false,
        sort: false,
        filterStructure: false,
        filterValues: false,
        selection: false,
      },
      excludeFilterValues: true,
    },
    expressionEngine: { maxDepth: 32, maxLength: 1000, maxSteps: 10000 },
    exportOptions: { includeSensitive: false },
    errorOptions: { debugMode: false },
    securityEvents: { redactValues: true },
  });

/** The library defaults: nothing is forced, each module applies its own default. */
export const defaultGridSecurityPreset: GridSecurityConfig =
  /* @__PURE__ */ deepFreeze({
    securityPreset: 'default',
  });

export const gridSecurityPresets: Readonly<
  Record<GridSecurityPresetName, GridSecurityConfig>
> = /* @__PURE__ */ deepFreeze({
  default: defaultGridSecurityPreset,
  strict: strictGridSecurityPreset,
});

type Plain = Record<string, unknown>;

function isPlain(v: unknown): v is Plain {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function merge(base: unknown, user: unknown): unknown {
  if (user === undefined) return base;
  if (isPlain(base) && isPlain(user)) {
    const out: Plain = {};
    for (const k of Object.keys(base).sort()) out[k] = base[k];
    for (const k of Object.keys(user).sort()) {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype')
        continue;
      out[k] = merge(base[k], user[k]);
    }
    return out;
  }
  return user;
}

function diffPaths(base: unknown, user: unknown, path: string, out: string[]) {
  if (user === undefined || base === undefined) return;
  if (isPlain(base) && isPlain(user)) {
    for (const k of Object.keys(user)) {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype')
        continue;
      diffPaths(base[k], user[k], path ? `${path}.${k}` : k, out);
    }
    return;
  }
  if (isPlain(base) || isPlain(user)) {
    out.push(path);
    return;
  }
  if (JSON.stringify(base) !== JSON.stringify(user)) out.push(path);
}

/** Merges user options over a preset. The user wins; every differing preset value is reported. */
export function applyGridSecurityPreset(
  preset: GridSecurityPresetName,
  userOptions: GridSecurityConfig = {},
): AppliedGridSecurityPreset {
  const base = gridSecurityPresets[preset] ?? gridSecurityPresets.default;
  const options = merge(base, userOptions) as GridSecurityConfig;
  const overrides: string[] = [];
  const { columns, securityPreset: _p, ...rest } = userOptions;
  void _p;
  diffPaths(base, rest, '', overrides);
  const baseRender = base.renderMode;
  (columns ?? []).forEach((c, i) => {
    if (
      baseRender !== undefined &&
      c.renderMode !== undefined &&
      c.renderMode !== baseRender
    ) {
      overrides.push(`columns[${i}].renderMode`);
    }
  });
  return { options, overrides: [...new Set(overrides)].sort() };
}

const DOCS = '/components/grid/GRID-A29-F22/';

interface Rule {
  readonly n: number;
  readonly severity: GridSecurityFindingSeverity;
  readonly message: string;
  /** Returns the option paths that trigger this rule. */
  readonly match: (c: GridSecurityConfig) => string[];
}

const num = (v: unknown): v is number =>
  typeof v === 'number' && Number.isFinite(v) && v > 0;

/** Rule table. Numbers are permanent: never reuse or renumber. */
const RULES: readonly Rule[] = [
  {
    n: 1,
    severity: 'high',
    message:
      'HTML rendering is requested without a sanitizer. WarGrid falls back to literal text, but a custom renderer that honours this setting would insert unsanitized markup. Add a sanitizer or use text.',
    match(c) {
      const out: string[] = [];
      if (c.renderMode === 'html' && !c.sanitizer) out.push('renderMode');
      (c.columns ?? []).forEach((col, i) => {
        const mode = col.renderMode ?? c.renderMode;
        if (mode === 'html' && !col.sanitizer && !c.sanitizer) {
          out.push(`columns[${i}].renderMode`);
        }
      });
      return [...new Set(out)];
    },
  },
  {
    n: 2,
    severity: 'info',
    message:
      'A custom HTML sanitizer is in use. Its quality cannot be verified here; review it and keep it updated.',
    match(c) {
      const out: string[] = [];
      if (c.sanitizer && c.renderMode === 'html') out.push('sanitizer');
      (c.columns ?? []).forEach((col, i) => {
        const mode = col.renderMode ?? c.renderMode;
        if (mode === 'html' && col.sanitizer)
          out.push(`columns[${i}].sanitizer`);
      });
      return out;
    },
  },
  {
    n: 3,
    severity: 'high',
    message:
      'The export formula guard is off. Cells starting with = + - @ can run as formulas in spreadsheets.',
    match: (c) => (c.formulaGuard === 'off' ? ['formulaGuard'] : []),
  },
  {
    n: 4,
    severity: 'high',
    message:
      'The clipboard formula guard is off. Copied text can run as formulas when pasted into a spreadsheet.',
    match: (c) =>
      c.clipboard?.formulaGuard === 'off' ? ['clipboard.formulaGuard'] : [],
  },
  {
    n: 5,
    severity: 'warning',
    message:
      'The formula guard only protects text typed cells (typed-text). Prefer prefix for untrusted data.',
    match: (c) => (c.formulaGuard === 'typed-text' ? ['formulaGuard'] : []),
  },
  {
    n: 6,
    severity: 'high',
    message:
      'Regex filtering has no usable limits. Set regex.maxLength and regex.timeBudgetMs to bound the work.',
    match(c) {
      if (c.filter?.mode !== 'regex') return [];
      const r = c.filter.regex;
      const out: string[] = [];
      if (!num(r?.maxLength)) out.push('filter.regex.maxLength');
      if (!num(r?.timeBudgetMs)) out.push('filter.regex.timeBudgetMs');
      return out;
    },
  },
  {
    n: 7,
    severity: 'warning',
    message:
      'Regex limits are raised above the recommended values (200 characters, 500 ms).',
    match(c) {
      if (c.filter?.mode !== 'regex') return [];
      const r = c.filter.regex;
      const out: string[] = [];
      if (num(r?.maxLength) && r.maxLength > 200)
        out.push('filter.regex.maxLength');
      if (num(r?.timeBudgetMs) && r.timeBudgetMs > 500)
        out.push('filter.regex.timeBudgetMs');
      return out;
    },
  },
  {
    n: 8,
    severity: 'high',
    message:
      'Filter values are persisted. Typed filter text can contain personal data and survives in browser storage.',
    match: (c) =>
      c.persistence?.enabled !== false &&
      c.persistence?.include?.filterValues === true
        ? ['persistence.include.filterValues']
        : [],
  },
  {
    n: 9,
    severity: 'info',
    message:
      'Persistence is enabled without a time to live. Set ttlMs so stale state expires.',
    match: (c) =>
      c.persistence?.enabled === true && !num(c.persistence.ttlMs)
        ? ['persistence.ttlMs']
        : [],
  },
  {
    n: 10,
    severity: 'high',
    message:
      'Exports include sensitive columns. Leave exportOptions.includeSensitive false unless the user is authorized.',
    match: (c) =>
      c.exportOptions?.includeSensitive === true
        ? ['exportOptions.includeSensitive']
        : [],
  },
  {
    n: 11,
    severity: 'warning',
    message:
      'Error debug mode is on. Stack traces and internals are shown to the user.',
    match: (c) =>
      c.errorOptions?.debugMode === true ? ['errorOptions.debugMode'] : [],
  },
  {
    n: 12,
    severity: 'warning',
    message:
      'Security events carry raw values. Keep securityEvents.redactValues true so logs hold no cell data.',
    match: (c) =>
      c.securityEvents?.redactValues === false
        ? ['securityEvents.redactValues']
        : [],
  },
  {
    n: 13,
    severity: 'warning',
    message:
      'Data URI images are allowed. Large or crafted payloads can be embedded in cell values.',
    match: (c) =>
      c.imagePolicy?.allowDataUris === true
        ? ['imagePolicy.allowDataUris']
        : [],
  },
  {
    n: 14,
    severity: 'info',
    message:
      'Pasted HTML is read through the sanitizer. Plain text paste is the safer default.',
    match: (c) =>
      c.clipboard?.pasteFormat === 'html-sanitized'
        ? ['clipboard.pasteFormat']
        : [],
  },
  {
    n: 15,
    severity: 'warning',
    message:
      'Expression limits are raised above the defaults (length 1000, depth 32, steps 10000).',
    match(c) {
      const e = c.expressionEngine;
      const out: string[] = [];
      if (num(e?.maxDepth) && e.maxDepth > 32)
        out.push('expressionEngine.maxDepth');
      if (num(e?.maxLength) && e.maxLength > 1000)
        out.push('expressionEngine.maxLength');
      if (num(e?.maxSteps) && e.maxSteps > 10000)
        out.push('expressionEngine.maxSteps');
      return out;
    },
  },
  {
    n: 16,
    severity: 'warning',
    message:
      'A sensitive column cannot be revealed safely: revealMode "none" combined with exports that include sensitive data.',
    match(c) {
      if (c.exportOptions?.includeSensitive !== true) return [];
      const out: string[] = [];
      (c.columns ?? []).forEach((col, i) => {
        if (col.sensitive === true && col.revealMode === 'none')
          out.push(`columns[${i}].revealMode`);
      });
      return out;
    },
  },
];

const pad = (n: number) => String(n).padStart(3, '0');
const WEIGHT: Record<GridSecurityFindingSeverity, number> = {
  high: 0,
  warning: 1,
  info: 2,
};

/** Stable rule catalogue (id, severity, summary) for documentation and tooling. */
export const gridSecurityRuleCatalog: readonly {
  readonly id: string;
  readonly weakenedId: string;
  readonly severity: GridSecurityFindingSeverity;
  readonly message: string;
}[] = deepFreeze(
  RULES.map((r) => ({
    id: `WG-SEC-${pad(r.n)}`,
    weakenedId: `WG-SEC-${pad(100 + r.n)}`,
    severity: r.severity,
    message: r.message,
  })),
);

/**
 * Reports configuration choices that weaken security. Deterministic: the same input returns the same
 * findings in the same order (severity, then id, then option). The preset is applied first, so
 * re-running with another preset reflects it. Pure: performs no I/O.
 */
export function runSecurityCheck(
  config: GridSecurityConfig = {},
  options: GridSecurityCheckOptions = {},
): GridSecurityCheckResult {
  const preset: GridSecurityPresetName =
    options.preset ?? config.securityPreset ?? 'default';
  const strict = preset === 'strict';
  const applied = applyGridSecurityPreset(preset, config);
  const effective = applied.options;
  const findings: GridSecurityFinding[] = [];
  const covered = new Set<string>();
  for (const rule of RULES) {
    for (const option of rule.match(effective)) {
      covered.add(option);
      findings.push({
        id: `WG-SEC-${pad(strict ? 100 + rule.n : rule.n)}`,
        severity: rule.severity,
        kind: strict ? 'weakened' : 'risk',
        option,
        message: strict
          ? `Overrides the strict preset. ${rule.message}`
          : rule.message,
        docs: `${DOCS}#wg-sec-${pad(strict ? 100 + rule.n : rule.n)}`,
      });
    }
  }
  if (strict) {
    for (const option of applied.overrides) {
      if (covered.has(option)) continue;
      findings.push({
        id: 'WG-SEC-199',
        severity: 'info',
        kind: 'weakened',
        option,
        message: 'Explicitly overrides the strict preset value.',
        docs: `${DOCS}#wg-sec-199`,
      });
    }
  }
  findings.sort(
    (a, b) =>
      WEIGHT[a.severity] - WEIGHT[b.severity] ||
      (a.id < b.id ? -1 : a.id > b.id ? 1 : 0) ||
      (a.option < b.option ? -1 : a.option > b.option ? 1 : 0),
  );
  return {
    preset,
    findings: deepFreeze(findings),
    overrides: applied.overrides,
  };
}
