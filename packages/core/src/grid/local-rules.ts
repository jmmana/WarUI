import type { AiProviderAdapter, ContextPayload } from './command-kit.js';
import { translateNl, type NlOptions } from './nl-query.js';

export interface LocalRule {
  readonly name: string;
  readonly pattern: RegExp;
  build(
    match: RegExpExecArray,
    columns: readonly string[],
  ): readonly Record<string, unknown>[];
}

export interface LocalRuleProvider extends AiProviderAdapter {
  /** Custom synonyms apply immediately to the next translation. */
  addSynonym(columnId: string, word: string): void;
  readonly grammar: LocalRule[];
  readonly locale: 'en' | 'es';
}

/** Phrases the built-in grammar understands (English). The test-suite runs every entry. */
export const localRulePhraseCoverage: readonly {
  readonly phrase: string;
  readonly expect: string;
}[] = [
  { phrase: 'sort by age', expect: 'sort age asc' },
  { phrase: 'sort by age descending', expect: 'sort age desc' },
  { phrase: 'highest age first', expect: 'sort age desc' },
  { phrase: 'group by company', expect: 'group company' },
  { phrase: 'age greater than 30', expect: 'filter age gt 30' },
  { phrase: 'age between 20 and 40', expect: 'filter age between 20,40' },
  { phrase: 'name contains ana', expect: 'filter name contains ana' },
  { phrase: 'clear sorting', expect: 'clearSort' },
  {
    phrase: 'age over 30 and sort by name',
    expect: 'filter age gt 30; sort name asc',
  },
];

/**
 * Rule-based provider that runs entirely in the page: it reads only the prompt and the boundary-approved column list,
 * never cell values, and makes no network request. Output is deterministic.
 */
export function createLocalRuleProvider(
  options: {
    readonly locale?: 'en' | 'es';
    readonly synonyms?: Record<string, string[]>;
    readonly knownColumns?: readonly string[];
    readonly referenceClock?: () => Date;
    readonly defaultDateColumn?: string;
    readonly grammar?: LocalRule[];
  } = {},
): LocalRuleProvider {
  const synonyms: Record<string, string[]> = Object.fromEntries(
    Object.entries(options.synonyms ?? {}).map(([k, v]) => [k, [...v]]),
  );
  const grammar = options.grammar ?? [];
  const locale = options.locale ?? 'en';
  return {
    locale,
    grammar,
    capabilities: { clarification: true },
    addSynonym(columnId, word) {
      (synonyms[columnId] ??= []).push(word);
    },
    translate(payload: ContextPayload) {
      const columns = payload.columns.map((c) => c.id);
      for (const rule of grammar) {
        const m = rule.pattern.exec(payload.prompt);
        if (m) return Promise.resolve({ commands: rule.build(m, columns) });
      }
      const nl: NlOptions = {
        columns,
        ...(options.knownColumns && { knownColumns: options.knownColumns }),
        synonyms,
        locale,
        ...(options.referenceClock && {
          referenceClock: options.referenceClock,
        }),
        ...(options.defaultDateColumn && {
          defaultDateColumn: options.defaultDateColumn,
        }),
      };
      const r = translateNl(payload.prompt, nl);
      if (!r.ok) return Promise.resolve({ commands: [] });
      const { sort, groupBy, filters, clearSort } = r.ast;
      const cmds: Record<string, unknown>[] = [];
      if (clearSort && !sort.length && !groupBy.length && !filters.length)
        cmds.push({ op: 'clearSort' });
      else
        cmds.push({
          op: 'setView',
          ...(clearSort || sort.length ? { sort } : {}),
          ...(groupBy.length && { groupBy }),
          ...(filters.length && { filters }),
        });
      return Promise.resolve({ commands: cmds });
    },
  };
}
