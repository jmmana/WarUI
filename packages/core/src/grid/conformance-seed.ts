import { createServerRowRequest, type FilterAstNode, type FilterAstSort, type ServerRowRequest } from './filter-ast-guard.js';
import { astVersion } from './query-ast.js';

/** Original seed data, Apache-2.0 like the rest of WarUI. ASCII only so binary and database collations agree. */
export interface SeedRow { id: number; name: string; age: number; city: string; score: number | null; joined: string }
const names = ['Ada', 'Bruno', 'Carla', 'Diego', 'Elena', 'Farid', 'Gloria', 'Hugo', 'Irene', 'Jonas', 'Kira', 'Luis', 'Mara', 'Nico', "O'Neil", 'Paula', 'Quinn', 'Rosa', 'Sven', 'Tania'];
const cities = ['Lima', 'Oslo', 'Quito', 'Turin'];
export const seedDataset: readonly SeedRow[] = Object.freeze(
  Array.from({ length: 30 }, (_, i) => {
    const id = i + 1;
    return Object.freeze({
      id,
      name: `${names[i % names.length]}${i >= names.length ? ' Jr' : ''}`,
      age: 18 + ((id * 7) % 43),
      city: cities[(id * 3) % cities.length] as string,
      score: id % 7 === 0 ? null : (id * 13) % 50,
      joined: `20${20 + (id % 6)}-${String((id % 12) + 1).padStart(2, '0')}-${String((id % 27) + 1).padStart(2, '0')}`,
    });
  }),
);

export interface ConformanceFixtureSpec {
  readonly id: string;
  readonly category: 'filter' | 'sort' | 'paging' | 'null' | 'text';
  readonly features: readonly string[];
  readonly request: ServerRowRequest;
}
const f = (filterModel: FilterAstNode | null, sortModel: FilterAstSort[] = [{ field: 'id', direction: 'asc' }], startRow = 0, endRow = 100): ServerRowRequest =>
  createServerRowRequest({ filterModel, sortModel, startRow, endRow });
const c = (field: string, operator: 'eq' | 'neq' | 'lt' | 'lte' | 'gt' | 'gte' | 'contains' | 'startsWith' | 'isNull', value?: string | number | null): FilterAstNode =>
  value === undefined ? { type: 'condition', field, operator } : { type: 'condition', field, operator, value };

export const conformanceFixtureSpecs: readonly ConformanceFixtureSpec[] = [
  { id: 'eq-text', category: 'filter', features: ['eq'], request: f(c('city', 'eq', 'Oslo')) },
  { id: 'neq-text', category: 'filter', features: ['neq'], request: f(c('city', 'neq', 'Oslo')) },
  { id: 'range', category: 'filter', features: ['gte', 'lt', 'and'], request: f({ type: 'group', op: 'and', children: [c('age', 'gte', 30), c('age', 'lt', 40)] }) },
  { id: 'or-group', category: 'filter', features: ['or', 'eq'], request: f({ type: 'group', op: 'or', children: [c('city', 'eq', 'Lima'), c('age', 'gt', 55)] }) },
  { id: 'in-list', category: 'filter', features: ['in'], request: f({ type: 'condition', field: 'city', operator: 'in', value: ['Lima', 'Turin'] }) },
  { id: 'null-compare', category: 'null', features: ['gt', 'null-three-valued'], request: f(c('score', 'gt', 10)) },
  { id: 'null-neq', category: 'null', features: ['neq', 'null-three-valued'], request: f(c('score', 'neq', 13)) },
  { id: 'is-null', category: 'null', features: ['isNull'], request: f(c('score', 'isNull')) },
  { id: 'eq-null', category: 'null', features: ['eq', 'null-literal'], request: f(c('score', 'eq', null)) },
  { id: 'contains-ci', category: 'text', features: ['contains', 'case-insensitive'], request: f(c('name', 'contains', 'AR')) },
  { id: 'starts-with', category: 'text', features: ['startsWith', 'case-insensitive'], request: f(c('name', 'startsWith', 'ma')) },
  { id: 'quote-literal', category: 'text', features: ['eq', 'quote-escaping'], request: f(c('name', 'eq', "O'Neil")) },
  { id: 'sort-asc-nulls-last', category: 'sort', features: ['sort', 'nulls-last'], request: f(null, [{ field: 'score', direction: 'asc' }, { field: 'id', direction: 'asc' }]) },
  { id: 'sort-desc-nulls-first', category: 'sort', features: ['sort', 'nulls-first'], request: f(null, [{ field: 'score', direction: 'desc' }, { field: 'id', direction: 'asc' }]) },
  { id: 'multi-sort', category: 'sort', features: ['sort', 'multi-key'], request: f(null, [{ field: 'city', direction: 'asc' }, { field: 'age', direction: 'desc' }, { field: 'id', direction: 'asc' }]) },
  { id: 'page-2', category: 'paging', features: ['paging', 'sort'], request: f(c('age', 'gte', 25), [{ field: 'age', direction: 'asc' }, { field: 'id', direction: 'asc' }], 5, 10) },
] satisfies readonly ConformanceFixtureSpec[];
export const conformanceAstVersion = astVersion;
