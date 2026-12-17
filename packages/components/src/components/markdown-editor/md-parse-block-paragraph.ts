import { isBlockStart } from './md-parse-definitions.js';
import { parseInline } from './md-parse-inline.js';
import { DELIM, isBlank } from './md-parse-lines.js';
import { parseDefinitionList } from './md-parse-block-deflist.js';
import type { BlockCursor } from './md-parse-block-cursor.js';

/** Reads the lines of one paragraph from the cursor line; setext is 1 or 2 for a heading underline, else 0. */
function parseParagraphLines(cursor: BlockCursor): { para: string[]; j: number; setext: number } {
  const { lines, doc, i, n, line } = cursor;
  const para: string[] = [line];
  let j = i + 1;
  let setext = 0;
  while (j < n) {
    const l = lines[j]!;
    if (isBlank(l)) break;
    if (/^ {0,3}=+\s*$/.test(l)) {
      setext = 1;
      j++;
      break;
    }
    if (/^ {0,3}-+\s*$/.test(l)) {
      setext = 2;
      j++;
      break;
    }
    if (isBlockStart(l, doc, true)) break;
    if (doc.dialect.definitionLists && /^ {0,3}:\s+/.test(l)) break;
    if (
      doc.dialect.tables &&
      l.includes('|') &&
      j + 1 < n &&
      DELIM.test(lines[j + 1]!) &&
      lines[j + 1]!.includes('-')
    )
      break;
    para.push(l);
    j++;
  }
  return { para, j, setext };
}

/** Paragraph (with setext heading and definition list detection) block; returns the next line index. */
export function parseParagraph(cursor: BlockCursor): number {
  const { base, doc, out, i } = cursor;
  const { para, j, setext } = parseParagraphLines(cursor);
  if (setext) {
    const raw = para.map((l) => l.trim()).join(' ');
    out.push({
      t: 'heading',
      level: setext,
      c: parseInline(raw, doc),
      raw,
      setext: true,
      line: base + i,
      end: base + j,
    });
    return j;
  }
  if (doc.dialect.definitionLists && para.length === 1) {
    const next = parseDefinitionList(cursor);
    if (next !== null) return next;
  }
  const raw = para.map((l) => l.replace(/^\s+/, '')).join('\n');
  out.push({
    t: 'paragraph',
    c: parseInline(raw, doc),
    raw,
    line: base + i,
    end: base + j,
  });
  return j;
}
