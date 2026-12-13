/** Compiles a wildcard pattern (* and ?) into a case-insensitive RegExp. */
export function compileGridWildcard(pattern: string): RegExp {
  const body = pattern
    .replace(/[.+^${}()|[\]\\]/g, '\\$&')
    .replace(/\*/g, '.*')
    .replace(/\?/g, '.');
  return new RegExp(`^${body}$`, 'i');
}

/** Parses a delimited list operand ("a, b; c") into trimmed values. */
export function parseGridFilterList(text: string): string[] {
  return text
    .split(/[,;\n]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export type WarGridExtOperator =
  'wildcard' | 'inList' | 'notInList' | 'startsWith' | 'endsWith';

/** Evaluates an extended operator against a cell value. */
export function evaluateGridExtOperator(
  op: WarGridExtOperator,
  cell: string,
  operand: string,
): boolean {
  const c = cell.toLowerCase();
  switch (op) {
    case 'wildcard':
      return compileGridWildcard(operand).test(cell);
    case 'inList':
      return parseGridFilterList(operand).some((v) => v.toLowerCase() === c);
    case 'notInList':
      return !parseGridFilterList(operand).some((v) => v.toLowerCase() === c);
    case 'startsWith':
      return c.startsWith(operand.toLowerCase());
    case 'endsWith':
      return c.endsWith(operand.toLowerCase());
  }
}
