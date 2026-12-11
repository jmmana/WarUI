import { sortDiagnostics, type CodeDiagnostic } from './diagnostics.js';
import { resolveLanguage, tokenize } from './registry.js';
import { splitStatements } from './split.js';
import type { CodeToken } from './tokens.js';
import { validateOther } from './lang-tools.js';

export interface ValidateOptions {
  language?: string;
  dialect?: string;
  /** Text is still arriving: only completed statements are checked (CODEV-A17-F21). */
  streaming?: boolean;
  /** Maximum number of diagnostics returned. Default 200. */
  maxDiagnostics?: number;
}

export interface ValidateResult {
  /**
   * `true` when the built-in checks found no problem. It never means that the code is correct,
   * safe or will run (honesty rule, CODEV-A17-F23).
   */
  valid: boolean;
  /** `false` when the language has no checker (plain text) or the text was too large. */
  checked: boolean;
  diagnostics: CodeDiagnostic[];
}

/** The statement the built-in checker cannot vouch for; shown by the UI next to the status. */
export const validationLimits = [
  'Only syntax shapes are checked: balanced parentheses and quotes, trailing commas, clause order.',
  'Table and column names, types, permissions and the data are never checked.',
  'A clean result does not mean the query is correct, safe or will run.',
] as const;

const SOURCE = 'warui-syntax';
const MAX_LENGTH = 2_000_000;

const clauseRank: Record<string, number> = {
  SELECT: 1,
  FROM: 2,
  JOIN: 2,
  WHERE: 3,
  GROUP: 4,
  HAVING: 5,
  ORDER: 6,
  LIMIT: 7,
  OFFSET: 7,
  FETCH: 7,
};
const needsOperand = new Set([
  'SELECT',
  'FROM',
  'WHERE',
  'HAVING',
  'ON',
  'JOIN',
  'AND',
  'OR',
  'BY',
  'SET',
  'INTO',
  'VALUES',
  'LIMIT',
  'WHEN',
  'THEN',
]);
const clauseWords = new Set([
  'SELECT',
  'FROM',
  'WHERE',
  'GROUP',
  'ORDER',
  'HAVING',
  'UNION',
  'INTERSECT',
  'EXCEPT',
  'LIMIT',
  'OFFSET',
  'FETCH',
  'JOIN',
  'ON',
  'SET',
  'VALUES',
  'RETURNING',
]);

class Positions {
  private starts: number[] = [0];
  constructor(text: string) {
    const re = /\r\n|\r|\n/g;
    for (let m = re.exec(text); m; m = re.exec(text))
      this.starts.push(m.index + m[0].length);
  }
  at(offset: number): { line: number; column: number } {
    let lo = 0;
    let hi = this.starts.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (this.starts[mid]! <= offset) lo = mid;
      else hi = mid - 1;
    }
    return { line: lo + 1, column: offset - this.starts[lo]! + 1 };
  }
}

/**
 * Dependency-free syntax checker. For SQL it reports unterminated strings and comments, unbalanced
 * parentheses, trailing and doubled commas, missing operands after clause keywords and clause order
 * problems. Other languages are returned as `checked: false`. Never throws.
 */
export function validate(
  text: string,
  options: ValidateOptions = {},
): ValidateResult {
  try {
    const def = resolveLanguage(options.language, options.dialect);
    if (def.family === 'other' && typeof text === 'string' && text.length <= MAX_LENGTH) {
      const found = validateOther(text, def.id, options.maxDiagnostics ?? 200);
      if (found)
        return {
          valid: !found.some((d) => d.severity === 'error'),
          checked: true,
          diagnostics: found,
        };
    }
    if (
      def.family !== 'sql' ||
      typeof text !== 'string' ||
      text.length > MAX_LENGTH
    )
      return { valid: true, checked: false, diagnostics: [] };
    const pos = new Positions(text);
    const out: CodeDiagnostic[] = [];
    const max = options.maxDiagnostics ?? 200;
    const add = (
      start: number,
      end: number,
      message: string,
      code: string,
      severity: CodeDiagnostic['severity'] = 'error',
    ): void => {
      if (out.length >= max) return;
      const a = pos.at(start);
      const b = pos.at(Math.max(start + 1, end));
      out.push({
        line: a.line,
        column: a.column,
        endLine: b.line,
        endColumn: b.column,
        severity,
        message,
        code,
        source: SOURCE,
      });
    };

    let ranges = splitStatements(text, { language: def.id });
    if (options.streaming) {
      // The last statement may still be arriving: check completed ones only.
      const last = ranges[ranges.length - 1];
      if (last && last.terminator === 'none') ranges = ranges.slice(0, -1);
    }
    const tokens = tokenize(text, { language: def.id });
    let t0 = 0;
    for (const r of ranges) {
      while (t0 < tokens.length && tokens[t0]!.end <= r.start) t0++;
      let t1 = t0;
      while (t1 < tokens.length && tokens[t1]!.start < r.end) t1++;
      checkStatement(
        text,
        tokens.slice(t0, t1),
        add,
        options.streaming === true,
      );
      t0 = t1;
    }
    if (def.dialect && def.dialect !== 'ansi')
      dialectChecks(text, tokens, def.dialect, add);
    const diagnostics = sortDiagnostics(out);
    return {
      valid: diagnostics.every((d) => d.severity !== 'error'),
      checked: true,
      diagnostics,
    };
  } catch {
    return { valid: true, checked: false, diagnostics: [] };
  }
}

function checkStatement(
  text: string,
  tokens: CodeToken[],
  add: (
    start: number,
    end: number,
    message: string,
    code: string,
    severity?: CodeDiagnostic['severity'],
  ) => void,
  streaming: boolean,
): void {
  const word = (t: CodeToken | undefined): string =>
    t ? text.slice(t.start, t.end).toUpperCase() : '';
  const isPunct = (t: CodeToken | undefined, ch: string): boolean =>
    !!t && t.category === 'punctuation' && text[t.start] === ch;
  const sig = tokens.filter((t) => t.category !== 'comment');

  // Unterminated constructs.
  for (const t of tokens) {
    if (!t.modifiers.includes('unterminated') || streaming) continue;
    const what =
      t.category === 'comment'
        ? 'comment'
        : t.category === 'identifier-quoted'
          ? 'quoted identifier'
          : 'string';
    add(
      t.start,
      Math.min(t.end, t.start + 1),
      `Unterminated ${what}.`,
      'unterminated',
      'error',
    );
  }

  // Parentheses.
  const stack: CodeToken[] = [];
  for (const t of sig) {
    if (isPunct(t, '(')) stack.push(t);
    else if (isPunct(t, ')')) {
      if (!stack.pop())
        add(t.start, t.end, "Unmatched ')'.", 'unbalanced-paren');
    }
  }
  if (!streaming)
    for (const open of stack)
      add(
        open.start,
        open.end,
        "Missing ')' for this '('.",
        'unbalanced-paren',
      );

  // Commas and missing operands.
  for (let i = 0; i < sig.length; i++) {
    const t = sig[i]!;
    const next = sig[i + 1];
    if (isPunct(t, ',')) {
      const prev = sig[i - 1];
      if (next && isPunct(next, ','))
        add(next.start, next.end, 'Doubled comma.', 'double-comma');
      else if (!next && !streaming)
        add(
          t.start,
          t.end,
          'Trailing comma at the end of the statement.',
          'trailing-comma',
        );
      else if (
        next &&
        (isPunct(next, ')') ||
          isPunct(next, ';') ||
          (next.category.startsWith('keyword') &&
            clauseWords.has(word(next)) &&
            word(next) !== 'SELECT'))
      ) {
        add(
          t.start,
          t.end,
          `Trailing comma before ${isPunct(next, ')') ? "')'" : word(next) || "';'"}.`,
          'trailing-comma',
        );
      }
      if (
        prev &&
        (isPunct(prev, '(') ||
          (prev.category.startsWith('keyword') && clauseWords.has(word(prev))))
      )
        add(
          t.start,
          t.end,
          'Comma without an item before it.',
          'leading-comma',
        );
      continue;
    }
    if (t.category.startsWith('keyword') && needsOperand.has(word(t))) {
      const w = word(t);
      if (
        !next ||
        isPunct(next, ')') ||
        isPunct(next, ';') ||
        (w !== 'ON' &&
          w !== 'JOIN' &&
          next.category.startsWith('keyword') &&
          clauseWords.has(word(next)) &&
          word(next) !== 'SELECT' &&
          w !== 'THEN' &&
          w !== 'WHEN' &&
          w !== 'VALUES' &&
          w !== 'FROM' &&
          w !== 'AND' &&
          w !== 'OR' &&
          w !== 'BY')
      ) {
        if (!next && streaming) continue;
        if (
          (w === 'AND' ||
            w === 'OR' ||
            w === 'BY' ||
            w === 'JOIN' ||
            w === 'ON') &&
          next &&
          !isPunct(next, ')') &&
          !isPunct(next, ';')
        )
          continue;
        add(
          t.start,
          t.end,
          `Expected an expression after ${w}.`,
          'missing-operand',
        );
      } else if (
        w === 'FROM' &&
        next.category.startsWith('keyword') &&
        ['WHERE', 'GROUP', 'ORDER', 'HAVING', 'LIMIT'].includes(word(next))
      ) {
        add(t.start, t.end, 'Expected a table after FROM.', 'missing-operand');
      } else if (
        w === 'SELECT' &&
        next.category.startsWith('keyword') &&
        word(next) === 'FROM'
      ) {
        add(t.start, t.end, 'The SELECT list is empty.', 'empty-select');
      }
    }
  }

  // Clause order inside each SELECT frame.
  type Frame = { rank: number; tracking: boolean; seen: Set<string> };
  const frames: Frame[] = [{ rank: 0, tracking: false, seen: new Set() }];
  const top = (): Frame => frames[frames.length - 1]!;
  for (let i = 0; i < sig.length; i++) {
    const t = sig[i]!;
    if (isPunct(t, '(')) {
      const n = word(sig[i + 1]);
      frames.push({
        rank: 0,
        tracking: n === 'SELECT' || n === 'WITH',
        seen: new Set(),
      });
      continue;
    }
    if (isPunct(t, ')')) {
      if (frames.length > 1) frames.pop();
      continue;
    }
    if (isPunct(t, ';')) {
      frames.length = 1;
      frames[0] = { rank: 0, tracking: false, seen: new Set() };
      continue;
    }
    if (t.category === 'identifier' || !t.category.startsWith('keyword'))
      continue;
    const w = word(t);
    const f = top();
    if (w === 'SELECT') {
      f.tracking = true;
      f.rank = 1;
      f.seen = new Set(['SELECT']);
      continue;
    }
    if (w === 'UNION' || w === 'INTERSECT' || w === 'EXCEPT' || w === 'MINUS') {
      f.rank = 0;
      f.seen = new Set();
      continue;
    }
    if (!f.tracking || !(w in clauseRank)) continue;
    if (w === 'GROUP' || w === 'ORDER') {
      if (word(sig[i + 1]) !== 'BY') continue;
    }
    if (w === 'FETCH' && !/^(FIRST|NEXT)$/.test(word(sig[i + 1]))) continue;
    if (w === 'FROM' && word(sig[i - 1]) === 'DISTINCT') continue;
    const rank = clauseRank[w]!;
    const label = w === 'GROUP' ? 'GROUP BY' : w === 'ORDER' ? 'ORDER BY' : w;
    if (rank < f.rank) {
      add(
        t.start,
        t.end,
        `${label} cannot come after a later clause.`,
        'clause-order',
      );
    } else if (f.seen.has(w) && w !== 'JOIN' && w !== 'OFFSET') {
      add(t.start, t.end, `Duplicate ${label} clause.`, 'duplicate-clause');
    }
    f.seen.add(w);
    f.rank = Math.max(f.rank, rank);
  }
}

/**
 * Constructs that belong to another dialect than the one the viewer was given (CODEV-A17-F12).
 * They are warnings: the code may be fine for the database it was written for.
 */
function dialectChecks(
  text: string,
  tokens: CodeToken[],
  dialect: string,
  add: (
    start: number,
    end: number,
    message: string,
    code: string,
    severity?: CodeDiagnostic['severity'],
  ) => void,
): void {
  const limitOk =
    dialect === 'mysql' || dialect === 'sqlite' || dialect === 'plpgsql';
  for (const t of tokens) {
    const w = text.slice(t.start, t.end).toUpperCase();
    if (t.category === 'operator' && w === '::' && dialect !== 'plpgsql')
      add(
        t.start,
        t.end,
        ':: casts are PostgreSQL syntax; use CAST(x AS type) in this dialect.',
        'dialect-cast',
        'warning',
      );
    else if (t.category === 'keyword-dml' && w === 'TOP' && dialect !== 'tsql')
      add(
        t.start,
        t.end,
        'TOP is T-SQL; this dialect uses LIMIT or FETCH FIRST.',
        'dialect-top',
        'warning',
      );
    else if (t.category === 'keyword-dml' && w === 'LIMIT' && !limitOk)
      add(
        t.start,
        t.end,
        'LIMIT is not available in this dialect; use TOP, OFFSET/FETCH or ROWNUM.',
        'dialect-limit',
        'warning',
      );
    else if (
      w === 'ILIKE' &&
      dialect !== 'plpgsql' &&
      t.category !== 'identifier'
    )
      add(
        t.start,
        t.end,
        'ILIKE is PostgreSQL only; use LOWER(x) LIKE LOWER(y).',
        'dialect-ilike',
        'warning',
      );
  }
}
