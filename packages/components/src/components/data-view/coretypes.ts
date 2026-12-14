/** Dotted paths into an item type, such as 'user.name'. Depth is capped to keep the type cheap. */
export type FieldPath<
  T,
  Depth extends unknown[] = [],
> = Depth['length'] extends 4
  ? never
  : T extends object
    ? {
        [K in keyof T & string]: T[K] extends object | undefined
          ? NonNullable<T[K]> extends readonly unknown[] | Date
            ? K
            : K | `${K}.${FieldPath<NonNullable<T[K]>, [...Depth, unknown]>}`
          : K;
      }[keyof T & string]
    : never;

export type PathValue<
  T,
  P extends string,
> = P extends `${infer K}.${infer Rest}`
  ? K extends keyof T
    ? PathValue<NonNullable<T[K]>, Rest>
    : never
  : P extends keyof T
    ? T[P]
    : never;

/** The identifier type of an item: the value type at its id field. */
export type ItemId<
  TItem,
  K extends keyof TItem = keyof TItem,
> = TItem[K] extends string | number ? TItem[K] : never;

export interface ColumnDef<TItem, TValue = unknown> {
  id: string;
  header?: string;
  /** Reads the value; wins over field. */
  accessor?: (item: TItem) => TValue;
  field?: FieldPath<TItem>;
  sortable?: boolean;
  format?: (value: TValue, item: TItem) => string;
}

export interface SortChangeEvent<TItem> {
  sort: { field: FieldPath<TItem> | string; direction: 'asc' | 'desc' }[];
  source: 'user' | 'api';
}

export interface DataViewTyped<TItem> {
  items: readonly TItem[];
  columns: ColumnDef<TItem>[];
  getItemId: (item: TItem) => string | number;
  onSortChange?: (event: SortChangeEvent<TItem>) => void;
}

const read = (item: unknown, path: string): unknown =>
  path
    .split('.')
    .reduce<unknown>(
      (value, key) => (value as Record<string, unknown> | undefined)?.[key],
      item,
    );

/** Binds the item type once; column fields are checked against it. */
export function defineColumns<TItem>() {
  return <const TCols extends readonly ColumnDef<TItem, never>[]>(
    columns: TCols,
  ): TCols => columns;
}

/** Resolves a column's value for an item, by accessor or field path. */
export function columnValue<TItem>(
  column: ColumnDef<TItem>,
  item: TItem,
): unknown {
  if (column.accessor) return column.accessor(item);
  return column.field ? read(item, column.field) : undefined;
}

/** Builds a typed accessor from a field path. */
export function accessor<TItem, P extends FieldPath<TItem>>(
  path: P,
): (item: TItem) => PathValue<TItem, P> {
  return (item) => read(item, path) as PathValue<TItem, P>;
}
