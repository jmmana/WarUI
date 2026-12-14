/**
 * Typed row and node generics (A14-F07). A column's `field` is checked against
 * the row type, renderer values are inferred from the field, and event details
 * carry the row type. The declarations contain no `any`.
 */
import type { TreeApi } from './tree-api.js';

type Primitive =
  string | number | boolean | bigint | symbol | Date | null | undefined;
type Prev = [never, 0, 1, 2, 3, 4];

/** Every dotted path of a row type, to a depth of 5: 'name', 'address.city'. */
export type WarTreeGridFieldPath<T, D extends number = 5> = [D] extends [never]
  ? never
  : T extends Primitive | readonly unknown[]
    ? never
    : {
        [K in keyof T & string]: NonNullable<T[K]> extends Primitive
          ? K
          : NonNullable<T[K]> extends readonly unknown[]
            ? K
            : K | `${K}.${WarTreeGridFieldPath<NonNullable<T[K]>, Prev[D]>}`;
      }[keyof T & string];

/** The value type found at a dotted path. */
export type WarTreeGridFieldValue<
  T,
  P extends string,
> = P extends `${infer K}.${infer Rest}`
  ? K extends keyof T
    ? WarTreeGridFieldValue<NonNullable<T[K]>, Rest>
    : never
  : P extends keyof T
    ? T[P]
    : never;

export interface WarTreeGridCellContext<TRow, TValue> {
  value: TValue;
  row: TRow;
  level: number;
  expanded: boolean;
}

export interface WarTreeGridColumnDef<
  TRow,
  TField extends WarTreeGridFieldPath<TRow> = WarTreeGridFieldPath<TRow>,
> {
  field: TField;
  header?: string;
  width?: number;
  type?: 'text' | 'number' | 'date' | 'boolean';
  cellRenderer?: (
    context: WarTreeGridCellContext<TRow, WarTreeGridFieldValue<TRow, TField>>,
  ) => string | Node;
  valueFormatter?: (
    value: WarTreeGridFieldValue<TRow, TField>,
    row: TRow,
  ) => string;
}

/** One column per field: a union that keeps each renderer's value type. */
export type WarTreeGridColumns<TRow> = {
  [F in WarTreeGridFieldPath<TRow>]: WarTreeGridColumnDef<TRow, F>;
}[WarTreeGridFieldPath<TRow>][];

export interface WarTreeGridNode<TRow> {
  id: string;
  row: TRow;
  level: number;
  parentId: string | undefined;
  expanded: boolean;
}

export interface WarTreeGridNodeToggleEvent<TRow> {
  id: string;
  row: TRow;
  expanded: boolean;
  source: 'user' | 'api';
}

export interface WarTreeGridSelectionChangeEvent<TRow> {
  nextKeys: string[];
  rows: TRow[];
  source: 'user' | 'api';
}

export interface WarTreeGridOptions<TRow> {
  data: readonly TRow[];
  columns: WarTreeGridColumns<TRow>;
  idField?: WarTreeGridFieldPath<TRow>;
  getChildren?: (row: TRow) => readonly TRow[] | undefined;
  defaultExpandDepth?: number;
  selectionMode?: 'none' | 'single' | 'multiple';
  onNodeToggle?: (event: WarTreeGridNodeToggleEvent<TRow>) => void;
  onSelectionChange?: (event: WarTreeGridSelectionChangeEvent<TRow>) => void;
}

export interface WarTreeGridApi<TRow> {
  getNode(id: string): WarTreeGridNode<TRow> | undefined;
  getRows(): TRow[];
  expand(id: string): void;
  collapse(id: string): void;
  untyped: TreeApi;
}

/** Identity helper that infers TRow from the data and checks the rest. */
export function defineTreeGridOptions<TRow>(
  options: WarTreeGridOptions<TRow>,
): WarTreeGridOptions<TRow> {
  return options;
}
