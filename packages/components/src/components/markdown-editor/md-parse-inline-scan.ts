import {
  type Delim,
  isPunct,
  isWs,
  mdDecodeEntities,
  mdEmoji,
} from './md-parse-text.js';
import { getBacktickClose as findBacktickClose } from './md-parse-links.js';
import { type MdDocument, type MdInline } from './md-parse-types.js';

export interface Scan {
  src: string;
  doc: MdDocument;
  depth: number;
  inLink: boolean;
  nodes: MdInline[];
  delims: Delim[];
  buf: string;
  segStart: number;
  iterStart: number;
  stamped: number;
  i: number;
  /** Parses nested inline source (link text, image alt). */
  parse: (src: string, doc: MdDocument, depth: number, inLink: boolean) => MdInline[];
}

/** Moves the buffered text into a text node ending at `end`. */
export function flush(scan: Scan, end = scan.i): void {
  if (scan.buf) {
    scan.nodes.push({ t: 'text', v: scan.buf, pos: [scan.segStart, end] });
    scan.buf = '';
  }
}

/** Gives the nodes made by the last construct the span it covered. */
export function stamp(scan: Scan): void {
  for (; scan.stamped < scan.nodes.length; scan.stamped++)
    scan.nodes[scan.stamped]!.pos ??= [scan.iterStart, scan.i];
}

/** Handles a backslash escape or hard line break. */
export function readEscape(scan: Scan): boolean {
  const { src } = scan;
  const next = src[scan.i + 1]!;
  if (next === '\n') {
    flush(scan);
    scan.nodes.push({ t: 'br' });
    scan.i += 2;
    return true;
  }
  if (!isPunct(next)) return false;
  scan.buf += next;
  scan.i += 2;
  return true;
}

/** Handles a code span or a literal run of backticks. */
export function readCodeSpan(scan: Scan): boolean {
  const { src, i } = scan;
  let run = 1;
  while (src[i + run] === '`') run++;
  const close = findBacktickClose(src, i + run, run);
  if (close < 0) {
    scan.buf += '`'.repeat(run);
    scan.i += run;
    return true;
  }
  flush(scan);
  let code = src.slice(i + run, close).replace(/\n/g, ' ');
  if (/^ .* $/.test(code) && code.trim() !== '') code = code.slice(1, -1);
  scan.nodes.push({ t: 'code', v: code });
  scan.i = close + run;
  return true;
}

/** Handles a character or numeric entity. */
export function readEntity(scan: Scan): boolean {
  const ent = /^&(?:#x[0-9a-f]{1,6}|#\d{1,7}|[a-z]+);/i.exec(
    scan.src.slice(scan.i),
  );
  if (!ent) return false;
  scan.buf += mdDecodeEntities(ent[0]);
  scan.i += ent[0].length;
  return true;
}

/** Handles a soft or hard line break. */
export function readNewline(scan: Scan): boolean {
  const hard = / {2,}$/.test(scan.buf);
  scan.buf = scan.buf.replace(/ +$/, '');
  flush(scan);
  if (hard) scan.nodes.push({ t: 'br' });
  else scan.buf += '\n';
  scan.i++;
  while (scan.src[scan.i] === ' ') scan.i++;
  return true;
}

/** Handles inline math between dollar signs. */
export function readMath(scan: Scan): boolean {
  const m = /^\$(?!\s)([^$\n]*?[^\s$\\])\$(?!\d)/.exec(scan.src.slice(scan.i));
  if (!m) return false;
  flush(scan);
  scan.nodes.push({ t: 'math', v: m[1]! });
  scan.i += m[0].length;
  return true;
}

/** Handles an emoji shortcode. */
export function readEmoji(scan: Scan): boolean {
  const m = /^:([a-z0-9_+-]+):/.exec(scan.src.slice(scan.i));
  if (!m || !mdEmoji[m[1]!]) return false;
  flush(scan);
  scan.nodes.push({ t: 'emoji', name: m[1]!, v: mdEmoji[m[1]!]! });
  scan.i += m[0].length;
  return true;
}

/** Handles a run of emphasis delimiters (*, _ or ~). */
export function readDelimiters(scan: Scan): boolean {
  const { src, doc, i } = scan;
  const ch = src[i]!;
  let run = 1;
  while (src[i + run] === ch) run++;
  if (
    ch === '~' &&
    (run > 2 || (run === 1 && !doc.dialect.options.strikethrough.singleTilde))
  ) {
    scan.buf += ch.repeat(run);
    scan.i += run;
    return true;
  }
  const before = src[i - 1];
  const after = src[i + run];
  const leftFlank =
    !isWs(after) && (!isPunct(after) || isWs(before) || isPunct(before));
  const rightFlank =
    !isWs(before) && (!isPunct(before) || isWs(after) || isPunct(after));
  const open =
    ch === '_' ? leftFlank && (!rightFlank || isPunct(before)) : leftFlank;
  const close =
    ch === '_' ? rightFlank && (!leftFlank || isPunct(after)) : rightFlank;
  flush(scan);
  const node: MdInline = { t: 'text', v: ch.repeat(run) };
  scan.nodes.push(node);
  scan.delims.push({ ch, count: run, orig: run, open, close, node });
  scan.i += run;
  return true;
}
