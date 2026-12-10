/**
 * Pure helpers for WarCodeView P1 features: text preparation, detection, fence info strings, overlays,
 * aliases, schema checks, line diff, search, profiles and static rendering. No DOM, no network.
 * Everything here is heuristic or textual; none of it says that SQL is correct or safe.
 */
import type { CodeDiagnostic } from './diagnostics.js';
import { type FormatSqlOptions, formatPresets } from './format-sql.js';
import {
  registerLanguage,
  resolveLanguage,
  tokenize,
  type LanguageDefinition,
} from './registry.js';
import type { CodeToken } from './tokens.js';
import { isTokenCategory } from './tokens.js';

// ------------------------------------------------------------------ text preparation (A01-F06)

/** Removes the common leading whitespace of all non-blank lines. */
export function dedent(text: string): string {
  const lines = text.split(/\r\n|\r|\n/);
  let min = Infinity;
  for (const l of lines) {
    if (!l.trim()) continue;
    const n = /^[ \t]*/.exec(l)![0].length;
    if (n < min) min = n;
  }
  if (!Number.isFinite(min) || min === 0) return text;
  return lines.map((l) => (l.trim() ? l.slice(min) : '')).join('\n');
}

/** Removes blank lines at the start and the end; inner blank lines stay. */
export function trimBlankLines(text: string): string {
  return text.replace(/^(?:[ \t]*\r?\n)+/, '').replace(/(?:\r?\n[ \t]*)+$/, '');
}

// ------------------------------------------------------------------ detection (A02-F13..F16)

export interface Detection {
  language: string;
  dialect: string;
  /** 0 to 1; low when several dialects score alike. */
  confidence: number;
  scores: Record<string, number>;
}

const dialectMarkers: Record<string, RegExp[]> = {
  tsql: [
    /\[[A-Za-z_][\w ]*\]/g,
    /@@?\w+/g,
    /^\s*GO\s*$/gim,
    /\bTOP\s*\(?\d/gi,
    /\bNOLOCK\b/gi,
  ],
  postgres: [
    /\$\d+\b/g,
    /::\w+/g,
    /\$\$/g,
    /\bRETURNING\b/gi,
    /\bILIKE\b/gi,
    /\bSERIAL\b/gi,
  ],
  mysql: [
    /`[^`]+`/g,
    /^\s*DELIMITER\b/gim,
    /\bAUTO_INCREMENT\b/gi,
    /\bENGINE\s*=/gi,
  ],
  plsql: [
    /\bq'[\[({<]/gi,
    /:\w+/g,
    /^\s*\/\s*$/gm,
    /\bDUAL\b/gi,
    /\bVARCHAR2\b/gi,
    /\bNUMBER\b/gi,
  ],
  sqlite: [/\?\d+/g, /\bPRAGMA\b/gi, /\bAUTOINCREMENT\b/gi],
};

function stripNoise(code: string): string {
  return code
    .replace(/--[^\n]*/g, ' ')
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/'(?:[^']|'')*'/g, "''");
}

/** Picks a SQL dialect from markers (CODEV-A02-F14). Markers inside strings and comments are ignored. */
export function detectDialect(code: string): Detection {
  const text = stripNoise(code);
  const scores: Record<string, number> = {};
  for (const [name, list] of Object.entries(dialectMarkers)) {
    let n = 0;
    for (const re of list) n += (text.match(re) ?? []).length;
    scores[name] = n;
  }
  const ranked = Object.entries(scores).sort((a, b) => b[1] - a[1]);
  const [best, top] = ranked[0]!;
  const second = ranked[1]?.[1] ?? 0;
  if (top === 0)
    return { language: 'sql', dialect: 'ansi', confidence: 0.5, scores };
  const confidence = Math.round((top / (top + second + 0.5)) * 100) / 100;
  return { language: 'sql', dialect: best, confidence, scores };
}

const sqlWords =
  /\b(?:select|insert\s+into|update|delete\s+from|create\s+(?:table|view|index)|alter\s+table|drop\s+table|from|where|group\s+by|order\s+by|join|merge\s+into|with)\b/gi;

/** Detects `sql` or `text` from the content (CODEV-A02-F13). Deterministic, pure and conservative. */
export function detectLanguage(
  code: string,
  options: { threshold?: number } = {},
): Detection {
  const threshold = options.threshold ?? 0.5;
  const text = stripNoise(code);
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length < 3)
    return { language: 'text', dialect: '', confidence: 0, scores: {} };
  const hits = (text.match(sqlWords) ?? []).length;
  const confidence = Math.min(1, Math.round((hits / 3) * 100) / 100);
  if (confidence < threshold)
    return { language: 'text', dialect: '', confidence, scores: { sql: hits } };
  const d = detectDialect(code);
  return {
    language: d.dialect === 'ansi' ? 'sql' : d.dialect,
    dialect: d.dialect,
    confidence: Math.min(confidence, d.confidence),
    scores: { sql: hits, ...d.scores },
  };
}

// ------------------------------------------------------------------ fence info (A02-F16)

const fenceAliases: Record<string, { language: string; dialect: string }> = {
  sql: { language: 'sql', dialect: '' },
  tsql: { language: 'tsql', dialect: 'tsql' },
  'transact-sql': { language: 'tsql', dialect: 'tsql' },
  mssql: { language: 'tsql', dialect: 'tsql' },
  sqlserver: { language: 'tsql', dialect: 'tsql' },
  postgres: { language: 'plpgsql', dialect: 'postgres' },
  postgresql: { language: 'plpgsql', dialect: 'postgres' },
  pgsql: { language: 'plpgsql', dialect: 'postgres' },
  plpgsql: { language: 'plpgsql', dialect: 'postgres' },
  psql: { language: 'plpgsql', dialect: 'postgres' },
  mysql: { language: 'mysql', dialect: 'mysql' },
  mariadb: { language: 'mysql', dialect: 'mysql' },
  sqlite: { language: 'sqlite', dialect: 'sqlite' },
  sqlite3: { language: 'sqlite', dialect: 'sqlite' },
  plsql: { language: 'plsql', dialect: 'plsql' },
  oracle: { language: 'plsql', dialect: 'plsql' },
  text: { language: 'text', dialect: '' },
  txt: { language: 'text', dialect: '' },
  plain: { language: 'text', dialect: '' },
};

export interface FenceInfo {
  language: string;
  dialect: string;
  /** False when the name is not a known alias; the language is then `text`. */
  known: boolean;
  /** The first word as written, for the header. */
  original: string;
  title?: string;
  /** Raw line ranges from `{3-5}`, unparsed. */
  lines?: string;
}

/** Maps a Markdown fence info string such as `PostgreSQL {3-5} title="q.sql"` (CODEV-A02-F16). */
export function parseFenceInfo(info: string): FenceInfo {
  const trimmed = (info ?? '').trim();
  const first = /^[^\s{]*/.exec(trimmed)![0];
  const rest = trimmed.slice(first.length);
  const alias = fenceAliases[first.toLowerCase().replace(/^language-/, '')];
  const out: FenceInfo = alias
    ? { ...alias, known: true, original: first }
    : { language: 'text', dialect: '', known: false, original: first };
  const title = /\btitle=(?:"([^"]*)"|'([^']*)'|(\S+))/.exec(rest);
  if (title) out.title = title[1] ?? title[2] ?? title[3];
  const lines = /\{([^}]*)\}/.exec(rest);
  if (lines) out.lines = lines[1];
  return out;
}

/** Wraps text in a Markdown fenced block whose fence is longer than any run of backticks inside (A15-F10). */
export function toMarkdownFence(text: string, language = ''): string {
  let longest = 2;
  for (const m of text.matchAll(/`+/g))
    longest = Math.max(longest, m[0].length);
  const fence = '`'.repeat(longest + 1);
  return `${fence}${language}\n${text.replace(/\n$/, '')}\n${fence}`;
}

// ------------------------------------------------------------------ overlays (A02-F09)

export interface TokenOverlay {
  start: number;
  end: number;
  category?: string;
  modifiers?: readonly string[];
}

/** Applies overlays on top of tokens; text never changes, later overlays win (CODEV-A02-F09). */
export function applyOverlays(
  tokens: readonly CodeToken[],
  overlays: readonly TokenOverlay[],
  length: number,
): CodeToken[] {
  let out = tokens.map((t) => ({ ...t }));
  for (const raw of overlays) {
    const start = Math.max(0, Math.min(length, Math.floor(raw.start)));
    const end = Math.max(start, Math.min(length, Math.floor(raw.end)));
    if (!(end > start)) continue;
    const category =
      raw.category !== undefined && isTokenCategory(raw.category)
        ? raw.category
        : undefined;
    const next: CodeToken[] = [];
    const tweak = (t: CodeToken): CodeToken => ({
      ...t,
      ...(category ? { category } : {}),
      modifiers: [...new Set([...t.modifiers, ...(raw.modifiers ?? [])])],
    });
    let cursor = start;
    for (const t of out) {
      if (t.end <= start || t.start >= end) {
        next.push(t);
        continue;
      }
      if (t.start < start) next.push({ ...t, end: start });
      const a = Math.max(t.start, start);
      const b = Math.min(t.end, end);
      if (cursor < a)
        next.push(
          tweak({ start: cursor, end: a, category: 'text', modifiers: [] }),
        );
      next.push(tweak({ ...t, start: a, end: b }));
      cursor = b;
      if (t.end > end) next.push({ ...t, start: end });
    }
    if (cursor < end)
      next.push(tweak({ start: cursor, end, category: 'text', modifiers: [] }));
    out = next.sort((x, y) => x.start - y.start);
  }
  return out;
}

// ------------------------------------------------------------------ aliases and schema (A03-F08, F17)

export interface AliasInfo {
  alias: string;
  /** Table name for table aliases; `null` for column aliases. */
  target: string | null;
  kind: 'table' | 'column';
  start: number;
  end: number;
  /** Offsets of the references that use the alias (`c.nombre`, ORDER BY c). */
  references: { start: number; end: number }[];
}

const nonAlias = new Set([
  'WHERE',
  'GROUP',
  'ORDER',
  'HAVING',
  'JOIN',
  'INNER',
  'LEFT',
  'RIGHT',
  'FULL',
  'CROSS',
  'ON',
  'UNION',
  'LIMIT',
  'OFFSET',
  'FETCH',
  'USING',
  'OUTER',
  'NATURAL',
  'SET',
  'WINDOW',
  'FOR',
]);

/** Finds table and column aliases and their references with a token pass (CODEV-A03-F08). */
export function findAliases(
  code: string,
  options: { language?: string; dialect?: string } = {},
): AliasInfo[] {
  const tokens = tokenize(code, {
    language: options.language ?? 'sql',
    ...(options.dialect ? { dialect: options.dialect } : {}),
  }).filter((t) => t.category !== 'comment');
  const txt = (t: CodeToken): string => code.slice(t.start, t.end);
  const aliases: AliasInfo[] = [];
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i]!;
    if (t.category === 'identifier' && t.modifiers.includes('table')) {
      let j = i + 1;
      // schema.table
      while (tokens[j] && txt(tokens[j]!) === '.' && tokens[j + 1]) j += 2;
      const tableName = code.slice(t.start, tokens[j - 1]!.end);
      if (j > i + 1 && tokens[j - 1]!.category === 'punctuation') continue;
      let a = tokens[j];
      if (a && txt(a).toUpperCase() === 'AS') a = tokens[++j];
      if (
        a &&
        (a.category === 'identifier' || a.category === 'identifier-quoted') &&
        !nonAlias.has(txt(a).toUpperCase())
      )
        aliases.push({
          alias: txt(a),
          target: tableName,
          kind: 'table',
          start: a.start,
          end: a.end,
          references: [],
        });
    } else if (txt(t).toUpperCase() === 'AS' && t.category !== 'identifier') {
      const a = tokens[i + 1];
      const before = tokens[i - 1];
      if (
        a &&
        (a.category === 'identifier' || a.category === 'identifier-quoted') &&
        (before ? txt(before) : '') !== '(' &&
        !aliases.some((x) => x.start === a.start)
      ) {
        aliases.push({
          alias: txt(a),
          target: null,
          kind: 'column',
          start: a.start,
          end: a.end,
          references: [],
        });
      }
    }
  }
  for (const al of aliases) {
    const name = al.alias.toLowerCase();
    for (let i = 0; i < tokens.length; i++) {
      const t = tokens[i]!;
      if (t.start === al.start) continue;
      if (txt(t).toLowerCase() !== name) continue;
      if (
        al.kind === 'table' &&
        txt(tokens[i + 1] ?? t) === '.' &&
        t.category === 'qualifier'
      )
        al.references.push({ start: t.start, end: t.end });
      else if (
        al.kind === 'column' &&
        t.start > al.start &&
        t.category !== 'qualifier'
      )
        al.references.push({ start: t.start, end: t.end });
    }
  }
  return aliases;
}

export type SchemaDef = Record<string, readonly string[]>;

export interface SchemaTokenInfo {
  start: number;
  end: number;
  kind: 'table' | 'column';
  status: 'known' | 'unknown';
}

const fold = (name: string): string =>
  name.replace(/^["`\[]|["`\]]$/g, '').toLowerCase();

/**
 * Classifies table and column identifiers against a host-provided schema (CODEV-A03-F17).
 * Columns that come from CTEs or derived tables are neither known nor unknown.
 */
export function classifyWithSchema(
  code: string,
  schema: SchemaDef,
  options: { language?: string; dialect?: string } = {},
): SchemaTokenInfo[] {
  const dialect = options.dialect ?? '';
  const tables = new Map<string, Set<string>>();
  for (const [t, cols] of Object.entries(schema))
    tables.set(fold(t.split('.').pop()!), new Set(cols.map((c) => fold(c))));
  const toks = tokenize(code, {
    language: options.language ?? 'sql',
    ...(dialect ? { dialect } : {}),
  });
  const aliases = findAliases(code, options);
  const ctes = new Set<string>();
  for (const m of code.matchAll(/\b(\w+)\s+AS\s*\(/gi))
    ctes.add(m[1]!.toLowerCase());
  const byAlias = new Map(
    aliases
      .filter((a) => a.kind === 'table')
      .map((a) => [a.alias.toLowerCase(), a.target!]),
  );
  const used = aliases
    .filter((a) => a.kind === 'table')
    .map((a) => fold(a.target!.split('.').pop()!));
  const out: SchemaTokenInfo[] = [];
  const names: string[] = [];
  for (const t of toks)
    if (t.category === 'identifier' && t.modifiers.includes('table'))
      names.push(fold(code.slice(t.start, t.end)));
  const inScope = [...new Set([...names, ...used])].filter((n) => !ctes.has(n));
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i]!;
    const raw = code.slice(t.start, t.end);
    if (t.category === 'identifier' && t.modifiers.includes('table')) {
      if (ctes.has(raw.toLowerCase())) continue;
      out.push({
        start: t.start,
        end: t.end,
        kind: 'table',
        status: tables.has(fold(raw)) ? 'known' : 'unknown',
      });
    } else if (t.category === 'identifier' && t.modifiers.includes('column')) {
      if (aliases.some((a) => a.start === t.start)) continue;
      const prev = toks[i - 1];
      let scope: string[] = inScope;
      if (prev && code.slice(prev.start, prev.end) === '.' && toks[i - 2]) {
        const q = code
          .slice(toks[i - 2]!.start, toks[i - 2]!.end)
          .toLowerCase();
        const target = byAlias.get(q) ?? q;
        scope = [fold(target.split('.').pop()!)];
      }
      if (
        scope.length === 0 ||
        scope.some((s) => ctes.has(s) || !tables.has(s))
      )
        continue;
      const f = fold(raw);
      if (
        aliases.some((a) => a.kind === 'column' && a.alias.toLowerCase() === f)
      )
        continue;
      out.push({
        start: t.start,
        end: t.end,
        kind: 'column',
        status: scope.some((s) => tables.get(s)!.has(f)) ? 'known' : 'unknown',
      });
    }
  }
  return out;
}

/** Warnings for unknown tables and columns (CODEV-A17-F18). Positions are 1-based. */
export function schemaDiagnostics(
  code: string,
  schema: SchemaDef,
  options: { language?: string; dialect?: string } = {},
): CodeDiagnostic[] {
  const out: CodeDiagnostic[] = [];
  for (const info of classifyWithSchema(code, schema, options)) {
    if (info.status !== 'unknown') continue;
    const before = code.slice(0, info.start);
    const line = before.split('\n').length;
    const column = info.start - before.lastIndexOf('\n');
    out.push({
      line,
      column,
      endColumn: column + (info.end - info.start),
      severity: 'warning',
      code:
        info.kind === 'table'
          ? 'schema-unknown-table'
          : 'schema-unknown-column',
      source: 'schema',
      message: `Unknown ${info.kind} ${code.slice(info.start, info.end)} in the schema provided by the host.`,
    });
  }
  return out;
}

// ------------------------------------------------------------------ verdict markers (A17-F19)

export interface GuardVerdict {
  allowed?: boolean;
  reasons?: readonly {
    code?: string;
    message: string;
    line?: number;
    column?: number;
    severity?: 'error' | 'warning' | 'info';
  }[];
}

/**
 * Maps a verdict produced elsewhere (for example by sqlguardllm) to markers. The viewer does not run a
 * guard and does not say the SQL is safe; a missing reason list shows no marker at all.
 */
export function verdictDiagnostics(
  verdict: GuardVerdict | null | undefined,
  source = 'guard',
): CodeDiagnostic[] {
  if (!verdict || !Array.isArray(verdict.reasons)) return [];
  const reasons: NonNullable<GuardVerdict['reasons']> = verdict.reasons;
  return reasons.map((r) => ({
    line: Math.max(1, Math.floor(r.line ?? 1)),
    column: Math.max(1, Math.floor(r.column ?? 1)),
    severity: r.severity ?? (verdict.allowed === false ? 'error' : 'warning'),
    message: String(r.message).slice(0, 500),
    ...(r.code ? { code: String(r.code).slice(0, 80) } : {}),
    source,
  }));
}

// ------------------------------------------------------------------ line diff (A24)

export interface DiffLine {
  kind: 'same' | 'added' | 'removed';
  text: string;
  /** 1-based line numbers in the old and the new text; `null` on the side where the line does not exist. */
  oldLine: number | null;
  newLine: number | null;
}

export interface DiffOptions {
  ignoreWhitespace?: boolean;
  ignoreCase?: boolean;
}

const norm = (s: string, o: DiffOptions): string => {
  let r = s;
  if (o.ignoreWhitespace) r = r.replace(/\s+/g, ' ').trim();
  if (o.ignoreCase) r = r.toLowerCase();
  return r;
};

/** Line diff by longest common subsequence (CODEV-A24-F04). Deterministic; no network. */
export function diffLines(
  a: string,
  b: string,
  options: DiffOptions = {},
): DiffLine[] {
  const x = a === '' ? [] : a.split(/\r\n|\r|\n/);
  const y = b === '' ? [] : b.split(/\r\n|\r|\n/);
  const nx = x.map((s) => norm(s, options));
  const ny = y.map((s) => norm(s, options));
  const m = x.length;
  const n = y.length;
  const table: number[][] = Array.from({ length: m + 1 }, () =>
    new Array<number>(n + 1).fill(0),
  );
  for (let i = m - 1; i >= 0; i--)
    for (let j = n - 1; j >= 0; j--)
      table[i]![j] =
        nx[i] === ny[j]
          ? table[i + 1]![j + 1]! + 1
          : Math.max(table[i + 1]![j]!, table[i]![j + 1]!);
  const out: DiffLine[] = [];
  let i = 0;
  let j = 0;
  while (i < m || j < n) {
    if (i < m && j < n && nx[i] === ny[j]) {
      out.push({ kind: 'same', text: y[j]!, oldLine: i + 1, newLine: j + 1 });
      i++;
      j++;
    } else if (j < n && (i === m || table[i]![j + 1]! > table[i + 1]![j]!)) {
      out.push({ kind: 'added', text: y[j]!, oldLine: null, newLine: j + 1 });
      j++;
    } else {
      out.push({ kind: 'removed', text: x[i]!, oldLine: i + 1, newLine: null });
      i++;
    }
  }
  return out;
}

export interface TokenChange {
  kind: 'same' | 'added' | 'removed';
  text: string;
}

/** Token-level changes between two lines of SQL (CODEV-A24-F05). */
export function diffTokens(
  a: string,
  b: string,
  options: DiffOptions & { language?: string; dialect?: string } = {},
): TokenChange[] {
  const split = (s: string): string[] => {
    const toks = tokenize(s, {
      language: options.language ?? 'sql',
      ...(options.dialect ? { dialect: options.dialect } : {}),
    });
    return toks
      .map((t) => s.slice(t.start, t.end))
      .filter((t) => t.trim() !== '');
  };
  const x = split(a);
  const y = split(b);
  const key = (s: string): string =>
    norm(s, { ignoreCase: options.ignoreCase });
  const m = x.length;
  const n = y.length;
  const table: number[][] = Array.from({ length: m + 1 }, () =>
    new Array<number>(n + 1).fill(0),
  );
  for (let i = m - 1; i >= 0; i--)
    for (let j = n - 1; j >= 0; j--)
      table[i]![j] =
        key(x[i]!) === key(y[j]!)
          ? table[i + 1]![j + 1]! + 1
          : Math.max(table[i + 1]![j]!, table[i]![j + 1]!);
  const out: TokenChange[] = [];
  let i = 0;
  let j = 0;
  while (i < m || j < n) {
    if (i < m && j < n && key(x[i]!) === key(y[j]!)) {
      out.push({ kind: 'same', text: y[j++]! });
      i++;
    } else if (j < n && (i === m || table[i]![j + 1]! > table[i + 1]![j]!))
      out.push({ kind: 'added', text: y[j++]! });
    else out.push({ kind: 'removed', text: x[i++]! });
  }
  return out;
}

// ------------------------------------------------------------------ search (A23)

export interface SearchOptions {
  caseSensitive?: boolean;
  wholeWord?: boolean;
  regex?: boolean;
  max?: number;
  /** Only keep matches that lie inside tokens of these categories (CODEV-A23-F07). */
  categories?: readonly string[];
  /** Time budget in milliseconds for the whole search (CODEV-A23-F04); default 200. */
  budgetMs?: number;
}

export interface SearchOutcome {
  matches: SearchMatch[];
  /** `invalid` for a bad regular expression, `slow` when the time budget ran out. */
  error?: 'invalid' | 'slow';
}

export interface SearchMatch {
  line: number;
  start: number;
  end: number;
}

/** Finds matches line by line; invalid regular expressions return no matches (CODEV-A23-F02). */
export function findMatches(
  lines: readonly string[],
  query: string,
  options: SearchOptions = {},
  tokens?: readonly (readonly CodeToken[])[],
): SearchMatch[] {
  return searchLines(lines, query, options, tokens).matches;
}

/** Like `findMatches` but also reports an invalid pattern or an exhausted time budget (CODEV-A23-F04). */
export function searchLines(
  lines: readonly string[],
  query: string,
  options: SearchOptions = {},
  tokens?: readonly (readonly CodeToken[])[],
): SearchOutcome {
  if (!query) return { matches: [] };
  let source = options.regex
    ? query
    : query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  if (options.wholeWord) source = `\\b(?:${source})\\b`;
  let re: RegExp;
  try {
    re = new RegExp(source, options.caseSensitive ? 'g' : 'gi');
  } catch {
    return { matches: [], error: 'invalid' };
  }
  const max = options.max ?? 10_000;
  const deadline = Date.now() + (options.budgetMs ?? 200);
  const cats = options.categories?.length ? new Set(options.categories) : null;
  const out: SearchMatch[] = [];
  for (let i = 0; i < lines.length && out.length < max; i++) {
    if (Date.now() > deadline) return { matches: out, error: 'slow' };
    re.lastIndex = 0;
    for (
      let m = re.exec(lines[i]!);
      m && out.length < max;
      m = re.exec(lines[i]!)
    ) {
      if (m[0] === '') {
        re.lastIndex++;
        continue;
      }
      const start = m.index;
      const end = start + m[0].length;
      if (cats) {
        const inside = (tokens?.[i] ?? []).some(
          (t) => cats.has(t.category) && t.start <= start && t.end >= end,
        );
        if (!inside) continue;
      }
      out.push({ line: i + 1, start, end });
    }
  }
  return { matches: out };
}

// ------------------------------------------------------------------ profiles (A11-F15)

export const defaultFormatOptions: Required<
  Pick<
    FormatSqlOptions,
    | 'style'
    | 'indent'
    | 'keywordCase'
    | 'identifierCase'
    | 'commaPosition'
    | 'maxLineWidth'
  >
> = {
  style: 'expanded',
  indent: 4,
  keywordCase: 'upper',
  identifierCase: 'follow',
  commaPosition: 'trailing',
  maxLineWidth: formatPresets.expanded.maxLineWidth ?? 100,
};

const profileRules: Record<string, (v: unknown) => boolean> = {
  style: (v) => v === 'expanded' || v === 'compact',
  indent: (v) => v === 'tab' || (typeof v === 'number' && v >= 1 && v <= 16),
  keywordCase: (v) => v === 'upper' || v === 'lower' || v === 'preserve',
  identifierCase: (v) =>
    v === 'upper' || v === 'lower' || v === 'preserve' || v === 'follow',
  commaPosition: (v) => v === 'trailing' || v === 'leading',
  maxLineWidth: (v) => typeof v === 'number' && v >= 20 && v <= 1000,
};

/** Reads a shareable profile: valid keys are kept, unknown keys and bad values warn and fall back. */
export function parseFormatProfile(input: unknown): {
  options: FormatSqlOptions;
  warnings: string[];
} {
  const warnings: string[] = [];
  let value = input;
  if (typeof input === 'string') {
    try {
      value = JSON.parse(input);
    } catch {
      return {
        options: { ...defaultFormatOptions },
        warnings: ['The profile is not valid JSON.'],
      };
    }
  }
  const options: FormatSqlOptions = { ...defaultFormatOptions };
  if (!value || typeof value !== 'object' || Array.isArray(value))
    return { options, warnings: ['The profile must be an object.'] };
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    const rule = profileRules[k];
    if (!rule) warnings.push(`Unknown key ${k} was ignored.`);
    else if (!rule(v))
      warnings.push(`Invalid value for ${k}; the default was kept.`);
    else (options as Record<string, unknown>)[k] = v;
  }
  return { options, warnings };
}

// ------------------------------------------------------------------ characters (A12, A13)

export interface SuspiciousChar {
  index: number;
  char: string;
  kind: 'bidi' | 'zero-width' | 'confusable' | 'control';
  code: string;
}

const confusables = /[Α-Ωα-ωЀ-ӿ]/;

/** Lists characters a reader cannot tell apart from others, or cannot see (CODEV-A12-F08, F09). */
export function findSuspicious(text: string): SuspiciousChar[] {
  const out: SuspiciousChar[] = [];
  const word = /[\p{L}\p{N}_]+/gu;
  for (const m of text.matchAll(word))
    if (/[A-Za-z]/.test(m[0]) && confusables.test(m[0]))
      for (let k = 0; k < m[0].length; k++)
        if (confusables.test(m[0].charAt(k)))
          out.push({
            index: m.index + k,
            char: m[0].charAt(k),
            kind: 'confusable',
            code: cp(m[0].charAt(k)),
          });
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!;
    const n = c.charCodeAt(0);
    let kind: SuspiciousChar['kind'] | undefined;
    if (
      (n >= 0x202a && n <= 0x202e) ||
      (n >= 0x2066 && n <= 0x2069) ||
      n === 0x200e ||
      n === 0x200f ||
      n === 0x061c
    )
      kind = 'bidi';
    else if (
      n === 0x200b ||
      n === 0x200c ||
      n === 0x200d ||
      n === 0x2060 ||
      n === 0xfeff
    )
      kind = 'zero-width';
    else if ((n < 0x20 && n !== 9 && n !== 10 && n !== 13) || n === 0x7f)
      kind = 'control';
    if (kind) out.push({ index: i, char: c, kind, code: cp(c) });
  }
  return out.sort((a, b) => a.index - b.index);
}

const cp = (c: string): string =>
  `U+${c.codePointAt(0)!.toString(16).toUpperCase().padStart(4, '0')}`;

/** Removes ANSI escape sequences, bidi controls and zero-width characters (CODEV-A12-F09, F10). */
export function stripInvisible(text: string, keepAnsi = false): string {
  let t = text;
  if (!keepAnsi)
    t = t
      .replace(/\u001b\[[0-9;?]*[ -\/]*[@-~]/g, '')
      .replace(/\u001b\][^\u0007\u001b]*(?:\u0007|\u001b\\)/g, '');
  return t.replace(
    /[‪-‮⁦-⁩​-‏⁠؜﻿\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g,
    '',
  );
}

/** Splits text into user-perceived characters with Intl.Segmenter when available (CODEV-A13-F15). */
export function graphemes(text: string): string[] {
  const Seg = (
    Intl as unknown as {
      Segmenter?: new (
        l?: string,
        o?: { granularity: string },
      ) => { segment(s: string): Iterable<{ segment: string }> };
    }
  ).Segmenter;
  if (Seg)
    return [
      ...new Seg(undefined, { granularity: 'grapheme' }).segment(text),
    ].map((s) => s.segment);
  return Array.from(text);
}

/** Display columns: wide East Asian characters and emoji count as two (CODEV-A13-F15). */
export function displayWidth(text: string): number {
  let w = 0;
  for (const g of graphemes(text)) {
    const c = g.codePointAt(0)!;
    w +=
      (c >= 0x1100 && c <= 0x115f) ||
      (c >= 0x2e80 && c <= 0xa4cf) ||
      (c >= 0xac00 && c <= 0xd7a3) ||
      (c >= 0xf900 && c <= 0xfaff) ||
      (c >= 0xfe30 && c <= 0xfe6f) ||
      (c >= 0xff00 && c <= 0xff60) ||
      (c >= 0x1f300 && c <= 0x1faff)
        ? 2
        : 1;
  }
  return w;
}

// ------------------------------------------------------------------ static rendering (A19-F07)

const esc = (s: string): string =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

/**
 * Server rendering with declarative shadow DOM (CODEV-A19-F07): a string with the highlighted lines as
 * escaped text inside token spans. Only text and class names are produced; there are no inline styles.
 */
export function renderStaticHtml(
  code: string,
  options: { language?: string; dialect?: string; lineNumbers?: boolean } = {},
): string {
  const lang = resolveLanguage(
    options.language ?? 'text',
    options.dialect ?? '',
  );
  const lines = code.split(/\r\n|\r|\n/);
  const body = lines
    .map((line, i) => {
      const toks = tokenize(line, { language: lang.id });
      let html = '';
      let at = 0;
      for (const t of toks) {
        if (t.start > at) html += esc(line.slice(at, t.start));
        const text = esc(line.slice(t.start, t.end));
        html +=
          t.category === 'text'
            ? text
            : `<span class="t-${t.category}">${text}</span>`;
        at = t.end;
      }
      html += esc(line.slice(at));
      return `<div class="line" data-line="${i + 1}">${options.lineNumbers ? `<span class="ln">${i + 1}</span>` : ''}<span class="text">${html}</span></div>`;
    })
    .join('');
  return `<war-code-view language="${esc(lang.id)}"${options.lineNumbers ? ' line-numbers' : ''}><template shadowrootmode="open"><div class="code" part="code">${body}</div></template><template data-source>${esc(code)}</template></war-code-view>`;
}

// ------------------------------------------------------------------ language authoring (A02-F06)

export interface DeclarativeLanguage {
  id: string;
  label?: string;
  aliases?: readonly string[];
  keywords: readonly string[];
  types?: readonly string[];
  constants?: readonly string[];
  lineComment?: string;
  blockComment?: readonly [open: string, close: string];
  /** Quote characters that delimit strings. */
  strings?: readonly string[];
  caseSensitive?: boolean;
}

/**
 * Defines and registers a small language from keyword sets, comment and string delimiters.
 * Invalid definitions throw at registration with a message that names the field.
 */
export function defineLanguage(spec: DeclarativeLanguage): LanguageDefinition {
  if (!spec || typeof spec.id !== 'string' || !/^[a-z][\w-]*$/i.test(spec.id))
    throw new TypeError('defineLanguage: id must be a name such as "mini"');
  if (
    !Array.isArray(spec.keywords) ||
    spec.keywords.some((k) => typeof k !== 'string' || !k)
  )
    throw new TypeError(
      'defineLanguage: keywords must be a list of non-empty strings',
    );
  for (const f of ['types', 'constants', 'strings'] as const) {
    const v = spec[f];
    if (
      v !== undefined &&
      (!Array.isArray(v) || v.some((k) => typeof k !== 'string' || !k))
    )
      throw new TypeError(
        `defineLanguage: ${f} must be a list of non-empty strings`,
      );
  }
  if (
    spec.lineComment !== undefined &&
    (typeof spec.lineComment !== 'string' || !spec.lineComment)
  )
    throw new TypeError(
      'defineLanguage: lineComment must be a non-empty string',
    );
  if (
    spec.blockComment !== undefined &&
    (!Array.isArray(spec.blockComment) ||
      spec.blockComment.length !== 2 ||
      spec.blockComment.some((k) => typeof k !== 'string' || !k))
  )
    throw new TypeError('defineLanguage: blockComment must be [open, close]');
  const fold = (s: string): string =>
    spec.caseSensitive ? s : s.toLowerCase();
  const kw = new Set(spec.keywords.map(fold));
  const ty = new Set((spec.types ?? []).map(fold));
  const co = new Set((spec.constants ?? []).map(fold));
  const quotes = spec.strings ?? ['"', "'"];
  const block = spec.blockComment;
  const def: LanguageDefinition = {
    id: spec.id.toLowerCase(),
    label: spec.label ?? spec.id,
    aliases: spec.aliases ?? [],
    family: 'other',
    tokenizeLine(line, state) {
      const tokens: CodeToken[] = [];
      let i = 0;
      let inBlock = state === 'b';
      const n = line.length;
      const push = (
        start: number,
        end: number,
        category: CodeToken['category'],
        modifiers: string[] = [],
      ): void => {
        tokens.push({ start, end, category, modifiers });
      };
      while (i < n) {
        if (inBlock) {
          const at = line.indexOf(block![1], i);
          const end = at < 0 ? n : at + block![1].length;
          push(i, end, 'comment', ['block']);
          i = end;
          if (at >= 0) inBlock = false;
          continue;
        }
        if (block && line.startsWith(block[0], i)) {
          inBlock = true;
          const at = line.indexOf(block[1], i + block[0].length);
          const end = at < 0 ? n : at + block[1].length;
          push(i, end, 'comment', ['block']);
          i = end;
          if (at >= 0) inBlock = false;
          continue;
        }
        if (spec.lineComment && line.startsWith(spec.lineComment, i)) {
          push(i, n, 'comment', ['line']);
          break;
        }
        const ch = line[i]!;
        if (quotes.includes(ch)) {
          let j = i + 1;
          while (j < n && line[j] !== ch) j += line[j] === '\\' ? 2 : 1;
          push(i, Math.min(n, j + 1), 'string');
          i = Math.min(n, j + 1);
          continue;
        }
        const w = /^[A-Za-z_][\w]*/.exec(line.slice(i));
        if (w) {
          const key = fold(w[0]);
          if (kw.has(key)) push(i, i + w[0].length, 'keyword');
          else if (ty.has(key)) push(i, i + w[0].length, 'type');
          else if (co.has(key)) push(i, i + w[0].length, 'constant');
          i += w[0].length;
          continue;
        }
        const num = /^\d+(?:\.\d+)?/.exec(line.slice(i));
        if (num) {
          push(i, i + num[0].length, 'number');
          i += num[0].length;
          continue;
        }
        i++;
      }
      return { tokens, state: inBlock ? 'b' : '' };
    },
  };
  registerLanguage(def);
  return def;
}
