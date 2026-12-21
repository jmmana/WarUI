import { resolveEmphasis } from './md-parse-links.js';
import {
  applyAbbreviations,
  getMergedText as mergeText,
} from './md-parse-text.js';
import { type MdDocument, type MdInline } from './md-parse-types.js';
import {
  flush,
  readCodeSpan,
  readDelimiters,
  readEmoji,
  readEntity,
  readEscape,
  readMath,
  readNewline,
  stamp,
  type Scan,
} from './md-parse-inline-scan.js';
import {
  readAngle,
  readBareUrl,
  readBracket,
  readEmail,
  readImage,
} from './md-parse-inline-links.js';

/** Tries the construct that starts at the current character; returns whether one was consumed. */
function readConstruct(scan: Scan): boolean {
  const { src, doc, i } = scan;
  const ch = src[i]!;
  if (ch === '\\' && i + 1 < src.length && readEscape(scan)) return true;
  if (ch === '`') return readCodeSpan(scan);
  if (ch === '!' && src[i + 1] === '[' && readImage(scan)) return true;
  if (ch === '[' && readBracket(scan)) return true;
  if (ch === '<' && readAngle(scan)) return true;
  if (ch === '&' && readEntity(scan)) return true;
  if (ch === '\n') return readNewline(scan);
  if (doc.dialect.math && ch === '$' && readMath(scan)) return true;
  if (doc.dialect.emoji && ch === ':' && readEmoji(scan)) return true;
  if (readBareUrl(scan)) return true;
  if (ch === '@' && readEmail(scan)) return true;
  if (ch === '*' || ch === '_' || (ch === '~' && doc.dialect.strikethrough))
    return readDelimiters(scan);
  return false;
}

/** Parses one run of inline source into inline nodes; `inLink` is true inside link text. */
export function parseInlineRun(
  src: string,
  doc: MdDocument,
  depth: number,
  inLink: boolean,
): MdInline[] {
  if (depth > 12 || src.length > 200000) return [{ t: 'text', v: src }];
  const scan: Scan = {
    src,
    doc,
    depth,
    inLink,
    nodes: [],
    delims: [],
    buf: '',
    segStart: 0,
    iterStart: 0,
    stamped: 0,
    i: 0,
    parse: parseInlineRun,
  };
  while (scan.i < src.length) {
    stamp(scan);
    if (scan.buf === '') scan.segStart = scan.i;
    scan.iterStart = scan.i;
    if (readConstruct(scan)) continue;
    scan.buf += src[scan.i]!;
    scan.i++;
  }
  stamp(scan);
  flush(scan);
  stamp(scan);
  for (const d of scan.delims) d.start = d.node.pos?.[0] ?? 0;
  const resolved = resolveEmphasis(scan.nodes, scan.delims);
  return applyAbbreviations(mergeText(resolved), doc);
}
