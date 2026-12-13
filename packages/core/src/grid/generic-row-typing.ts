type GridDepth = [never, 0, 1, 2, 3];

/** Dotted paths of a row type up to a documented depth (default 3). */
export type GridPath<T, D extends number = 3> = [D] extends [never]
  ? never
  : T extends object
    ? {
        [K in keyof T & string]: T[K] extends readonly unknown[]
          ? K
          : T[K] extends object
            ? K | `${K}.${GridPath<T[K], GridDepth[D]>}`
            : K;
      }[keyof T & string]
    : never;

export interface GridColumnDefTyped<
  TData,
  K extends GridPath<TData> = GridPath<TData>,
> {
  readonly field: K;
  readonly header?: string;
}

export interface GridConfigTyped<TData> {
  readonly columns: readonly GridColumnDefTyped<TData>[];
  readonly onRowClick?: (row: TData) => void;
}

/** Defines columns whose field keys are checked at compile time. */
export function gridDefineTypedColumns<TData>(
  ...columns: GridColumnDefTyped<TData>[]
): readonly GridColumnDefTyped<TData>[] {
  return columns;
}

/** Reads a typed path from a row at runtime. */
export function gridGetByPath(row: unknown, path: string): unknown {
  return path
    .split('.')
    .reduce<unknown>(
      (acc, key) =>
        typeof acc === 'object' && acc !== null
          ? (acc as Record<string, unknown>)[key]
          : undefined,
      row,
    );
}

export const gridTypedPathMaxDepth = 3;
