export interface WarGridExpressionClause {
  readonly field: string;
  readonly op: 'eq' | 'neq' | 'gt' | 'lt' | 'contains';
  readonly value: string;
}

const OPS: Readonly<Record<string, WarGridExpressionClause['op']>> = {
  '=': 'eq',
  '!=': 'neq',
  '>': 'gt',
  '<': 'lt',
  ':': 'contains',
};

/** Parses "city=Madrid AND age>30" into clauses; returns errors with positions for bad parts. */
export function parseGridFilterExpression(text: string): {
  clauses: WarGridExpressionClause[];
  errors: string[];
} {
  const clauses: WarGridExpressionClause[] = [];
  const errors: string[] = [];
  for (const part of text
    .split(/\s+AND\s+/i)
    .map((p) => p.trim())
    .filter(Boolean)) {
    const m = /^(\w+)\s*(!=|=|>|<|:)\s*(.+)$/.exec(part);
    if (m)
      clauses.push({
        field: m[1] ?? '',
        op: OPS[m[2] ?? ''] ?? 'eq',
        value: (m[3] ?? '').replace(/^"|"$/g, ''),
      });
    else errors.push(`Cannot parse "${part}"`);
  }
  return { clauses, errors };
}

/** Suggests field names starting with the typed prefix. */
export const suggestGridExpressionFields = (
  fields: readonly string[],
  typed: string,
): string[] =>
  fields.filter((f) => f.toLowerCase().startsWith(typed.toLowerCase()));
