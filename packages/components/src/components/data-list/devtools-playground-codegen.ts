export type WarDataListControlSchema = Record<
  string,
  {
    type: 'boolean' | 'number' | 'choice';
    default: string | number | boolean;
    options?: readonly string[];
  }
>;


export function encodeListPlayground(
  values: Record<string, string | number | boolean>,
  schema: WarDataListControlSchema,
): string {
  const params = new URLSearchParams();
  for (const [name, value] of Object.entries(values))
    if (name in schema && value !== schema[name]!.default)
      params.set(name, String(value));
  return params.toString();
}


export function decodeListPlayground(
  query: string,
  schema: WarDataListControlSchema,
): Record<string, string | number | boolean> {
  const params = new URLSearchParams(query);
  const out: Record<string, string | number | boolean> = {};
  for (const [name, control] of Object.entries(schema)) {
    const raw = params.get(name);
    let value: string | number | boolean = control.default;
    if (raw !== null) {
      if (control.type === 'boolean') value = raw === 'true';
      else if (control.type === 'number') {
        const n = Number(raw);
        value = Number.isFinite(n) ? n : control.default;
      } else if (!control.options || control.options.includes(raw)) value = raw;
    }
    out[name] = value;
  }
  return out;
}


export type WarDataListSourceBinding =
  'html' | 'react' | 'vue' | 'angular' | 'svelte' | 'solid';


/** Source generated for each binding from the same configuration (F17). */
export function generateSource(
  binding: WarDataListSourceBinding,
  props: Record<string, string | number | boolean>,
): string {
  const entries = Object.entries(props);
  const attr = (name: string, v: string | number | boolean) =>
    v === true
      ? name
      : typeof v === 'string'
        ? `${name}="${v}"`
        : `${name}="${String(v)}"`;
  switch (binding) {
    case 'react':
      return `<WarDataList ${entries.map(([k, v]) => (typeof v === 'string' ? `${k}="${v}"` : `${k}={${String(v)}}`)).join(' ')} />`;
    case 'vue':
      return `<WarDataList ${entries.map(([k, v]) => (typeof v === 'string' ? `${k}="${v}"` : `:${k}="${String(v)}"`)).join(' ')} />`;
    case 'angular':
      return `<war-data-list ${entries.map(([k, v]) => (typeof v === 'string' ? `${k}="${v}"` : `[${k}]="${String(v)}"`)).join(' ')}></war-data-list>`;
    case 'svelte':
    case 'solid':
      return `<WarDataList ${entries.map(([k, v]) => (typeof v === 'string' ? `${k}="${v}"` : `${k}={${String(v)}}`)).join(' ')} />`;
    default:
      return `<war-data-list ${entries
        .map(([k, v]) =>
          attr(
            k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`),
            v,
          ),
        )
        .join(' ')}></war-data-list>`;
  }
}


export interface WarDataListBehaviourSpec {
  statement: string;
  given: string;
  when: string;
  then: string;
  test?: string;
}


/** Parses "Given ... When ... Then ..." statements (F18). */
export function parseBehaviourSpec(
  line: string,
  test?: string,
): WarDataListBehaviourSpec | undefined {
  const match = /^given\s+(.+?)\s*,?\s+when\s+(.+?)\s*,?\s+then\s+(.+)$/i.exec(
    line.trim(),
  );
  if (!match) return undefined;
  return {
    statement: line.trim(),
    given: match[1]!,
    when: match[2]!,
    then: match[3]!,
    test,
  };
}


export function verifiedBadge(
  specs: readonly WarDataListBehaviourSpec[],
  passing: ReadonlySet<string>,
): { verified: number; total: number; unlinked: string[] } {
  return {
    verified: specs.filter((s) => s.test && passing.has(s.test)).length,
    total: specs.length,
    unlinked: specs.filter((s) => !s.test).map((s) => s.statement),
  };
}


export const WAR_DATA_LIST_ERROR_CODES = {
  'WDL-E001': 'data source request failed',
  'WDL-E002': 'item render failed',
  'WDL-E003': 'invalid item key',
} as const;

export type WarDataListErrorCode = keyof typeof WAR_DATA_LIST_ERROR_CODES;


export interface WarDataListError {
  code: WarDataListErrorCode;
  message: string;
  cause?: unknown;
  itemKey?: PropertyKey;
}


export function createListError(
  code: WarDataListErrorCode,
  cause?: unknown,
  itemKey?: PropertyKey,
): WarDataListError {
  return { code, message: WAR_DATA_LIST_ERROR_CODES[code], cause, itemKey };
}


/** Runs a render function, converting a throw into a per-item error (F19). */
export function guardItem<T>(
  render: () => T,
  fallback: (error: WarDataListError) => T,
  onError: (error: WarDataListError) => void,
  itemKey?: PropertyKey,
): T {
  try {
    return render();
  } catch (cause) {
    const error = createListError('WDL-E002', cause, itemKey);
    onError(error);
    return fallback(error);
  }
}


export function summarizeMarks(
  measures: readonly { name: string; duration: number }[],
  budgets: Record<string, number> = {},
) {
  const byName: Record<string, { count: number; total: number; max: number }> =
    {};
  for (const m of measures) {
    if (!m.name.startsWith('war-datalist:')) continue;
    const slot = (byName[m.name] ??= { count: 0, total: 0, max: 0 });
    slot.count++;
    slot.total += m.duration;
    slot.max = Math.max(slot.max, m.duration);
  }
  const violations = Object.entries(budgets)
    .filter(([name, limit]) => (byName[name]?.max ?? 0) > limit)
    .map(([name]) => name);
  return { byName, violations, passed: violations.length === 0 };
}


export interface WarDataListScaffoldPlan {
  files: string[];
  commands: string[];
}


export function planScaffold(options: {
  template: 'basic' | 'virtualized' | 'server';
  binding: WarDataListSourceBinding;
  withTests?: boolean;
  noGit?: boolean;
}): WarDataListScaffoldPlan {
  const ext =
    options.binding === 'react' || options.binding === 'solid'
      ? 'tsx'
      : options.binding === 'vue'
        ? 'vue'
        : options.binding === 'svelte'
          ? 'svelte'
          : 'ts';
  const files = [
    'package.json',
    `src/app.${ext}`,
    `src/data-${options.template}.ts`,
  ];
  if (options.withTests) files.push('src/app.test.ts');
  const commands = options.noGit ? [] : ['git init'];
  commands.push('pnpm install');
  return { files, commands };
}
