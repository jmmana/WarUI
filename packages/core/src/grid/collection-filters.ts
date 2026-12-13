export type WarGridCollectionOperator =
  'containsAny' | 'containsAll' | 'containsNone' | 'isEmpty' | 'isNotEmpty';

/** Membership filters for collection cells (arrays); emptyPolicy decides how an empty collection matches containsNone. */
export function matchGridCollection(
  cell: readonly unknown[] | null | undefined,
  op: WarGridCollectionOperator,
  operand: readonly unknown[] = [],
): boolean {
  const c = cell ?? [];
  switch (op) {
    case 'containsAny':
      return operand.some((v) => c.includes(v));
    case 'containsAll':
      return operand.every((v) => c.includes(v));
    case 'containsNone':
      return !operand.some((v) => c.includes(v));
    case 'isEmpty':
      return c.length === 0;
    case 'isNotEmpty':
      return c.length > 0;
  }
}
