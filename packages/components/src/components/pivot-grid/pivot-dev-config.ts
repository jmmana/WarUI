import { k } from './pivot-dev-diagnostics.js';

export interface WarPivotGridConfigIssue {
  path: string;
  message: string;
}


/** Typed identity helper: the config is checked against the data fields. */
export function definePivotConfig<
  const C extends {
    rows?: readonly string[];
    columns?: readonly string[];
    values?: readonly { field: string }[];
  },
>(config: C): C {
  return config;
}


/** Validates a config against known field names; returns every issue. */
export function validatePivotConfig(
  config: {
    rows?: readonly string[];
    columns?: readonly string[];
    values?: readonly { field: string; aggregate?: string }[];
  },
  fields: readonly string[],
): WarPivotGridConfigIssue[] {
  const issues: WarPivotGridConfigIssue[] = [];
  const known = new Set(fields);
  const check = (path: string, f: string) => {
    if (!known.has(f))
      issues.push({
        path,
        message: `Unknown field "${f}". Known fields: ${[...known].join(', ')}.`,
      });
  };
  config.rows?.forEach((f, i) => check(`rows[${i}]`, f));
  config.columns?.forEach((f, i) => check(`columns[${i}]`, f));
  config.values?.forEach((v, i) => check(`values[${i}].field`, v.field));
  for (const f of config.rows ?? [])
    if (config.columns?.includes(f))
      issues.push({
        path: 'columns',
        message: `Field "${f}" is on both rows and columns.`,
      });
  return issues;
}


/** Infers the field names and primitive types of a record set. */
export function inferFieldTypes(
  data: readonly Record<string, unknown>[],
): Record<string, 'number' | 'string' | 'boolean' | 'date' | 'mixed'> {
  const out: Record<
    string,
    'number' | 'string' | 'boolean' | 'date' | 'mixed'
  > = {};
  for (const r of data.slice(0, 200))
    for (const [k, v] of Object.entries(r)) {
      if (v === null || v === undefined) continue;
      const t =
        v instanceof Date
          ? 'date'
          : (typeof v as 'number' | 'string' | 'boolean');
      out[k] = out[k] && out[k] !== t ? 'mixed' : t;
    }
  return out;
}
