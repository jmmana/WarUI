import type { CodeToken, TokenCategory } from './tokens.js';
import {
  aggregateFunctions,
  constants,
  controlKeywords,
  ddlKeywords,
  dialects,
  dmlKeywords,
  generalKeywords,
  scalarFunctions,
  typeNames,
  type SqlDialectConfig,
  type SqlDialectId,
} from './dialect-data.js';

export interface LineResult {
  tokens: CodeToken[];
  /** Serializable state to resume with on the next line. `''` is the initial state. */
  state: string;
}

interface Vocab {
  ddl: ReadonlySet<string>;
  dml: ReadonlySet<string>;
  control: ReadonlySet<string>;
  general: ReadonlySet<string>;
  scalar: ReadonlySet<string>;
  aggregate: ReadonlySet<string>;
  types: ReadonlySet<string>;
}

const vocabCache = new Map<SqlDialectId, Vocab>();

function merge(
  a: ReadonlySet<string>,
  b: ReadonlySet<string> | undefined,
): ReadonlySet<string> {
  return b ? new Set([...a, ...b]) : a;
}

function vocabFor(cfg: SqlDialectConfig): Vocab {
  let v = vocabCache.get(cfg.id);
  if (!v) {
    v = {
      ddl: merge(ddlKeywords, cfg.ddl),
      dml: merge(dmlKeywords, cfg.dml),
      control: merge(controlKeywords, cfg.control),
      general: merge(generalKeywords, cfg.general),
      scalar: merge(scalarFunctions, cfg.functions),
      aggregate: aggregateFunctions,
      types: merge(typeNames, cfg.types),
    };
    vocabCache.set(cfg.id, v);
  }
  return v;
}

export function sqlConfig(id: SqlDialectId): SqlDialectConfig {
  return dialects[id];
}

const wordStart = /[\p{L}_]/u;
const wordPart = /[\p{L}\p{N}_$#@]/u;

function isWordStart(ch: string): boolean {
  const c = ch.charCodeAt(0);
  if (c < 128) return (c >= 65 && c <= 90) || (c >= 97 && c <= 122) || c === 95;
  return wordStart.test(ch);
}
function isWordPart(ch: string): boolean {
  const c = ch.charCodeAt(0);
  if (c < 128)
    return (
      (c >= 65 && c <= 90) ||
      (c >= 97 && c <= 122) ||
      (c >= 48 && c <= 57) ||
      c === 95 ||
      c === 36 ||
      c === 35
    );
  return wordPart.test(ch);
}
const isDigit = (ch: string | undefined): boolean =>
  ch !== undefined && ch >= '0' && ch <= '9';

const oracleBuiltins = new Set([
  'ROWNUM',
  'ROWID',
  'DUAL',
  'SYSDATE',
  'SYSTIMESTAMP',
]);
const operatorChars = '+-*/%=<>!|&^~';
const closers: Record<string, string> = {
  '[': ']',
  '(': ')',
  '{': '}',
  '<': '>',
};
const tableWords = new Set([
  'FROM',
  'JOIN',
  'INTO',
  'UPDATE',
  'TABLE',
  'TRUNCATE',
  'VIEW',
]);
const procWords = new Set([
  'PROCEDURE',
  'PROC',
  'FUNCTION',
  'EXEC',
  'EXECUTE',
  'CALL',
]);
const keepCtx = new Set([
  'IF',
  'NOT',
  'EXISTS',
  'ONLY',
  'LATERAL',
  'OR',
  'REPLACE',
  'TEMP',
  'TEMPORARY',
]);

/** Splits a state string into its mode and context. */
function parseState(state: string): [string, string] {
  const at = state.indexOf('\n');
  return at < 0 ? [state, ''] : [state.slice(0, at), state.slice(at + 1)];
}

/**
 * Tokenizes one line of SQL. Linear time: every loop advances the cursor and no regular
 * expression backtracks (CODEV-A02-F11). Offsets are relative to the line.
 */
export function tokenizeSqlLine(
  line: string,
  state: string,
  cfg: SqlDialectConfig,
): LineResult {
  const vocab = vocabFor(cfg);
  const [mode0, ctx0] = parseState(state);
  let mode = mode0;
  let ctx = ctx0;
  const n = line.length;
  const tokens: CodeToken[] = [];
  let i = 0;
  let prevDot = false;
  let castNext = false;

  const push = (
    start: number,
    end: number,
    category: TokenCategory,
    modifiers: readonly string[] = [],
  ): void => {
    if (end > start) tokens.push({ start, end, category, modifiers });
  };

  /** Scans a quoted run starting at `from` (the content, after any opener). Returns index after it. */
  const scanQuoted = (
    from: number,
    quote: string,
    backslash: boolean,
  ): { end: number; closed: boolean } => {
    let j = from;
    while (j < n) {
      const ch = line[j]!;
      if (backslash && ch === '\\') j += 2;
      else if (ch === quote) {
        if (line[j + 1] === quote) j += 2;
        else return { end: j + 1, closed: true };
      } else j++;
    }
    return { end: n, closed: false };
  };

  // Resume a multi-line construct from the previous line.
  if (mode.startsWith('c:')) {
    let depth = Number(mode.slice(2));
    let j = 0;
    while (j < n && depth > 0) {
      if (line[j] === '*' && line[j + 1] === '/') {
        depth--;
        j += 2;
      } else if (cfg.nestedComments && line[j] === '/' && line[j + 1] === '*') {
        depth++;
        j += 2;
      } else j++;
    }
    push(0, j, 'comment', depth > 0 ? ['unterminated'] : ['block']);
    i = j;
    mode = depth > 0 ? `c:${depth}` : '';
  } else if (mode.startsWith('s:') || mode.startsWith('i:')) {
    const quote = mode[2]!;
    const isString = mode[0] === 's';
    const r = scanQuoted(0, quote, isString && !!cfg.backslashEscapes);
    push(
      0,
      r.end,
      isString ? 'string' : 'identifier-quoted',
      r.closed ? [] : ['unterminated'],
    );
    i = r.end;
    mode = r.closed ? '' : mode;
  } else if (mode.startsWith('d:')) {
    const tag = mode.slice(2);
    const at = line.indexOf(tag);
    const end = at < 0 ? n : at + tag.length;
    push(0, end, 'string', at < 0 ? ['unterminated'] : []);
    i = end;
    mode = at < 0 ? mode : '';
  } else if (mode.startsWith('q:')) {
    const closer = mode.slice(2) + "'";
    const at = line.indexOf(closer);
    const end = at < 0 ? n : at + closer.length;
    push(0, end, 'string', at < 0 ? ['unterminated'] : []);
    i = end;
    mode = at < 0 ? mode : '';
  }
  // `D:tag` (dollar-quoted code) falls through to normal scanning below.

  // Batch separator lines (GO, DELIMITER, /).
  if (!mode && cfg.batchLine && i === 0 && cfg.batchLine.test(line)) {
    const m = /^\s*(\S+)/.exec(line)!;
    const start = line.indexOf(m[1]!);
    push(start, start + m[1]!.length, 'keyword-control', ['batch']);
    i = start + m[1]!.length;
    if (!/\S/.test(line.slice(i))) return { tokens, state: `${mode}\n${ctx}` };
  }

  const nextSignificant = (from: number): number => {
    let j = from;
    while (j < n && (line[j] === ' ' || line[j] === '\t')) j++;
    return j;
  };

  while (i < n) {
    const ch = line[i]!;
    if (ch === ' ' || ch === '\t' || ch === '\r') {
      i++;
      continue;
    }
    const start = i;

    // Closing of dollar-quoted code.
    if (
      mode.startsWith('D:') &&
      ch === '$' &&
      line.startsWith(mode.slice(2), i)
    ) {
      const tag = mode.slice(2);
      push(i, i + tag.length, 'string', ['delimiter']);
      i += tag.length;
      mode = '';
      ctx = '';
      continue;
    }

    // psql meta-commands run to the end of the line (CODEV-A06-F13).
    if (
      ch === '\\' &&
      cfg.metaCommands &&
      !mode &&
      !line.slice(0, i).trim() &&
      /[A-Za-z?!]/.test(line[i + 1] ?? '')
    ) {
      push(i, n, 'keyword-control', ['meta']);
      i = n;
      break;
    }
    if (cfg.oracleSyntax && line.startsWith('(+)', i)) {
      push(i, i + 3, 'operator', ['outer-join']);
      i += 3;
      continue;
    }
    if (cfg.oracleSyntax && ch === '%') {
      const m = /^%(?:TYPE|ROWTYPE|FOUND|NOTFOUND|ISOPEN|ROWCOUNT)\b/i.exec(
        line.slice(i, i + 12),
      );
      if (m) {
        push(i, i + m[0].length, 'keyword', ['attribute']);
        i += m[0].length;
        continue;
      }
    }

    // Comments.
    if (ch === '-' && line[i + 1] === '-') {
      push(i, n, 'comment', ['line']);
      i = n;
      break;
    }
    if (ch === '#' && cfg.hashComment) {
      push(i, n, 'comment', ['line']);
      i = n;
      break;
    }
    if (ch === '/' && line[i + 1] === '*') {
      let depth = 1;
      let j = i + 2;
      while (j < n && depth > 0) {
        if (line[j] === '*' && line[j + 1] === '/') {
          depth--;
          j += 2;
        } else if (
          cfg.nestedComments &&
          line[j] === '/' &&
          line[j + 1] === '*'
        ) {
          depth++;
          j += 2;
        } else j++;
      }
      push(i, j, 'comment', depth > 0 ? ['unterminated'] : ['block']);
      if (depth > 0) mode = `c:${depth}`;
      i = j;
      continue;
    }

    // Strings and quoted identifiers.
    if (ch === "'" || (ch === '"' && cfg.doubleQuoteIsString)) {
      const r = scanQuoted(i + 1, ch, !!cfg.backslashEscapes);
      push(i, r.end, 'string', r.closed ? [] : ['unterminated']);
      if (!r.closed) mode = `s:${ch}`;
      i = r.end;
      ctx = '';
      continue;
    }
    if (
      ch === '"' ||
      (ch === '`' && cfg.backticks) ||
      (ch === '[' && cfg.brackets)
    ) {
      const quote = ch === '[' ? ']' : ch;
      const r = scanQuoted(i + 1, quote, false);
      const after = nextSignificant(r.end);
      push(i, r.end, 'identifier-quoted', r.closed ? [] : ['unterminated']);
      if (!r.closed) mode = `i:${quote}`;
      i = r.end;
      if (ctx === 'table' || ctx === 'proc') {
        if (line[after] !== '.') ctx = '';
      }
      prevDot = false;
      continue;
    }

    // Dollar quoting and positional parameters.
    if (ch === '$') {
      if (cfg.dollarQuotes) {
        const tagMatch = /^\$(?:[\p{L}_][\p{L}\p{N}_]*)?\$/u.exec(
          line.slice(i, i + 64),
        );
        if (tagMatch) {
          const tag = tagMatch[0];
          const close = line.indexOf(tag, i + tag.length);
          if (close >= 0) {
            push(i, close + tag.length, 'string', ['dollar']);
            i = close + tag.length;
            continue;
          }
          const rest = line.slice(i + tag.length);
          if (!/\S/.test(rest) || /^\s*--/.test(rest)) {
            push(i, i + tag.length, 'string', ['delimiter']);
            i += tag.length;
            mode = `D:${tag}`;
            continue;
          }
          push(i, n, 'string', ['dollar', 'unterminated']);
          mode = `d:${tag}`;
          i = n;
          continue;
        }
      }
      if (cfg.positionalParams && isDigit(line[i + 1])) {
        let j = i + 1;
        while (isDigit(line[j])) j++;
        push(i, j, 'parameter', ['positional']);
        i = j;
        continue;
      }
    }

    // Numbers.
    if (isDigit(ch) || (ch === '.' && isDigit(line[i + 1]) && !prevDot)) {
      let j = i;
      if (ch === '0' && (line[i + 1] === 'x' || line[i + 1] === 'X')) {
        j = i + 2;
        while (/[0-9a-fA-F]/.test(line[j] ?? '')) j++;
      } else {
        while (isDigit(line[j])) j++;
        if (line[j] === '.' && isDigit(line[j + 1])) {
          j++;
          while (isDigit(line[j])) j++;
        } else if (
          line[j] === '.' &&
          line[j + 1] !== '.' &&
          !isWordStart(line[j + 1] ?? ' ')
        )
          j++;
        if (
          (line[j] === 'e' || line[j] === 'E') &&
          (isDigit(line[j + 1]) ||
            (/[+-]/.test(line[j + 1] ?? '') && isDigit(line[j + 2])))
        ) {
          j += 2;
          while (isDigit(line[j])) j++;
        }
      }
      push(i, j, 'number');
      i = j;
      prevDot = false;
      ctx = '';
      continue;
    }

    // Variables and parameters.
    if (ch === '@' && cfg.atVariables) {
      let j = i + 1;
      const system = line[j] === '@';
      if (system) j++;
      const nameStart = j;
      while (j < n && isWordPart(line[j]!)) j++;
      if (j > nameStart) {
        push(i, j, system ? 'variable' : 'parameter', system ? ['system'] : []);
        i = j;
        continue;
      }
    }
    if (ch === '?' && cfg.questionParams) {
      let j = i + 1;
      while (isDigit(line[j])) j++;
      push(i, j, 'parameter');
      i = j;
      continue;
    }
    if (ch === ':') {
      if (cfg.castOperator && line[i + 1] === ':') {
        push(i, i + 2, 'operator', ['cast']);
        i += 2;
        castNext = true;
        continue;
      }
      if (line[i + 1] === '=') {
        push(i, i + 2, 'operator');
        i += 2;
        continue;
      }
      if (
        (cfg.colonParams || cfg.atVariables) &&
        line[i + 1] !== undefined &&
        isWordStart(line[i + 1]!)
      ) {
        let j = i + 1;
        while (j < n && isWordPart(line[j]!)) j++;
        push(i, j, 'parameter', ['named']);
        i = j;
        continue;
      }
      push(i, i + 1, 'punctuation');
      i++;
      continue;
    }

    // Temporary tables (#t, ##t).
    if (ch === '#' && cfg.hashTemp) {
      let j = i + 1;
      while (line[j] === '#') j++;
      const nameStart = j;
      while (j < n && isWordPart(line[j]!)) j++;
      if (j > nameStart) {
        push(i, j, 'identifier', ['table', 'temp']);
        i = j;
        ctx = '';
        continue;
      }
    }

    // Words.
    if (isWordStart(ch)) {
      let j = i + 1;
      while (j < n && isWordPart(line[j]!)) j++;
      let word = line.slice(i, j);
      // Prefixed strings: N'..', E'..', B'..', X'..', U&'..', Oracle q'[..]'.
      if (
        line[j] === "'" &&
        cfg.prefixedStrings &&
        /^(?:N|E|B|X|U)$/i.test(word)
      ) {
        const r = scanQuoted(
          j + 1,
          "'",
          /^E$/i.test(word) || !!cfg.backslashEscapes,
        );
        push(
          i,
          r.end,
          'string',
          r.closed ? ['prefixed'] : ['prefixed', 'unterminated'],
        );
        if (!r.closed) mode = "s:'";
        i = r.end;
        continue;
      }
      if (
        line[j] === "'" &&
        cfg.qQuotes &&
        /^n?q$/i.test(word) &&
        j + 1 < n &&
        !/\s/.test(line[j + 1]!)
      ) {
        const open = line[j + 1]!;
        const closer = closers[open] ?? open;
        const at = line.indexOf(`${closer}'`, j + 2);
        const end = at < 0 ? n : at + 2;
        push(
          i,
          end,
          'string',
          at < 0 ? ['quoted', 'unterminated'] : ['quoted'],
        );
        if (at < 0) mode = `q:${closer}`;
        i = end;
        continue;
      }
      if (
        cfg.charsetIntroducers &&
        word[0] === '_' &&
        /^_[a-z0-9]+$/i.test(word) &&
        (line[j] === "'" || (line[j] === '"' && cfg.doubleQuoteIsString))
      ) {
        const q = line[j]!;
        const r = scanQuoted(j + 1, q, true);
        push(
          i,
          r.end,
          'string',
          r.closed ? ['prefixed', 'introducer'] : ['prefixed', 'unterminated'],
        );
        if (!r.closed) mode = `s:${q}`;
        i = r.end;
        continue;
      }
      const upper = word.toUpperCase();
      const k = nextSignificant(j);
      const nextCh = line[k];
      const followedByDot = line[j] === '.';
      const followedByParen = nextCh === '(';
      const wasDot = prevDot;
      let category: TokenCategory;
      let modifiers: string[] = [];

      const before = line.slice(0, i);
      if (castNext) {
        category = 'type';
        castNext = false;
      } else if (
        cfg.id === 'sqlite' &&
        /\bPRAGMA\s+(?:\w+\.)?$/i.test(before)
      ) {
        category = 'keyword';
        modifiers = ['pragma'];
      } else if (
        cfg.id === 'sqlite' &&
        /\bPRAGMA\s+[\w.]+\s*(?:=|\()\s*$/i.test(before)
      ) {
        category = 'constant';
        modifiers = ['pragma-value'];
      } else if (
        cfg.oracleSyntax &&
        wasDot &&
        (upper === 'NEXTVAL' || upper === 'CURRVAL')
      ) {
        category = 'keyword';
        modifiers = ['sequence'];
      } else if (
        cfg.oracleSyntax &&
        /\bCURSOR\s+$/i.test(before) &&
        !keywordLike(upper, vocab)
      ) {
        category = 'identifier';
        modifiers = ['cursor', 'declaration'];
      } else if (
        cfg.oracleSyntax &&
        !wasDot &&
        !followedByDot &&
        oracleBuiltins.has(upper)
      ) {
        category = 'identifier';
        modifiers = ctx === 'table' ? ['table', 'builtin'] : ['builtin'];
        ctx = '';
      } else if (wasDot) {
        category = followedByDot ? 'qualifier' : 'identifier';
        modifiers = followedByDot ? [] : ['column'];
        if (ctx === 'table' && !followedByDot) {
          modifiers = ['table'];
          ctx = '';
        } else if (ctx === 'proc' && !followedByDot) {
          category = 'procedure';
          modifiers = [];
          ctx = '';
        }
      } else if (
        (ctx === 'table' || ctx === 'proc') &&
        !keywordLike(upper, vocab)
      ) {
        if (followedByDot) {
          category = 'qualifier';
        } else if (ctx === 'proc') {
          category = 'procedure';
          ctx = '';
        } else {
          category = 'identifier';
          modifiers = ['table'];
          ctx = '';
        }
      } else if (
        followedByParen &&
        (vocab.aggregate.has(upper) || vocab.scalar.has(upper)) &&
        !followedByDot
      ) {
        category = vocab.aggregate.has(upper)
          ? 'function-aggregate'
          : 'function';
        modifiers = ['builtin'];
        ctx = '';
      } else if (constants.has(upper)) {
        category = 'constant';
      } else if (vocab.ddl.has(upper) && !followedByDot) {
        category = 'keyword-ddl';
      } else if (vocab.control.has(upper) && !followedByDot) {
        category = 'keyword-control';
      } else if (vocab.dml.has(upper) && !followedByDot) {
        category = 'keyword-dml';
      } else if (vocab.general.has(upper) && !followedByDot) {
        category = 'keyword';
      } else if (
        vocab.types.has(upper) &&
        !followedByDot &&
        !(
          !followedByParen &&
          /(?:\bselect(?:\s+(?:distinct|all))?|,)\s*$/i.test(
            line.slice(0, i),
          ) &&
          (nextCh === ',' || /^\s*(?:from|as)\b/i.test(line.slice(j)))
        )
      ) {
        category = 'type';
      } else if (vocab.aggregate.has(upper) || vocab.scalar.has(upper)) {
        category = 'identifier';
      } else if (followedByDot) {
        category = 'qualifier';
      } else if (followedByParen) {
        category = 'function';
        modifiers = ['user'];
      } else {
        category = 'identifier';
        modifiers = ['column'];
      }

      if (
        cfg.id === 'sqlite' &&
        category === 'keyword-ddl' &&
        /^(?:STRICT|WITHOUT|ROWID)$/.test(upper) &&
        /(?:\)|,|\bWITHOUT)\s*$/i.test(before)
      )
        modifiers = ['table-option'];

      // Context updates.
      if (category.startsWith('keyword') || category === 'type') {
        if (tableWords.has(upper)) ctx = 'table';
        else if (procWords.has(upper)) ctx = 'proc';
        else if (!keepCtx.has(upper)) ctx = '';
      }
      word = '';
      push(i, j, category, modifiers);
      i = j;
      prevDot = false;
      continue;
    }

    // Punctuation and operators.
    if (ch === '.') {
      push(i, i + 1, 'punctuation');
      i++;
      prevDot = true;
      continue;
    }
    prevDot = false;
    if (
      ch === '(' ||
      ch === ')' ||
      ch === ',' ||
      ch === ';' ||
      ch === ']' ||
      ch === '['
    ) {
      push(i, i + 1, 'punctuation');
      if (ch !== ')') ctx = ch === '(' || ch === ',' || ch === ';' ? '' : ctx;
      i++;
      continue;
    }
    if (operatorChars.includes(ch)) {
      let j = i + 1;
      while (
        j < n &&
        operatorChars.includes(line[j]!) &&
        !(line[j] === '-' && line[j + 1] === '-') &&
        !(line[j] === '/' && line[j + 1] === '*')
      )
        j++;
      push(i, j, 'operator');
      i = j;
      continue;
    }
    push(i, i + 1, 'text');
    i++;
    void start;
  }
  return { tokens, state: `${mode}\n${ctx}` };
}

function keywordLike(upper: string, vocab: Vocab): boolean {
  return (
    vocab.ddl.has(upper) ||
    vocab.dml.has(upper) ||
    vocab.control.has(upper) ||
    vocab.general.has(upper) ||
    constants.has(upper)
  );
}
