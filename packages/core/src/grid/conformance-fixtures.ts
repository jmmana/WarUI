import { conformanceAstVersion, conformanceFixtureSpecs, seedDataset, type ConformanceFixtureSpec, type SeedRow } from './conformance-seed.js';
import { evaluateQuery } from './query-evaluator.js';
import { toGraphQL } from './graphql-translator.js';
import { toOData } from './odata-translator.js';
import { toSql } from './sql-translator.js';

export { seedDataset, conformanceAstVersion, type SeedRow };

/** Ordered result IDs recorded by executing the reference SQL on SQLite (see query-conformance.test.ts). Fixture version equals the AST version. */
const expectedIds: Readonly<Record<string, readonly number[]>> = {
  'eq-text': [3, 7, 11, 15, 19, 23, 27],
  'neq-text': [1, 2, 4, 5, 6, 8, 9, 10, 12, 13, 14, 16, 17, 18, 20, 21, 22, 24, 25, 26, 28, 29, 30],
  'range': [2, 3, 8, 9, 14, 15, 21, 27],
  'or-group': [4, 6, 8, 12, 16, 18, 20, 24, 28, 30],
  'in-list': [1, 4, 5, 8, 9, 12, 13, 16, 17, 20, 21, 24, 25, 28, 29],
  'null-compare': [1, 2, 3, 5, 6, 9, 10, 11, 13, 15, 17, 18, 19, 22, 23, 24, 25, 26, 29, 30],
  'null-neq': [2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 13, 15, 16, 17, 18, 19, 20, 22, 23, 24, 25, 26, 27, 29, 30],
  'is-null': [7, 14, 21, 28],
  'eq-null': [7, 14, 21, 28],
  'contains-ci': [3, 6, 13, 23, 26],
  'starts-with': [13],
  'quote-literal': [15],
  'sort-asc-nulls-last': [27, 4, 8, 12, 16, 20, 24, 1, 5, 9, 13, 17, 25, 2, 29, 6, 10, 18, 22, 26, 3, 30, 11, 15, 19, 23, 7, 14, 21, 28],
  'sort-desc-nulls-first': [7, 14, 21, 28, 23, 19, 15, 11, 30, 3, 26, 22, 18, 10, 6, 29, 2, 25, 17, 13, 9, 5, 1, 24, 20, 16, 12, 8, 4, 27],
  'multi-sort': [12, 24, 4, 16, 28, 8, 20, 11, 23, 3, 15, 27, 7, 19, 6, 18, 30, 10, 22, 2, 14, 26, 5, 17, 29, 9, 21, 1, 13, 25],
  'page-2': [2, 27, 21, 15, 9],
};

export interface ConformanceFixture extends ConformanceFixtureSpec {
  readonly astVersion: number;
  readonly expectedIds: readonly number[];
}

export const conformanceFixtures: readonly ConformanceFixture[] = Object.freeze(
  conformanceFixtureSpecs.map((s) => Object.freeze({ ...s, astVersion: conformanceAstVersion, expectedIds: expectedIds[s.id] ?? [] })),
);

/** A runner returns ordered IDs (executing runners) or throws (translation-only runners report translation success). */
export type ConformanceRunner = (fixture: ConformanceFixture) => readonly number[] | 'translated';

export interface ConformanceCell { readonly fixture: string; readonly runner: string; readonly status: 'pass' | 'fail' | 'translated'; readonly expected: readonly number[]; readonly actual: readonly number[] | string }
export interface ConformanceReport { readonly astVersion: number; readonly cells: readonly ConformanceCell[]; readonly passed: number; readonly failed: number }

const idMap = { id: 'id', name: 'name', age: 'age', city: 'city', score: 'score', joined: 'joined' };

export function runConformance(runners: Readonly<Record<string, ConformanceRunner>>, category?: ConformanceFixture['category']): ConformanceReport {
  const cells: ConformanceCell[] = [];
  for (const fx of conformanceFixtures) {
    if (category && fx.category !== category) continue;
    for (const [runner, run] of Object.entries(runners)) {
      try {
        const actual = run(fx);
        if (actual === 'translated') cells.push({ fixture: fx.id, runner, status: 'translated', expected: fx.expectedIds, actual });
        else cells.push({ fixture: fx.id, runner, status: JSON.stringify(actual) === JSON.stringify(fx.expectedIds) ? 'pass' : 'fail', expected: fx.expectedIds, actual });
      } catch (e) {
        cells.push({ fixture: fx.id, runner, status: 'fail', expected: fx.expectedIds, actual: e instanceof Error ? e.message : 'error' });
      }
    }
  }
  return { astVersion: conformanceAstVersion, cells, passed: cells.filter((c) => c.status !== 'fail').length, failed: cells.filter((c) => c.status === 'fail').length };
}

/** Reference runners: the client evaluator executes; the SQL, OData and GraphQL translators prove the fixture translates. */
export const referenceRunners: Readonly<Record<string, ConformanceRunner>> = {
  clientEvaluator: (fx) => evaluateQuery(seedDataset as SeedRow[], fx.request).map((r) => r.id),
  sqlTranslator: (fx) => { toSql({ request: fx.request }, { sqlDialect: 'sqlite', columnMap: idMap, tableSource: 'people' }); return 'translated'; },
  odataTranslator: (fx) => { toOData({ request: fx.request }, { columnMap: idMap }); return 'translated'; },
  graphqlTranslator: (fx) => { toGraphQL({ request: fx.request }, { columnMap: idMap, rootField: 'people' }); return 'translated'; },
};
