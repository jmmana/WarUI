import { resolveLanguage } from './registry.js';
import { tokenize } from './registry.js';

export interface SqlStatement {
  /** Offset of the first non-blank character. */
  start: number;
  end: number;
  text: string;
  /** `;` when terminated by a semicolon, `batch` for GO and `/` lines, `none` otherwise. */
  terminator: 'semicolon' | 'batch' | 'none';
}

/**
 * Splits a script into statements, ignoring semicolons in strings, comments, parentheses,
 * dollar-quoted bodies and BEGIN ... END blocks (CODEV-A04-F14). Batch separator lines (`GO`, `/`)
 * become their own statements with terminator `batch`.
 */
export function splitStatements(
  text: string,
  options: { language?: string; dialect?: string } = {},
): SqlStatement[] {
  const def = resolveLanguage(options.language, options.dialect);
  if (def.dialect === 'mysql' && /^[ \t]*delimiter[ \t]+\S/im.test(text))
    return splitWithDelimiter(text, options);
  const out: SqlStatement[] = [];
  if (def.family !== 'sql') {
    return /\S/.test(text)
      ? [
          {
            start: text.search(/\S/),
            end: text.trimEnd().length,
            text: text.trim(),
            terminator: 'none',
          },
        ]
      : [];
  }
  const tokens = tokenize(text, options);
  let begin = -1;
  let paren = 0;
  let block = 0;
  let dollar = 0;
  const flush = (end: number, terminator: SqlStatement['terminator']): void => {
    if (begin >= 0) {
      out.push({ start: begin, end, text: text.slice(begin, end), terminator });
    }
    begin = -1;
    paren = 0;
    block = 0;
  };
  for (let t = 0; t < tokens.length; t++) {
    const tok = tokens[t]!;
    const word = text.slice(tok.start, tok.end);
    if (tok.modifiers.includes('batch')) {
      flush(begin >= 0 ? lastEnd(tokens, t) : 0, 'none');
      out.push({
        start: tok.start,
        end: tok.end,
        text: word,
        terminator: 'batch',
      });
      continue;
    }
    if (begin < 0) begin = tok.start;
    if (tok.category === 'string' && tok.modifiers.includes('delimiter')) {
      dollar = dollar ? 0 : 1;
      if (!dollar) block = 0;
      continue;
    }
    if (tok.category === 'punctuation') {
      if (word === '(') paren++;
      else if (word === ')') paren = Math.max(0, paren - 1);
      else if (word === ';' && paren === 0 && block === 0 && dollar === 0)
        flush(tok.end, 'semicolon');
      continue;
    }
    if (tok.category === 'keyword-control' || tok.category === 'keyword') {
      const upper = word.toUpperCase();
      const next = tokens[t + 1]
        ? text.slice(tokens[t + 1]!.start, tokens[t + 1]!.end).toUpperCase()
        : '';
      if (
        upper === 'BEGIN' &&
        !/^(?:TRAN|TRANSACTION|WORK|;|DISTRIBUTED|ISOLATION)$/.test(next)
      )
        block++;
      else if (upper === 'CASE') block++;
      else if (upper === 'END' && !/^(?:IF|LOOP|WHILE|FOR|REPEAT)$/.test(next))
        block = Math.max(0, block - 1);
    }
  }
  if (begin >= 0) {
    const end = text.trimEnd().length;
    out.push({
      start: begin,
      end,
      text: text.slice(begin, end),
      terminator: 'none',
    });
  }
  return out;
}

function lastEnd(tokens: ReturnType<typeof tokenize>, before: number): number {
  return tokens[before - 1]?.end ?? 0;
}

/**
 * MySQL scripts: `DELIMITER x` lines change the terminator until the next DELIMITER line, so a routine
 * body with semicolons stays one statement (CODEV-A21-F03). DELIMITER lines are recognized at line start.
 */
function splitWithDelimiter(
  text: string,
  options: { language?: string; dialect?: string },
): SqlStatement[] {
  const out: SqlStatement[] = [];
  let delim = ';';
  let chunkStart = 0;
  let begin = -1;
  const flushChunk = (end: number): void => {
    const chunk = text.slice(chunkStart, end);
    if (!/\S/.test(chunk)) return;
    if (delim === ';') {
      for (const st of splitStatements(chunk, options))
        out.push({
          ...st,
          start: st.start + chunkStart,
          end: st.end + chunkStart,
        });
    } else {
      const lead = chunk.search(/\S/);
      const body = chunk.trimEnd();
      out.push({
        start: chunkStart + lead,
        end: chunkStart + body.length,
        text: body.slice(lead),
        terminator: 'none',
      });
    }
  };
  let offset = 0;
  for (const raw of text.split('\n')) {
    const lineStart = offset;
    offset += raw.length + 1;
    const m = /^[ \t]*delimiter[ \t]+(\S+)[ \t]*\r?$/i.exec(raw);
    if (m) {
      flushChunk(lineStart);
      out.push({
        start: lineStart + raw.search(/\S/),
        end: lineStart + raw.trimEnd().length,
        text: raw.trim(),
        terminator: 'batch',
      });
      delim = m[1]!;
      chunkStart = Math.min(text.length, offset);
      begin = -1;
      continue;
    }
    if (delim !== ';' && raw.trimEnd().endsWith(delim)) {
      const end = lineStart + raw.trimEnd().length - delim.length;
      const chunk = text.slice(chunkStart, end);
      if (/\S/.test(chunk)) {
        const lead = chunk.search(/\S/);
        out.push({
          start: chunkStart + lead,
          end,
          text: chunk.slice(lead).trimEnd(),
          terminator: 'none',
        });
      }
      chunkStart = Math.min(text.length, offset);
    }
  }
  void begin;
  flushChunk(text.length);
  return out;
}
