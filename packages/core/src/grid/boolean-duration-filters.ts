/** Boolean filter where blank can count as false. */
export function matchGridBoolean(
  cell: boolean | null | undefined,
  want: boolean,
  blankAsFalse = false,
): boolean {
  if (cell === null || cell === undefined) return blankAsFalse ? !want : false;
  return cell === want;
}

const UNIT_MS = { ms: 1, s: 1000, m: 60000, h: 3600000, d: 86400000 } as const;

/** Parses "1h 30m" style durations to milliseconds. */
export function parseGridDuration(text: string): number | undefined {
  const parts = [...text.matchAll(/(\d+(?:\.\d+)?)\s*(ms|s|m|h|d)\b/g)];
  if (!parts.length) return undefined;
  return parts.reduce(
    (sum, m) => sum + Number(m[1]) * UNIT_MS[m[2] as keyof typeof UNIT_MS],
    0,
  );
}

/** Duration predicate. */
export function matchGridDuration(
  cellMs: number,
  op: 'lt' | 'gt' | 'eq',
  operand: string,
): boolean {
  const t = parseGridDuration(operand);
  if (t === undefined) return false;
  return op === 'lt' ? cellMs < t : op === 'gt' ? cellMs > t : cellMs === t;
}
