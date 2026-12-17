import { type MdDocument, type MdBlock } from './md-parse-types.js';
import { getAdmonition, isBlockStart } from './md-parse-definitions.js';
import { parseList } from './md-parse-list.js';
import { parseBlocks } from './md-parse-blocks.js';
import { isBlank, ITEM } from './md-parse-lines.js';

/** Block quote block; returns the next line index, or null when the line is not one. */
export function parseBlockQuote(lines: string[], base: number, doc: MdDocument, out: MdBlock[], i: number, n: number, line: string): number | null {
  if (/^ {0,3}>/.test(line)) {
    const inner: string[] = [];
    let j = i;
    while (j < n) {
      const l = lines[j]!;
      if (/^ {0,3}>/.test(l)) inner.push(l.replace(/^ {0,3}> ?/, ''));
      else if (
        !isBlank(l) &&
        inner.length &&
        !isBlank(inner[inner.length - 1]!) &&
        !isBlockStart(l, doc, true)
      )
        inner.push(l);
      else break;
      j++;
    }
    const alert =
      doc.dialect.admonitions &&
      doc.dialect.options.admonitions.syntax !== 'container'
        ? /^ {0,3}\[!([A-Za-z][\w-]*)\]([+-])?[ \t]*(.*)$/.exec(
            inner[0] ?? '',
          )
        : null;
    const kind = alert?.[1]!.toLowerCase() ?? '';
    if (alert && doc.dialect.options.admonitions.types[kind]) {
      out.push({
        t: 'admonition',
        kind,
        title: alert[3]!.trim(),
        collapsible:
          alert[2] === '+' ? 'open' : alert[2] === '-' ? 'closed' : null,
        syntax: 'quote',
        children: parseBlocks(inner.slice(1), base + i + 1, doc),
        line: base + i,
        end: base + j,
      });
      return j;
    }
    out.push({
      t: 'quote',
      children: parseBlocks(inner, base + i, doc),
      line: base + i,
      end: base + j,
    });
    return j;
  }
  return null;
}

/** Collects the lines of a container body until its closing marker; returns them and the index where it stopped. */
function parseContainerBody(lines: string[], from: number, markerLength: number): { body: string[]; j: number } {
  const n = lines.length;
  const body: string[] = [];
  let j = from;
  let fence = '';
  while (j < n) {
    const l = lines[j]!;
    const f = /^ {0,3}(`{3,}|~{3,})/.exec(l);
    if (fence) {
      if (f && f[1]![0] === fence[0] && f[1]!.length >= fence.length)
        fence = '';
    } else if (f) fence = f[1]!;
    else if (/^\s*(:{3,})\s*$/.test(l) && l.trim().length >= markerLength)
      break;
    body.push(l);
    j++;
  }
  return { body, j };
}

/** Admonition / custom container block; returns the next line index, or null when the line is not one. */
export function parseAdmonition(lines: string[], base: number, doc: MdDocument, out: MdBlock[], i: number, n: number, line: string): number | null {
  if (doc.dialect.containers || doc.dialect.admonitions) {
    const c = /^(:{3,})\s*([\w-]+)?\s*(.*)$/.exec(line);
    const adm = c?.[2] ? getAdmonition(c[2], doc) : null;
    if (c && c[2] && (doc.dialect.containers || adm)) {
      const { body, j } = parseContainerBody(lines, i + 1, c[1]!.length);
      const closed = j < n;
      if (!closed)
        doc.diagnostics.push({
          line: base + i,
          code: 'unclosed-container',
          message: 'Container is never closed',
        });
      if (adm) {
        out.push({
          t: 'admonition',
          kind: adm.kind,
          title: c[3]!.trim(),
          collapsible: adm.collapsible,
          syntax: 'container',
          children: parseBlocks(body, base + i + 1, doc),
          line: base + i,
          end: base + j + (closed ? 1 : 0),
        });
        return j + (closed ? 1 : 0);
      }
      out.push({
        t: 'container',
        name: c[2],
        title: c[3]!.trim(),
        children: parseBlocks(body, base + i + 1, doc),
        line: base + i,
        end: base + j + (closed ? 1 : 0),
      });
      return j + (closed ? 1 : 0);
    }
  }
  return null;
}

/** List block; returns the next line index, or null when the line is not one. */
export function parseListBlock(lines: string[], base: number, doc: MdDocument, out: MdBlock[], i: number, _n: number, line: string): number | null {
  const item = ITEM.exec(line);
  if (item) {
    const r = parseList(lines, i, base, doc);
    out.push(r.block);
    return r.next;
  }
  return null;
}
