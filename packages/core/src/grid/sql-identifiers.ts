export const sqlDialects = ['postgres', 'mssql', 'mysql', 'sqlite'] as const;
export type SqlDialect = (typeof sqlDialects)[number];

const wrapPart = (dialect: SqlDialect, part: string): string => {
  if (dialect === 'mssql') return `[${part.replace(/]/g, ']]')}]`;
  if (dialect === 'mysql') return `\`${part.replace(/`/g, '``')}\``;
  return `"${part.replace(/"/g, '""')}"`;
};

/** Quotes a dotted identifier for a dialect, doubling the closing quote. */
export const quoteSqlIdentifier = (
  dialect: SqlDialect,
  identifier: string,
): string =>
  identifier
    .split('.')
    .map((part) => wrapPart(dialect, part))
    .join('.');

/** The n-th (from 1) bound parameter marker of a dialect. */
export const sqlPlaceholder = (dialect: SqlDialect, n: number): string => {
  if (dialect === 'postgres') return `$${n}`;
  return dialect === 'mssql' ? `@p${n}` : '?';
};
