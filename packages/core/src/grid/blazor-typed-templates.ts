/** Resolves the property name from a field selector, the TS analogue of Expression<Func<TItem, object>>. */
export function gridFieldName<T extends object>(
  selector: (row: T) => unknown,
): string {
  let captured = '';
  const proxy = new Proxy(
    {},
    {
      get: (_t, prop) => {
        captured = String(prop);
        return undefined;
      },
    },
  ) as T;
  selector(proxy);
  return captured;
}

export interface GridTypedCellContext<T> {
  readonly item: T;
  readonly value: unknown;
  readonly rowIndex: number;
}

export interface GridTypedColumn<T extends object> {
  readonly field: string;
  readonly cellTemplate?: (ctx: GridTypedCellContext<T>) => string;
}

export function gridTypedColumn<T extends object>(
  selector: (row: T) => unknown,
  cellTemplate?: (ctx: GridTypedCellContext<T>) => string,
): GridTypedColumn<T> {
  return {
    field: gridFieldName(selector),
    ...(cellTemplate ? { cellTemplate } : {}),
  };
}

/** Only the visible rows' templates are rendered. */
export function gridRenderVisibleTemplates<T extends object>(
  rows: readonly T[],
  columns: readonly GridTypedColumn<T>[],
  first: number,
  last: number,
): string[][] {
  return rows.slice(first, last + 1).map((item, i) =>
    columns.map((c) => {
      const value = (item as Record<string, unknown>)[c.field];
      return c.cellTemplate
        ? c.cellTemplate({ item, value, rowIndex: first + i })
        : typeof value === 'string' || typeof value === 'number'
          ? String(value)
          : '';
    }),
  );
}
