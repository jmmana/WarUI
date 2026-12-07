import type { FilterAstLiteral, FilterAstNode } from './filter-ast-guard.js';
import { TranslationError, columnOf, validateForTranslation, type ColumnMap, type TranslatorInput } from './translator-core.js';

export interface LinqOptions {
  /** Field to C# member path, e.g. { name: 'Name', city: 'Address.City' }. Mirrors QueryFieldMap<T>.Map(x => x.Prop). */
  readonly columnMap: ColumnMap;
  /** Provider capability flags. Unsupported constructs fail at translation. */
  readonly caseInsensitive?: 'tolower' | 'collation';
}

export interface LinqResult {
  /** Lambda text, for example: x => (x.Age >= p0 && x.Name.ToLower().Contains(p1)). Constants are named parameters. */
  readonly lambda: string;
  readonly constants: Readonly<Record<string, string | number | boolean | null>>;
  readonly orderBy: readonly string[];
  readonly skip: number;
  readonly take: number;
}

/**
 * Reference preview of the C# expression tree the .NET package builds. Members come only from the map
 * (compiled member expressions in C#), and every constant is a named parameter so providers parameterize it.
 * This emits text for documentation and golden fixtures; the C# package itself lives outside this repository.
 */
export function toLinq(input: TranslatorInput, options: LinqOptions): LinqResult {
  validateForTranslation(input, options.columnMap);
  const constants: Record<string, FilterAstLiteral> = {};
  const konst = (v: FilterAstLiteral) => {
    const key = `p${Object.keys(constants).length}`;
    constants[key] = v;
    return key;
  };
  const member = (f: string) => `x.${columnOf(options.columnMap, f).column}`;
  const ci = (s: string) => (options.caseInsensitive === 'collation' ? s : `${s}.ToLower()`);
  const ops = { eq: '==', neq: '!=', lt: '<', lte: '<=', gt: '>', gte: '>=' } as const;
  const cond = (n: FilterAstNode): string => {
    if (n.type === 'group') {
      if (!n.children.length) return n.op === 'and' ? 'true' : 'false';
      return `(${n.children.map(cond).join(n.op === 'and' ? ' && ' : ' || ')})`;
    }
    const m = member(n.field);
    const v = n.value as FilterAstLiteral;
    switch (n.operator) {
      case 'isNull': return `${m} == null`;
      case 'contains': return `${ci(m)}.Contains(${ci(konst(String(v)))})`;
      case 'startsWith': return `${ci(m)}.StartsWith(${ci(konst(String(v)))})`;
      case 'in': {
        const list = (Array.isArray(n.value) ? n.value : []) as FilterAstLiteral[];
        return list.length ? `(${list.map((e) => `${m} == ${konst(e)}`).join(' || ')})` : 'false';
      }
      default: return `${m} ${ops[n.operator]} ${konst(v)}`;
    }
  };
  if ((input.groupBy?.length ?? 0) > 0) throw new TranslationError('UNSUPPORTED_FEATURE', 'grouping is not translated by the LINQ reference');
  const filter = input.request.filterModel ? cond(input.request.filterModel) : 'true';
  return {
    lambda: `x => ${filter}`,
    constants,
    orderBy: input.request.sortModel.map((s, i) => `${i === 0 ? 'OrderBy' : 'ThenBy'}${s.direction === 'desc' ? 'Descending' : ''}(x => ${member(s.field)})`),
    skip: input.request.startRow,
    take: input.request.endRow - input.request.startRow,
  };
}
