import { isBlockStart } from './md-parse-definitions.js';
import { parseInline } from './md-parse-inline.js';
import { splitRow } from './md-parse-text.js';
import { ATX, DELIM, HR, HTMLSTART, isBlank } from './md-parse-lines.js';
import { type MdAlign, type MdDocument, type MdBlock } from './md-parse-types.js';

/** ATX heading block; returns the next line index, or null when the line is not one. */
export function parseAtxHeading(_lines: string[], base: number, doc: MdDocument, out: MdBlock[], i: number, _n: number, line: string): number | null {
  const atx = ATX.exec(line);
  if (atx) {
    const raw = atx[2] ?? '';
    out.push({
      t: 'heading',
      level: atx[1]!.length,
      c: parseInline(raw, doc),
      raw,
      line: base + i,
      end: base + i + 1,
    });
    return i + 1;
  }
  if (HR.test(line)) {
    out.push({
      t: 'hr',
      marker: line.trim(),
      line: base + i,
      end: base + i + 1,
    });
    return i + 1;
  }
  return null;
}

/** Table block; returns the next line index, or null when the line is not one. */
export function parseTable(lines: string[], base: number, doc: MdDocument, out: MdBlock[], i: number, n: number, line: string): number | null {
  if (
    doc.dialect.tables &&
    line.includes('|') &&
    i + 1 < n &&
    DELIM.test(lines[i + 1]!) &&
    lines[i + 1]!.includes('-') &&
    splitRow(line).length === splitRow(lines[i + 1]!).length
  ) {
    const align = splitRow(lines[i + 1]!).map((c): MdAlign => {
      const l = c.startsWith(':');
      const r = c.endsWith(':');
      return l && r ? 'center' : r ? 'right' : l ? 'left' : null;
    });
    const headSrc = splitRow(line);
    const rowsSrc: string[][] = [];
    let j = i + 2;
    while (
      j < n &&
      !isBlank(lines[j]!) &&
      !isBlockStart(lines[j]!, doc, true)
    ) {
      const cells = splitRow(lines[j]!);
      while (cells.length < align.length) cells.push('');
      rowsSrc.push(cells.slice(0, align.length));
      j++;
    }
    out.push({
      t: 'table',
      align,
      head: headSrc.map((c) => parseInline(c, doc)),
      rows: rowsSrc.map((r) => r.map((c) => parseInline(c, doc))),
      source: [headSrc, ...rowsSrc],
      line: base + i,
      end: base + j,
    });
    return j;
  }
  return null;
}

/** HTML block block; returns the next line index, or null when the line is not one. */
export function parseHtmlBlock(lines: string[], base: number, _doc: MdDocument, out: MdBlock[], i: number, n: number, line: string): number | null {
  if (
    HTMLSTART.test(line) &&
    !/^ {0,3}<(?:a|span|em|strong|b|i|code)\b/i.test(line)
  ) {
    const body: string[] = [];
    let j = i;
    while (j < n && !isBlank(lines[j]!)) body.push(lines[j++]!);
    out.push({
      t: 'html',
      v: body.join('\n'),
      line: base + i,
      end: base + j,
    });
    return j;
  }
  return null;
}
