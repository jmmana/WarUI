import { getFieldTypes } from './pivot-dev-config.js';

export interface WarPivotGridDiagnostic {
  code: string;
  message: string;
  severity: 'warning' | 'info';
}


/** Dev-mode checks of a configuration against the data. */
export function getConfigDiagnostics(
  props: {
    rows?: readonly string[];
    columns?: readonly string[];
    values?: readonly { field: string; aggregate?: string }[];
    data?: readonly Record<string, unknown>[] | null;
  },
  recordCount = props.data?.length ?? 0,
): WarPivotGridDiagnostic[] {
  const out: WarPivotGridDiagnostic[] = [];
  const types = props.data ? getFieldTypes(props.data) : {};
  const known = Object.keys(types);
  for (const f of [...(props.rows ?? []), ...(props.columns ?? [])])
    if (known.length && !known.includes(f))
      out.push({
        code: 'unknown-field',
        severity: 'warning',
        message: `Field "${f}" is not in the data. Did you mean "${getClosestWord(f, known)}"?`,
      });
  for (const v of props.values ?? []) {
    if (known.length && !known.includes(v.field))
      out.push({
        code: 'unknown-field',
        severity: 'warning',
        message: `Value field "${v.field}" is not in the data. Did you mean "${getClosestWord(v.field, known)}"?`,
      });
    else if (types[v.field] === 'string' && (v.aggregate ?? 'sum') === 'sum')
      out.push({
        code: 'sum-of-text',
        severity: 'warning',
        message: `"${v.field}" holds text; sum needs numbers. Use count or convert the field.`,
      });
  }
  if (!props.values?.length)
    out.push({
      code: 'no-values',
      severity: 'info',
      message: 'No value fields: the grid shows only headers.',
    });
  if (recordCount > 100000)
    out.push({
      code: 'large-data',
      severity: 'info',
      message: 'More than 100000 records: enable the worker option.',
    });
  return out;
}


function getClosestWord(word: string, list: readonly string[]): string {
  const d = (a: string, b: string) => {
    const m = Array.from({ length: a.length + 1 }, (_, i) => [
      i,
      ...Array<number>(b.length).fill(0),
    ]);
    for (let j = 1; j <= b.length; j += 1) m[0]![j] = j;
    for (let i = 1; i <= a.length; i += 1)
      for (let j = 1; j <= b.length; j += 1)
        m[i]![j] = Math.min(
          m[i - 1]![j]! + 1,
          m[i]![j - 1]! + 1,
          m[i - 1]![j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1),
        );
    return m[a.length]![b.length]!;
  };
  return [...list].sort((x, y) => d(word, x) - d(word, y))[0] ?? '';
}


/** Bug report: configuration, environment and a redacted data sample. */
export function createBugReport(input: {
  props: Record<string, unknown>;
  data: readonly Record<string, unknown>[];
  sample?: number;
  redact?: boolean;
  environment?: Record<string, string>;
}): {
  version: number;
  config: Record<string, unknown>;
  sample: Record<string, unknown>[];
  environment: Record<string, string>;
  redacted: boolean;
} {
  const redact = input.redact !== false;
  const sample = input.data
    .slice(0, input.sample ?? 20)
    .map((r) =>
      Object.fromEntries(
        Object.entries(r).map(([k, v]) => [
          k,
          redact && typeof v === 'string'
            ? 'x'.repeat(Math.min(v.length, 8))
            : v,
        ]),
      ),
    );
  const config = Object.fromEntries(
    Object.entries(input.props).filter(
      ([, v]) => typeof v !== 'function' && isDefined(v),
    ),
  );
  return {
    version: 1,
    config,
    sample,
    environment: input.environment ?? {},
    redacted: redact,
  };
}

/** Tells whether a value is not undefined. */
export const isDefined = (v: unknown) => v !== undefined;


export interface WarPivotGridLicenseInfo {
  license: 'MIT';
  premiumFeatures: false;
  telemetry: false;
  networkRequests: 'none';
  watermark: false;
}


export const pivotLicenseInfo: WarPivotGridLicenseInfo = {
  license: 'MIT',
  premiumFeatures: false,
  telemetry: false,
  networkRequests: 'none',
  watermark: false,
};
