import { dialects, type SqlDialectId } from './dialect-data.js';
import { tokenizeSqlLine, type LineResult } from './sql-lexer.js';
import type { CodeToken } from './tokens.js';
import { eagerLanguages, lazyLanguages } from './languages-extra.js';

export type { LineResult } from './sql-lexer.js';

/** A language: a resumable line tokenizer plus metadata (CODEV-A02-F02, A02-F04). */
export interface LanguageDefinition {
  id: string;
  label: string;
  aliases: readonly string[];
  family: 'sql' | 'text' | 'other';
  /** Set for SQL dialects. */
  dialect?: SqlDialectId;
  /** Tokenizes one line (offsets relative to the line) and returns the state for the next line. */
  tokenizeLine(line: string, state: string): LineResult;
}

const textLanguage: LanguageDefinition = {
  id: 'text',
  label: 'Plain text',
  aliases: ['plain', 'plaintext', 'txt', 'none', 'nohighlight'],
  family: 'text',
  tokenizeLine: () => ({ tokens: [], state: '' }),
};

function sqlLanguage(
  id: string,
  label: string,
  dialect: SqlDialectId,
  aliases: readonly string[],
): LanguageDefinition {
  const cfg = dialects[dialect];
  return {
    id,
    label,
    aliases,
    family: 'sql',
    dialect,
    tokenizeLine: (line, state) => tokenizeSqlLine(line, state, cfg),
  };
}

const builtins: LanguageDefinition[] = [
  textLanguage,
  sqlLanguage('sql', 'SQL', 'ansi', [
    'ansi',
    'ansisql',
    'ansi-sql',
    'standard-sql',
  ]),
  sqlLanguage('tsql', 'T-SQL', 'tsql', [
    't-sql',
    'transact-sql',
    'mssql',
    'sqlserver',
    'sql-server',
  ]),
  sqlLanguage('plpgsql', 'PL/pgSQL', 'plpgsql', [
    'pgsql',
    'postgres',
    'postgresql',
    'psql',
    'pg',
    'pl/pgsql',
  ]),
  sqlLanguage('mysql', 'MySQL', 'mysql', ['mariadb', 'maria']),
  sqlLanguage('mysql-ansi', 'MySQL (ANSI quotes)', 'mysql-ansi', [
    'mysql-ansi-quotes',
  ]),
  sqlLanguage('sqlite', 'SQLite', 'sqlite', ['sqlite3']),
  sqlLanguage('plsql', 'PL/SQL', 'plsql', [
    'oracle',
    'pl/sql',
    'oracle-sql',
    'oraclesql',
  ]),
];

const languages = new Map<string, LanguageDefinition>();
const byAlias = new Map<string, string>();
const lazy = new Map<string, () => Promise<LanguageDefinition>>();

/** Normalizes names such as `language-SQL`, `T-SQL`, `sql {1,3}` to a lookup key. */
export function normalizeLanguageName(name: string | null | undefined): string {
  if (!name) return '';
  const first = name.trim().split(/[\s{]/)[0] ?? '';
  return first.replace(/^language-|^lang-/i, '').toLowerCase();
}

export function registerLanguage(def: LanguageDefinition): void {
  const id = normalizeLanguageName(def.id);
  if (!id) throw new TypeError('A language needs an id');
  languages.set(id, { ...def, id });
  byAlias.set(id, id);
  for (const alias of def.aliases)
    byAlias.set(normalizeLanguageName(alias), id);
}

export function unregisterLanguage(id: string): boolean {
  const key = normalizeLanguageName(id);
  for (const [alias, target] of byAlias)
    if (target === key) byAlias.delete(alias);
  lazy.delete(key);
  return languages.delete(key);
}

/** Registers a language that is only loaded on first use (CODEV-A02-F05). */
export function registerLazyLanguage(
  id: string,
  aliases: readonly string[],
  loader: () => Promise<LanguageDefinition>,
): void {
  const key = normalizeLanguageName(id);
  lazy.set(key, loader);
  byAlias.set(key, key);
  for (const alias of aliases) byAlias.set(normalizeLanguageName(alias), key);
}

/** Resolves a name or alias to an already loaded language, or `undefined`. */
export function getLanguage(
  name: string | null | undefined,
): LanguageDefinition | undefined {
  const key = normalizeLanguageName(name);
  const id = byAlias.get(key) ?? key;
  return languages.get(id);
}

export function isLanguageKnown(name: string | null | undefined): boolean {
  const key = normalizeLanguageName(name);
  const id = byAlias.get(key);
  return id !== undefined && (languages.has(id) || lazy.has(id));
}

/** Loads a lazily registered language. Resolves to `undefined` when the name is unknown or loading fails. */
export async function loadLanguage(
  name: string | null | undefined,
): Promise<LanguageDefinition | undefined> {
  const loaded = getLanguage(name);
  if (loaded) return loaded;
  const key = normalizeLanguageName(name);
  const id = byAlias.get(key) ?? key;
  const loader = lazy.get(id);
  if (!loader) return undefined;
  try {
    const def = await loader();
    registerLanguage({ ...def, id });
    lazy.delete(id);
    return languages.get(id);
  } catch {
    return undefined;
  }
}

export function listLanguages(): LanguageDefinition[] {
  return [...languages.values()];
}

/**
 * Resolves `language` plus optional `dialect` to a definition. `language="sql" dialect="tsql"` is the
 * same as `language="tsql"`. Unknown names fall back to plain text (CODEV-A02-F17).
 */
export function resolveLanguage(
  language: string | null | undefined,
  dialect?: string | null,
): LanguageDefinition {
  const base = getLanguage(language);
  if (base?.family === 'sql' && dialect) {
    const d = getLanguage(dialect);
    if (d?.family === 'sql') return d;
  }
  return base ?? textLanguage;
}

for (const def of builtins) registerLanguage(def);
for (const def of eagerLanguages) registerLanguage(def);
for (const l of lazyLanguages) registerLazyLanguage(l.id, l.aliases, l.load);

/** Splits text into lines, accepting LF, CRLF and CR (CODEV-A01-F04). */
export function splitLines(text: string): string[] {
  return text.split(/\r\n|\r|\n/);
}

export interface TokenizeOptions {
  language?: string;
  dialect?: string;
}

export interface LineTokens {
  /** Tokens per line, offsets relative to each line. */
  lines: CodeToken[][];
  /** State at the start of each line plus the final state (length = lines + 1). */
  states: string[];
}

/** Tokenizes lines starting at `from`, reusing `states` computed earlier (CODEV-A02-F02, A18-F02). */
export function tokenizeLines(
  lines: readonly string[],
  def: LanguageDefinition,
  previous?: LineTokens,
  from = 0,
): LineTokens {
  const out: LineTokens = {
    lines: previous ? previous.lines.slice(0, from) : [],
    states: previous ? previous.states.slice(0, from + 1) : [''],
  };
  if (out.states.length === 0) out.states.push('');
  for (let i = from; i < lines.length; i++) {
    const r = def.tokenizeLine(lines[i]!, out.states[i] ?? '');
    out.lines.push(r.tokens);
    out.states[i + 1] = r.state;
  }
  return out;
}

/**
 * Pure tokenizer: text in, categorized tokens out (absolute offsets). Never throws and runs in
 * linear time. Offsets count UTF-16 code units of the original text, line breaks included.
 */
export function tokenize(
  text: string,
  options: TokenizeOptions = {},
): CodeToken[] {
  const def = resolveLanguage(options.language, options.dialect);
  const result: CodeToken[] = [];
  let offset = 0;
  let state = '';
  const re = /\r\n|\r|\n/g;
  let last = 0;
  const run = (line: string): void => {
    let r: LineResult;
    try {
      r = def.tokenizeLine(line, state);
    } catch {
      r = { tokens: [], state: '' };
    }
    for (const t of r.tokens)
      result.push({ ...t, start: t.start + offset, end: t.end + offset });
    state = r.state;
  };
  for (let m = re.exec(text); m; m = re.exec(text)) {
    run(text.slice(last, m.index));
    last = m.index + m[0].length;
    offset = last;
  }
  run(text.slice(last));
  return result;
}
