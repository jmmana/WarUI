import {
  validateJson,
  type JsonSchema,
  type ValidationError,
} from './command-schema.js';
import type { ViewFilter } from './command-kit.js';

export const queryAstSchemaVersion = 1;
export interface QueryAst {
  readonly schemaVersion: 1;
  readonly sort: readonly {
    readonly columnId: string;
    readonly direction: 'asc' | 'desc';
  }[];
  readonly groupBy: readonly string[];
  readonly filters: readonly ViewFilter[];
  /** True when the prompt asked to remove sorting. */
  readonly clearSort?: boolean;
}

/** The published schema of a QueryAst, with the column enum filled in from the boundary-approved columns. */
export function queryAstSchema(columns: readonly string[]): JsonSchema {
  const col = { type: 'string', enum: columns } as const;
  return {
    type: 'object',
    required: ['schemaVersion', 'sort', 'groupBy', 'filters'],
    additionalProperties: false,
    properties: {
      schemaVersion: { const: queryAstSchemaVersion },
      sort: {
        type: 'array',
        maxItems: 5,
        items: {
          type: 'object',
          required: ['columnId', 'direction'],
          additionalProperties: false,
          properties: {
            columnId: col,
            direction: { type: 'string', enum: ['asc', 'desc'] },
          },
        },
      },
      groupBy: { type: 'array', maxItems: 5, items: col },
      filters: {
        type: 'array',
        maxItems: 10,
        items: {
          type: 'object',
          required: ['columnId', 'operator', 'value'],
          additionalProperties: false,
          properties: {
            columnId: col,
            operator: {
              type: 'string',
              enum: [
                'eq',
                'neq',
                'gt',
                'gte',
                'lt',
                'lte',
                'contains',
                'between',
              ],
            },
            value: {},
          },
        },
      },
      clearSort: { type: 'boolean' },
    },
  };
}
export const validateQueryAst = (
  ast: unknown,
  columns: readonly string[],
): ValidationError[] => validateJson(queryAstSchema(columns), ast);

export interface NlOptions {
  /** Boundary-approved columns. Naming any other known column is rejected. */
  readonly columns: readonly string[];
  /** Every column of the grid, to tell an excluded column from an unknown word. Default: `columns`. */
  readonly knownColumns?: readonly string[];
  readonly synonyms?: Readonly<Record<string, readonly string[]>>;
  readonly locale?: 'en' | 'es';
  /** Relative dates resolve against this clock. Default: the real current time. */
  readonly referenceClock?: () => Date;
  /** Column used for phrases like "in the last 7 days" without a column. */
  readonly defaultDateColumn?: string;
  /** Longer prompts are refused without being scanned. Default 500 characters. */
  readonly maxPromptLength?: number;
}

export type NlResult =
  | { readonly ok: true; readonly ast: QueryAst }
  | {
      readonly ok: false;
      readonly code: 'EMPTY' | 'NO_MATCH' | 'EXCLUDED_COLUMN' | 'AMBIGUOUS';
      readonly message: string;
      readonly options?: readonly string[];
    };

const words = {
  en: {
    sort: 'sort|order',
    by: 'by',
    asc: 'ascending|asc|a-z|lowest first|smallest first',
    desc: 'descending|desc|z-a|highest first|largest first|newest first',
    group: 'group',
    gt: 'greater than|more than|over|above|bigger than|>',
    gte: 'at least|>=',
    lt: 'less than|under|below|smaller than|<',
    lte: 'at most|<=',
    contains: 'contains|includes|has',
    eq: 'is|equals|equal to|=',
    neq: 'is not|not equal to|!=',
    between: 'between',
    and: 'and',
    clear: 'clear (?:the )?sort(?:ing)?|remove (?:the )?sort(?:ing)?|unsort',
    last: 'in the last|within the last|during the last|last',
    day: 'day|days',
    week: 'week|weeks',
    month: 'month|months',
  },
  es: {
    sort: 'ordenar|ordena',
    by: 'por',
    asc: 'ascendente|asc',
    desc: 'descendente|desc',
    group: 'agrupar|agrupa',
    gt: 'mayor que|más de|mas de|por encima de|>',
    gte: 'al menos|>=',
    lt: 'menor que|menos de|por debajo de|<',
    lte: 'como máximo|como maximo|<=',
    contains: 'contiene|incluye',
    eq: 'es|igual a|=',
    neq: 'no es|distinto de|!=',
    between: 'entre',
    and: 'y',
    clear: 'limpiar (?:el )?orden|quitar (?:el )?orden',
    last: 'en los últimos|en los ultimos|durante los últimos|durante los ultimos',
    day: 'día|días|dia|dias',
    week: 'semana|semanas',
    month: 'mes|meses',
  },
} as const;

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const iso = (d: Date) => d.toISOString().slice(0, 10);
const VALUE = String.raw`("[^"]+"|'[^']+'|-?\d+(?:\.\d+)?|\S+)`;
const parseValue = (raw: string): string | number => {
  const t = raw.replace(/^["']|["']$/g, '');
  return /^-?\d+(?:\.\d+)?$/.test(t) && !/^["']/.test(raw) ? Number(t) : t;
};

/** Deterministic phrase-to-AST translation. No network, no model: the same prompt, columns and clock always give the same AST. */
export function translateNl(prompt: string, options: NlOptions): NlResult {
  const text = prompt.trim().replace(/\s+/g, ' ');
  if (!text)
    return { ok: false, code: 'EMPTY', message: 'the prompt is empty' };
  // The phrase scan is quadratic in the worst case; a prompt is a sentence, not a document.
  if (text.length > (options.maxPromptLength ?? 500))
    return { ok: false, code: 'NO_MATCH', message: 'the prompt is too long' };
  const w = words[options.locale ?? 'en'];
  const known = options.knownColumns ?? options.columns;
  const allowed = new Set(options.columns);
  const names = new Map<string, string[]>();
  const add = (name: string, id: string) => {
    const k = name.toLowerCase();
    names.set(k, [...new Set([...(names.get(k) ?? []), id])]);
  };
  for (const id of known) {
    add(id, id);
    for (const syn of options.synonyms?.[id] ?? []) add(syn, id);
  }
  const alternation = [...names.keys()]
    .sort((a, b) => b.length - a.length)
    .map(esc)
    .join('|');
  if (!alternation)
    return { ok: false, code: 'NO_MATCH', message: 'no columns are available' };
  const COL = `(${alternation})`;
  const lower = text.toLowerCase();
  const errors: {
    code: 'EXCLUDED_COLUMN' | 'AMBIGUOUS';
    message: string;
    options?: string[];
  }[] = [];
  const resolve = (name: string): string | undefined => {
    const ids = names.get(name.toLowerCase()) ?? [];
    if (ids.length > 1) {
      errors.push({
        code: 'AMBIGUOUS',
        message: `"${name}" matches several columns`,
        options: ids.filter((i) => allowed.has(i)),
      });
      return undefined;
    }
    const id = ids[0];
    if (id !== undefined && !allowed.has(id)) {
      errors.push({
        code: 'EXCLUDED_COLUMN',
        message: `column "${id}" is not shared with the assistant`,
      });
      return undefined;
    }
    return id;
  };
  const sort: { columnId: string; direction: 'asc' | 'desc' }[] = [];
  const groupBy: string[] = [];
  const filters: ViewFilter[] = [];
  let clearSort = false;
  let rest = ` ${lower} `;
  const take = (re: RegExp, fn: (m: RegExpExecArray) => void) => {
    let m: RegExpExecArray | null;
    const g = new RegExp(re.source, 'gi');
    while ((m = g.exec(rest)) !== null) {
      fn(m);
      rest =
        rest.slice(0, m.index) +
        ' '.repeat(m[0].length) +
        rest.slice(m.index + m[0].length);
      g.lastIndex = 0;
    }
  };

  take(new RegExp(`\\b(?:${w.clear})\\b`), () => {
    clearSort = true;
  });
  take(
    new RegExp(
      `\\b(?:${w.group})(?:ed)? ${w.by} ${COL}((?:(?: ${w.and} |, )${COL})*)`,
    ),
    (m) => {
      const first = resolve(m[1] as string);
      if (first) groupBy.push(first);
      for (const extra of (m[2] ?? '')
        .split(new RegExp(`(?: ${w.and} |, )`))
        .filter(Boolean)) {
        const id = resolve(extra);
        if (id) groupBy.push(id);
      }
    },
  );
  take(
    new RegExp(`\\b${COL} (?:is )?${w.between} ${VALUE} ${w.and} ${VALUE}`),
    (m) => {
      const id = resolve(m[1] as string);
      if (id)
        filters.push({
          columnId: id,
          operator: 'between',
          value: [parseValue(m[2] as string), parseValue(m[3] as string)] as [
            string | number,
            string | number,
          ],
        });
    },
  );
  take(
    new RegExp(
      `(?:\\b${COL} )?(?:${w.last}) (\\d+) (${w.day}|${w.week}|${w.month})\\b`,
    ),
    (m) => {
      const id = m[1] ? resolve(m[1]) : options.defaultDateColumn;
      if (!id) {
        if (!m[1])
          errors.push({
            code: 'AMBIGUOUS',
            message: 'which date column?',
            options: options.columns.slice(),
          });
        return;
      }
      const n = Number(m[2]);
      const unit = m[3] as string;
      const end = (options.referenceClock ?? (() => new Date()))();
      const start = new Date(end.getTime());
      if (new RegExp(`^(?:${w.day})$`).test(unit))
        start.setUTCDate(start.getUTCDate() - n);
      else if (new RegExp(`^(?:${w.week})$`).test(unit))
        start.setUTCDate(start.getUTCDate() - 7 * n);
      else start.setUTCMonth(start.getUTCMonth() - n);
      filters.push({
        columnId: id,
        operator: 'between',
        value: [iso(start), iso(end)] as [string, string],
      });
    },
  );
  for (const [key, op] of [
    ['gte', 'gte'],
    ['lte', 'lte'],
    ['neq', 'neq'],
    ['gt', 'gt'],
    ['lt', 'lt'],
    ['contains', 'contains'],
  ] as const)
    take(new RegExp(`\\b${COL} (?:is )?(?:${w[key]}) ${VALUE}`), (m) => {
      const id = resolve(m[1] as string);
      if (id)
        filters.push({
          columnId: id,
          operator: op,
          value: parseValue(m[2] as string),
        });
    });
  take(new RegExp(`\\b${COL} (?:${w.eq}) ${VALUE}`), (m) => {
    const id = resolve(m[1] as string);
    if (id)
      filters.push({
        columnId: id,
        operator: 'eq',
        value: parseValue(m[2] as string),
      });
  });
  take(new RegExp(`\\b(?:highest|largest|newest) ${COL}(?: first)?`), (m) => {
    const id = resolve(m[1] as string);
    if (id) sort.push({ columnId: id, direction: 'desc' });
  });
  take(new RegExp(`\\b(?:lowest|smallest|oldest) ${COL}(?: first)?`), (m) => {
    const id = resolve(m[1] as string);
    if (id) sort.push({ columnId: id, direction: 'asc' });
  });
  take(
    new RegExp(
      `\\b(?:${w.sort})(?:ed)?(?: ${w.by})? ${COL}(?: (${w.asc}|${w.desc}))?`,
    ),
    (m) => {
      const id = resolve(m[1] as string);
      if (!id) return;
      const dirWord = m[2] ?? '';
      sort.push({
        columnId: id,
        direction: new RegExp(`^(?:${w.desc})$`).test(dirWord) ? 'desc' : 'asc',
      });
    },
  );
  const error = errors[0];
  if (error)
    return {
      ok: false,
      code: error.code,
      message: error.message,
      ...(error.options && { options: error.options }),
    };
  if (!sort.length && !groupBy.length && !filters.length && !clearSort)
    return {
      ok: false,
      code: 'NO_MATCH',
      message: 'the prompt did not match any supported phrase',
    };
  const ast: QueryAst = {
    schemaVersion: 1,
    sort,
    groupBy,
    filters,
    ...(clearSort ? { clearSort: true } : {}),
  };
  const invalid = validateQueryAst(ast, options.columns);
  if (invalid.length)
    return {
      ok: false,
      code: 'EXCLUDED_COLUMN',
      message: invalid[0]?.message ?? 'invalid',
    };
  return { ok: true, ast };
}

const txt = (x: unknown): string =>
  typeof x === 'string' ? x : JSON.stringify(x);

/** Evaluates view filters against one row. */
export function matchesFilters(
  get: (columnId: string) => unknown,
  filters: readonly ViewFilter[],
): boolean {
  return filters.every((f) => {
    const v = get(f.columnId);
    if (v === null || v === undefined) return false;
    const cmp = (a: unknown, b: unknown) =>
      typeof a === 'number' && typeof b === 'number'
        ? a - b
        : String(a).localeCompare(String(b));
    switch (f.operator) {
      case 'eq':
        return cmp(v, f.value) === 0;
      case 'neq':
        return cmp(v, f.value) !== 0;
      case 'gt':
        return cmp(v, f.value) > 0;
      case 'gte':
        return cmp(v, f.value) >= 0;
      case 'lt':
        return cmp(v, f.value) < 0;
      case 'lte':
        return cmp(v, f.value) <= 0;
      case 'contains':
        return txt(v).toLowerCase().includes(txt(f.value).toLowerCase());
      case 'between': {
        // The schema leaves `value` open, so a provider may send anything here.
        if (!Array.isArray(f.value) || f.value.length !== 2) return false;
        const [lo, hi] = f.value as readonly [string | number, string | number];
        return cmp(v, lo) >= 0 && cmp(v, hi) <= 0;
      }
    }
  });
}
