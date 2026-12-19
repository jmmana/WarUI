// TEXT-A14-F10 / F11 / F13: state matrix manifest, pixel diff, axe outcomes
export interface WarTextBoxMatrixCell {
  id: string;
  config: Record<string, string | boolean>;
}

export function warTextBoxStateMatrix(
  axes: Readonly<Record<string, readonly (string | boolean)[]>>,
): WarTextBoxMatrixCell[] {
  let cells: Record<string, string | boolean>[] = [{}];
  for (const [k, values] of Object.entries(axes))
    cells = cells.flatMap((c) => values.map((v) => ({ ...c, [k]: v })));
  return cells.map((config) => ({
    id: Object.entries(config)
      .map(([k, v]) => `${k}-${String(v)}`)
      .join('_'),
    config,
  }));
}

export const warTextBoxStateAxes = {
  size: ['sm', 'md', 'lg'],
  invalid: [false, true],
  disabled: [false, true],
  clearable: [false, true],
} as const;

export const warTextBoxEnvironmentAxes = {
  theme: ['light', 'dark'],
  dir: ['ltr', 'rtl'],
  density: ['compact', 'standard', 'comfortable'],
  forcedColors: [false, true],
  zoom: ['100', '200'],
} as const;

export function warTextBoxPixelDiff(
  a: ArrayLike<number>,
  b: ArrayLike<number>,
  threshold = 0,
): { percent: number; failing: boolean } {
  const n = Math.max(a.length, b.length) / 4;
  let diff = 0;
  for (let i = 0; i < Math.max(a.length, b.length); i += 4)
    for (let c = 0; c < 4; c++)
      if ((a[i + c] ?? -1) !== (b[i + c] ?? -2)) {
        diff++;
        break;
      }
  const ratio = n === 0 ? 0 : diff / n;
  return {
    percent: Math.round(ratio * 10000) / 100,
    failing: ratio > threshold,
  };
}

export interface WarTextBoxAxeOutcome {
  cell: string;
  rule: string;
  node: string;
  exception?: { reason: string; issue: string };
}

export function warTextBoxAxeReport(
  outcomes: readonly WarTextBoxAxeOutcome[],
  showExceptions = false,
) {
  return [...outcomes]
    .filter((o) => showExceptions || !o.exception)
    .sort((a, b) => Number(!!a.exception) - Number(!!b.exception));
}

export const warTextBoxAxeAdvice: Readonly<Record<string, string>> = {
  label: 'Set the label property or provide aria-label.',
  'aria-valid-attr-value':
    'aria-describedby must reference existing ids; use helperText or errorText instead of custom ids.',
  'color-contrast': 'Use theme tokens that meet 4.5:1 (see textBoxContrast).',
};

export const warTextBoxAxeRuleSets = [
  'wcag2a',
  'wcag2aa',
  'wcag21aa',
  'wcag22aa',
] as const;

export function warTextBoxSabotage(
  kind: 'label' | 'describedby' | 'contrast',
): { rule: string; node: string; advice: string } {
  const rule =
    kind === 'label'
      ? 'label'
      : kind === 'describedby'
        ? 'aria-valid-attr-value'
        : 'color-contrast';
  return { rule, node: 'input', advice: warTextBoxAxeAdvice[rule]! };
}

// TEXT-A14-F16: playground source + share URL
export function warTextBoxPlaygroundSource(
  props: Readonly<Record<string, string | number | boolean>>,
  defaults: Readonly<Record<string, string | number | boolean>>,
  framework: 'html' | 'react' = 'html',
): string {
  const entries = Object.entries(props).filter(([k, v]) => defaults[k] !== v);
  if (framework === 'react')
    return `<WarTextBox${entries.map(([k, v]) => (typeof v === 'string' ? ` ${k}="${v}"` : ` ${k}={${String(v)}}`)).join('')} />`;
  const kebab = (k: string): string =>
    k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
  return `<war-text-box${entries.map(([k, v]) => (v === true ? ` ${kebab(k)}` : ` ${kebab(k)}="${String(v)}"`)).join('')}></war-text-box>`;
}

export const warTextBoxPlaygroundEncode = (
  props: Readonly<Record<string, string | number | boolean>>,
): string => encodeURIComponent(JSON.stringify(props));
export function warTextBoxPlaygroundDecode(
  hash: string,
): Record<string, string | number | boolean> {
  try {
    const v: unknown = JSON.parse(decodeURIComponent(hash));
    return v !== null && typeof v === 'object' && !Array.isArray(v)
      ? (v as Record<string, string | number | boolean>)
      : {};
  } catch {
    return {};
  }
}

// TEXT-A14-F19: migration mapping
export const warTextBoxMigrationMap: Readonly<
  Record<string, { to: string; note?: string }>
> = {
  onChange: {
    to: 'onValueChange',
    note: 'Receives { value }, not an event; read detail.value.',
  },
  helperText: { to: 'helperText' },
  error: { to: 'invalid', note: 'Boolean flag; put the message in errorText.' },
  errorMessage: { to: 'errorText' },
  maxlength: { to: 'maxLength' },
  readOnly: { to: 'readonly' },
  clearButton: { to: 'clearable' },
  'data-testid': { to: 'testId' },
};

export function warTextBoxMigrate(props: Readonly<Record<string, unknown>>) {
  const config: Record<string, unknown> = {};
  const differences: string[] = [];
  const unknown: string[] = [];
  for (const [k, v] of Object.entries(props)) {
    const rule = warTextBoxMigrationMap[k];
    if (!rule) {
      unknown.push(k);
      continue;
    }
    config[rule.to] = v;
    if (rule.note) differences.push(`${k} -> ${rule.to}: ${rule.note}`);
  }
  return { config, differences, unknown };
}

// TEXT-A14-F21: changelog + deprecation lifecycle
export interface WarTextBoxChangelogEntry {
  version: string;
  category: 'added' | 'changed' | 'deprecated' | 'removed' | 'fixed';
  text: string;
  stability?: 'stable' | 'experimental';
}

export const warTextBoxChangelog: readonly WarTextBoxChangelogEntry[] = [
  {
    version: '0.3.0',
    category: 'deprecated',
    text: 'maxlength alias is deprecated; use maxLength.',
  },
  {
    version: '0.2.0',
    category: 'added',
    text: 'counter modes and locator helper',
    stability: 'stable',
  },
  {
    version: '0.1.0',
    category: 'added',
    text: 'initial release',
    stability: 'stable',
  },
];

export const versionKey = (v: string): number[] => v.split('.').map(Number);

export function warTextBoxFilterChangelog(
  entries: readonly WarTextBoxChangelogEntry[],
  range: { from?: string; to?: string } = {},
  category?: string,
) {
  const cmp = (a: string, b: string): number => {
    const x = versionKey(a),
      y = versionKey(b);
    for (let i = 0; i < 3; i++)
      if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) - (y[i] ?? 0);
    return 0;
  };
  return entries.filter(
    (e) =>
      (!range.from || cmp(e.version, range.from) >= 0) &&
      (!range.to || cmp(e.version, range.to) <= 0) &&
      (!category || e.category === category),
  );
}

export const warTextBoxDeprecations: Readonly<
  Record<string, { replacement: string; removal: string; code: string }>
> = {
  maxlength: {
    replacement: 'maxLength',
    removal: '1.0.0',
    code: 'WAR-TEXT-DEP-MAXLENGTH',
  },
};

export const warned = new Set<string>();

export function warTextBoxResolveDeprecated(
  props: Readonly<Record<string, unknown>>,
  warn: (message: string) => void,
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(props)) {
    const d = warTextBoxDeprecations[k];
    if (!d) {
      out[k] = v;
      continue;
    }
    if (!warned.has(k)) {
      warned.add(k);
      warn(
        `${d.code}: "${k}" is deprecated, use "${d.replacement}" (removed in ${d.removal})`,
      );
    }
    if (!(d.replacement in props)) out[d.replacement] = v;
  }
  return out;
}

export function warTextBoxResetDeprecationWarnings(): void {
  warned.clear();
}
