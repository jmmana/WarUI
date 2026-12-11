/**
 * Opt-in formatting of procedural SQL (CODEV-A10-F17): T-SQL `BEGIN ... END`, `IF ... ELSE`, `WHILE`,
 * `BEGIN TRY ... END CATCH`, PL/pgSQL bodies inside `$$` and Oracle PL/SQL blocks are indented by
 * block and the SQL statements inside follow the normal formatting rules.
 */
import type { FormatSqlOptions, FormatSqlResult } from './format-sql.js';
import { tokenize } from './registry.js';

interface Unit {
  text: string;
  /** Upper-cased first word. */
  head: string;
  comment?: boolean;
}

const STMT_START = new Set(
  'SELECT INSERT UPDATE DELETE SET EXEC EXECUTE PRINT RETURN DECLARE RAISERROR THROW TRUNCATE DROP CREATE ALTER WHILE IF BEGIN END ELSE GOTO BREAK CONTINUE WAITFOR OPEN CLOSE FETCH DEALLOCATE COMMIT ROLLBACK USE MERGE'.split(
    ' ',
  ),
);
const DML = new Set(['SELECT', 'WITH', 'INSERT', 'UPDATE', 'DELETE', 'MERGE', 'VALUES']);

type Fmt = (text: string) => FormatSqlResult;

/** Returns formatted text, or the input trimmed when a unit cannot be formatted. Never throws. */
export function formatProcedural(
  text: string,
  options: FormatSqlOptions,
  fmt: Fmt,
  level = 0,
): FormatSqlResult {
  const dialect = options.dialect || 'tsql';
  const thenStyle = dialect !== 'tsql';
  const unit = options.indent === 'tab' ? '\t' : ' '.repeat(Math.max(0, Math.min(8, Number(options.indent ?? 4))));
  const kwCase = options.keywordCase ?? 'upper';
  const toks = tokenize(text, { language: dialect });
  const units: Unit[] = [];
  const word = (k: number): string => {
    const t = toks[k];
    return t ? text.slice(t.start, t.end).toUpperCase() : '';
  };
  const isCode = (k: number): boolean => toks[k]!.category !== 'comment' && toks[k]!.category !== 'text';
  const bodies: string[] = [];
  let us = -1;
  let depth0 = 0;
  let caseDepth = 0;
  let first = '';
  let prevWord = '';
  let lastEnd = 0;
  const push = (end: number): void => {
    if (us < 0) return;
    const raw = text.slice(us, end).trim();
    if (raw) units.push({ text: raw, head: (/^[A-Za-z_]+/.exec(raw)?.[0] ?? '').toUpperCase() });
    us = -1;
    first = '';
  };
  for (let k = 0; k < toks.length; k++) {
    const t = toks[k]!;
    const w = word(k);
    if (t.category === 'comment') {
      const before = text.slice(0, t.start);
      const ownLine = /(^|\n)[ \t]*$/.test(before);
      if (ownLine) {
        push(lastEnd > us && us >= 0 ? lastEnd : t.start);
        units.push({ text: text.slice(t.start, t.end).trim(), head: '', comment: true });
        continue;
      }
      continue;
    }
    if (!isCode(k)) continue;
    const isKw = t.category.startsWith('keyword') || t.category === 'text' || /^[A-Za-z]+$/.test(w);
    if (depth0 === 0 && isKw && caseDepth === 0) {
      const nextW = word(k + 1);
      let boundary = false;
      if (w === 'BEGIN' && !/^(TRAN|TRANSACTION|WORK|DISTRIBUTED|DIALOG|CONVERSATION)$/.test(nextW)) boundary = true;
      else if (w === 'END') boundary = true;
      else if (/^(ELSE|ELSIF|ELSEIF|EXCEPTION)$/.test(w)) boundary = true;
      else if (w === 'DECLARE' && thenStyle) boundary = true;
      else if (!thenStyle && STMT_START.has(w) && us >= 0) {
        boundary = true;
        if (w === 'SELECT' && (/^(INSERT|CREATE|ALTER|WITH|EXPLAIN)$/.test(first) || /^(UNION|ALL|INTERSECT|EXCEPT|AS|IN|EXISTS|INTO|ANY|SOME)$/.test(prevWord)))
          boundary = false;
        if (w === 'SET' && /^(UPDATE|MERGE)$/.test(first)) boundary = false;
        if (/^(UPDATE|DELETE|INSERT)$/.test(w) && /^(MERGE|CREATE|ALTER)$/.test(first)) boundary = false;
        if (w === 'IF' || w === 'WHILE') boundary = !/^(IF|ELSE|WHILE)$/.test(first) || false;
        if (/^(IF|WHILE|ELSE)$/.test(first) && !/^(SELECT|INSERT|UPDATE|DELETE|SET|EXEC|EXECUTE|PRINT|RETURN|RAISERROR|THROW|BEGIN|GOTO|BREAK|CONTINUE|TRUNCATE|DROP|WAITFOR)$/.test(w) && w !== 'WHILE' && w !== 'IF') boundary = false;
        if (/^(IF|WHILE)$/.test(first) && w === 'SELECT' && /^(EXISTS|IN|NOT|\(|AND|OR|=|>|<)$/.test(prevWord)) boundary = false;
        if (/^(IF|WHILE)$/.test(first) && prevWord !== '' && !/^(EXISTS|IN|NOT|AND|OR)$/.test(prevWord) && depth0 === 0 && w !== 'END') boundary = true;
        if (/^(IF|WHILE)$/.test(first) && /^(EXISTS|IN|NOT|AND|OR)$/.test(prevWord)) boundary = false;
      } else if (us < 0) boundary = false;
      if (boundary && us >= 0 && !/^(ELSE)$/.test(first)) push(lastEnd);
      else if (boundary && us >= 0 && first === 'ELSE') push(lastEnd);
      if (boundary && /^(BEGIN|ELSE|EXCEPTION)$/.test(w)) {
        us = t.start;
        first = w;
        // BEGIN TRY / BEGIN CATCH keep their second word.
        const end = /^(TRY|CATCH)$/.test(nextW) && w === 'BEGIN' ? toks[k + 1]!.end : t.end;
        if (w !== 'BEGIN' || !/^(TRY|CATCH)$/.test(nextW)) {
          push(end);
        } else {
          k++;
          push(end);
        }
        lastEnd = end;
        prevWord = w;
        continue;
      }
      if (boundary && w === 'END') {
        us = t.start;
        first = 'END';
        let end = t.end;
        let j = k + 1;
        while (j < toks.length && !isCode(j)) j++;
        if (/^(TRY|CATCH|IF|LOOP|CASE|WHILE|REPEAT)$/.test(word(j))) {
          end = toks[j]!.end;
          k = j;
        }
        if (word(k + 1) === ';' || text[end] === ';') {
          const semi = text.indexOf(';', end);
          if (semi >= 0 && /^\s*$/.test(text.slice(end, semi))) end = semi + 1;
          while (k + 1 < toks.length && toks[k + 1]!.end <= end) k++;
        }
        push(end);
        lastEnd = end;
        prevWord = 'END';
        continue;
      }
    }
    if (us < 0) {
      us = t.start;
      first = w;
    }
    if (w === 'CASE' && depth0 === 0 && !(first === 'END')) caseDepth++;
    else if (w === 'END' && caseDepth > 0) caseDepth--;
    if (t.category === 'punctuation') {
      const ch = text[t.start];
      if (ch === '(') depth0++;
      else if (ch === ')') depth0 = Math.max(0, depth0 - 1);
    }
    lastEnd = t.end;
    prevWord = w;
    if (t.category === 'string' && /^\$[A-Za-z_]*\$/.test(text.slice(t.start, t.end)) && level < 3) {
      const m = /^(\$[A-Za-z_]*\$)([\s\S]*?)(\$[A-Za-z_]*\$)?$/.exec(text.slice(t.start, t.end));
      if (m) bodies.push(m[2]!);
    }
    if (depth0 === 0 && text[t.start] === ';' && t.category === 'punctuation') push(t.end);
    else if (
      depth0 === 0 &&
      thenStyle &&
      /^(THEN|LOOP|DO)$/.test(w) &&
      /^(IF|ELSIF|ELSEIF|WHILE|FOR|WHEN|LOOP|CASE)$/.test(first)
    )
      push(t.end);
    else if (depth0 === 0 && /^(AS|IS)$/.test(w) && /^CREATE$/.test(first) && !thenStyle) push(t.end);
  }
  push(lastEnd || text.length);

  const out: string[] = [];
  let depth = 0;
  let single = 0;
  const declare: boolean[] = [];
  const ind = (n: number): string => unit.repeat(Math.max(0, n));
  const kw = (s: string): string =>
    kwCase === 'upper' ? s.toUpperCase() : kwCase === 'lower' ? s.toLowerCase() : s;
  const control = (u: Unit): string =>
    u.text
      .replace(/\s+/g, ' ')
      .replace(/^(?:[A-Za-z]+(?: (?:TRY|CATCH|IF|LOOP|CASE|WHILE|REPEAT))?)/, (m) => kw(m))
      .replace(/\b(THEN|LOOP|AS|IS|AND|OR|NOT|IN|EXISTS|DO)\b/gi, (m) => kw(m));
  const emit = (n: number, s: string): void => {
    for (const line of s.split('\n')) out.push(line.trim() === '' ? '' : ind(n) + line);
  };
  for (const u of units) {
    if (u.comment) {
      emit(depth + single, u.text);
      continue;
    }
    const h = u.head;
    if (h === 'BEGIN' && !/^BEGIN\s+(?:TRAN|TRANSACTION|WORK)/i.test(u.text)) {
      if (declare.length && declare[declare.length - 1]) {
        declare.pop();
        depth--;
      }
      emit(depth + (single > 0 ? single - 1 : 0), control(u));
      single = 0;
      depth++;
      declare.push(false);
      continue;
    }
    if (h === 'END') {
      depth = Math.max(0, depth - 1);
      declare.pop();
      single = 0;
      emit(depth, control(u));
      continue;
    }
    if (h === 'DECLARE' && thenStyle) {
      emit(depth, control({ ...u, text: u.text }).replace(/^DECLARE.*/i, kw('DECLARE')));
      depth++;
      declare.push(true);
      const rest = u.text.replace(/^declare\s*/i, '').trim();
      if (rest) emit(depth, rest.replace(/\s+/g, ' '));
      continue;
    }
    if (/^(ELSE|ELSIF|ELSEIF)$/.test(h)) {
      single = 0;
      const lvl = thenStyle ? depth - 1 : depth;
      emit(lvl, control(u));
      if (!thenStyle) single = 1;
      continue;
    }
    if (h === 'EXCEPTION') {
      emit(depth - 1, control(u));
      continue;
    }
    if (/^(IF|WHILE|FOR|LOOP|WHEN|CASE)$/.test(h) && !(h === 'CASE' && !/^CASE\b[\s\S]*\bEND\b/i.test(u.text) === false)) {
      const lvl = depth + single;
      emit(lvl, control(u));
      if (thenStyle && /\b(THEN|LOOP|DO)\s*$/i.test(u.text)) {
        depth++;
        single = 0;
      } else if (!thenStyle) single += 1;
      continue;
    }
    const lvl = depth + single;
    let body = u.text;
    if (DML.has(h)) {
      const f = fmt(body);
      body = f.ok ? f.text.trim() : body.replace(/\s+/g, ' ');
    } else if (bodies.length && /\$[A-Za-z_]*\$/.test(body) && level < 3) {
      body = formatDollar(body, options, fmt, level, unit);
    } else body = body.replace(/\s+/g, ' ');
    emit(lvl, body);
    single = 0;
  }
  return { ok: true, text: out.join('\n') } as FormatSqlResult;
}

function formatDollar(
  stmt: string,
  options: FormatSqlOptions,
  fmt: Fmt,
  level: number,
  unit: string,
): string {
  const m = /^([\s\S]*?)(\$[A-Za-z_]*\$)([\s\S]*?)(\$[A-Za-z_]*\$)([\s\S]*)$/.exec(stmt);
  if (!m) return stmt.replace(/\s+/g, ' ');
  const inner = formatProcedural(m[3]!, options, fmt, level + 1);
  const body = inner.ok ? inner.text : m[3]!.trim();
  const pad = body
    .split('\n')
    .map((l) => (l ? unit + l : l))
    .join('\n');
  return `${m[1]!.replace(/\s+/g, ' ').trim()} ${m[2]}\n${pad}\n${m[4]}${m[5]!.replace(/\s+/g, ' ')}`;
}
