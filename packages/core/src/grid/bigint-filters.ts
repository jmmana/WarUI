/** Parses a BigInt filter operand; returns undefined for invalid text. */
export function parseGridBigIntOperand(text: string): bigint | undefined {
  const t = text.trim().replace(/[_,]/g, '');
  return /^[+-]?\d+$/.test(t) ? BigInt(t) : undefined;
}

/** Serialises an operand losslessly for persisted filter models. */
export const serializeGridFilterOperand = (
  v: bigint | number | string,
): string => (typeof v === 'bigint' ? `${v.toString()}n` : String(v));

export function matchGridBigInt(
  cell: bigint,
  op: 'eq' | 'gt' | 'lt' | 'gte' | 'lte',
  operand: bigint,
): boolean {
  return op === 'eq'
    ? cell === operand
    : op === 'gt'
      ? cell > operand
      : op === 'lt'
        ? cell < operand
        : op === 'gte'
          ? cell >= operand
          : cell <= operand;
}
