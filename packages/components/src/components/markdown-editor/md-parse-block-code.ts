import { FENCE, getIndent, isBlank } from './md-parse-lines.js';
import type { BlockCursor } from './md-parse-block-cursor.js';

/** Fenced code block; returns the next line index, or null when the line is not one. */
export function parseFencedCodeBlock(cursor: BlockCursor): number | null {
  const { lines, base, doc, out, i, n, line } = cursor;
  const fence = FENCE.exec(line);
  if (fence && !(fence[2]![0] === '`' && fence[3]!.includes('`'))) {
    const marker = fence[2]!;
    const indent = fence[1]!.length;
    const info = fence[3]!.trim();
    const body: string[] = [];
    let j = i + 1;
    let isClosed = false;
    while (j < n) {
      const t = lines[j]!.trim();
      if (
        t.length >= marker.length &&
        t[0] === marker[0] &&
        new RegExp(
          `^${marker[0] === '`' ? '`' : '~'}{${marker.length},}$`,
        ).test(t) &&
        getIndent(lines[j]!) < 4
      ) {
        isClosed = true;
        j++;
        break;
      }
      body.push(lines[j]!.slice(Math.min(indent, getIndent(lines[j]!))));
      j++;
    }
    out.push({
      t: 'code',
      lang: info.split(/\s+/)[0] ?? '',
      info,
      text: body.join('\n'),
      fenced: true,
      closed: isClosed,
      fence: marker,
      line: base + i,
      end: base + j,
    });
    if (!isClosed)
      doc.diagnostics.push({
        line: base + i,
        code: 'unclosed-fence',
        message: 'Code fence is never closed',
      });
    return j;
  }
  return null;
}

/** Math block block; returns the next line index, or null when the line is not one. */
export function parseMathBlock(cursor: BlockCursor): number | null {
  const { lines, base, doc, out, i, n, line } = cursor;
  if (doc.dialect.math && /^\s*\$\$/.test(line)) {
    const first = line.trim().slice(2);
    if (first.endsWith('$$') && first.length >= 2) {
      out.push({
        t: 'math',
        v: first.slice(0, -2).trim(),
        line: base + i,
        end: base + i + 1,
      });
      return i + 1;
    }
    const body: string[] = first ? [first] : [];
    let j = i + 1;
    while (j < n && !lines[j]!.trim().endsWith('$$')) body.push(lines[j++]!);
    if (j < n) {
      const last = lines[j]!.trim().slice(0, -2);
      if (last) body.push(last);
      j++;
    }
    out.push({
      t: 'math',
      v: body.join('\n'),
      line: base + i,
      end: base + j,
    });
    return j;
  }
  return null;
}

/** Indented code block; returns the next line index, or null when the line is not one. */
export function parseIndentedCode(cursor: BlockCursor): number | null {
  const { lines, base, out, i, n, line } = cursor;
  if (getIndent(line) >= 4) {
    const body: string[] = [];
    let j = i;
    while (j < n && (getIndent(lines[j]!) >= 4 || isBlank(lines[j]!))) {
      body.push(lines[j]!.slice(4));
      j++;
    }
    while (body.length && isBlank(body[body.length - 1]!)) {
      body.pop();
      j--;
    }
    out.push({
      t: 'code',
      lang: '',
      info: '',
      text: body.join('\n'),
      fenced: false,
      closed: true,
      fence: '',
      line: base + i,
      end: base + j,
    });
    return j;
  }
  return null;
}
