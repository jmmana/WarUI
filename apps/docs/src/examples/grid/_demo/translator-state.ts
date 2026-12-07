import { createServerRowRequest, type ColumnMap, type FilterAstNode, type GridApi, type ServerRowRequest } from '@warlockcode/warui-core';

/** Field names as the client knows them, mapped to database columns. */
export const peopleColumnMap: ColumnMap = {
  Name: 'full_name',
  Age: { column: 'age', type: 'number' },
  Company: 'company',
  Registered: { column: 'registered_on', type: 'date' },
};

export interface TranslatorFilters {
  readonly name: string;
  readonly minAge: number;
  readonly limit: number;
}

/** Builds the untrusted request the translators receive, from the grid sort plus demo filters. */
export function requestFromGrid(grid: GridApi<never> | GridApi<any>, filters: TranslatorFilters): ServerRowRequest {
  const children: FilterAstNode[] = [];
  if (filters.name) children.push({ type: 'condition', field: 'Name', operator: 'contains', value: filters.name });
  if (filters.minAge > 0) children.push({ type: 'condition', field: 'Age', operator: 'gte', value: filters.minAge });
  const fieldFor = (columnId: string): string | undefined =>
    Object.keys(peopleColumnMap).find((key) => key.toLowerCase() === columnId.toLowerCase());
  const sortModel = (grid as GridApi<any>)
    .getSortModel()
    .flatMap((s: { columnId: string; direction: 'asc' | 'desc' }) => {
      const field = fieldFor(s.columnId);
      return field ? [{ field, direction: s.direction }] : [];
    });
  return createServerRowRequest({
    filterModel: children.length ? { type: 'group', op: 'and', children } : null,
    sortModel,
    startRow: 0,
    endRow: filters.limit,
  });
}
