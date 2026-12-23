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

/**
 * Escapes the wildcards of a `LIKE` text with `!`; the condition needs
 * `ESCAPE '!'`. A backslash would end the string early in MySQL.
 */
export const formatSqlLikeText = (dialect: SqlDialect, text: string): string =>
  text.replace(dialect === 'mssql' ? /[!%_[]/g : /[!%_]/g, (match) => `!${match}`);
