import { type MdDocument, type MdBlock } from './md-parse-types.js';
import { parseBlocks } from './md-parse-blocks.js';
import { ABBRDEF, FOOTDEF, getIndent, isBlank, REFDEF } from './md-parse-lines.js';

/** Footnote definition block; returns the next line index, or null when the line is not one. */
export function parseFootnoteDefinition(lines: string[], base: number, doc: MdDocument, out: MdBlock[], i: number, n: number, line: string): number | null {
  if (doc.dialect.footnotes) {
    const f = FOOTDEF.exec(line);
    if (f) {
      const body = [f[2]!];
      let j = i + 1;
      while (
        j < n &&
        (isBlank(lines[j]!)
          ? isBlank(lines[j]!) && j + 1 < n && getIndent(lines[j + 1]!) >= 4
          : getIndent(lines[j]!) >= 4)
      ) {
        body.push(lines[j]!.replace(/^ {1,4}/, ''));
        j++;
      }
      doc.footnotes.push(f[1]!);
      out.push({
        t: 'footdef',
        id: f[1]!,
        children: parseBlocks(body, base + i, doc),
        line: base + i,
        end: base + j,
      });
      return j;
    }
  }
  if (doc.dialect.abbreviations) {
    const a = ABBRDEF.exec(line);
    if (a) {
      doc.abbrs.set(a[1]!, a[2]!.trim());
      return i + 1;
    }
  }
  return null;
}

/** Reference definition block; returns the next line index, or null when the line is not one. */
export function parseReferenceDefinition(_lines: string[], _base: number, doc: MdDocument, _out: MdBlock[], i: number, _n: number, line: string): number | null {
  const ref = REFDEF.exec(line);
  if (ref && !/^\[\^/.test(line.trim())) {
    const key = ref[1]!.toLowerCase().replace(/\s+/g, ' ');
    if (!doc.refs.has(key))
      doc.refs.set(key, {
        href: ref[2]!.replace(/^<|>$/g, ''),
        title: ref[3] ?? ref[4] ?? ref[5],
      });
    return i + 1;
  }
  return null;
}
