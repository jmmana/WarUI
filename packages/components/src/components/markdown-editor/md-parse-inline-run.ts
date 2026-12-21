import { resolveEmphasis } from './md-parse-links.js';
import {
  applyAbbreviations,
  getMergedText as mergeText,
} from './md-parse-text.js';
import { type MdDocument, type MdInline } from './md-parse-types.js';
import {
  applyBufferedText,
  getCodeSpan,
  getDelimiters,
  getEmoji,
  getEntity,
  getEscape,
  getMath,
  getNewline,
  applyNodeSpans,
  type Scan,
} from './md-parse-inline-scan.js';
import {
  getAngle,
  getBareUrl,
  getBracket,
  getEmail,
  getImage,
} from './md-parse-inline-links.js';

/** Tries the construct that starts at the current character; returns whether one was consumed. */
function getConstruct(scan: Scan): boolean {
  const { src, doc, i } = scan;
  const ch = src[i]!;
  if (ch === '\\' && i + 1 < src.length && getEscape(scan)) return true;
  if (ch === '`') return getCodeSpan(scan);
  if (ch === '!' && src[i + 1] === '[' && getImage(scan)) return true;
  if (ch === '[' && getBracket(scan)) return true;
  if (ch === '<' && getAngle(scan)) return true;
  if (ch === '&' && getEntity(scan)) return true;
  if (ch === '\n') return getNewline(scan);
  if (doc.dialect.math && ch === '$' && getMath(scan)) return true;
  if (doc.dialect.emoji && ch === ':' && getEmoji(scan)) return true;
  if (getBareUrl(scan)) return true;
  if (ch === '@' && getEmail(scan)) return true;
  if (ch === '*' || ch === '_' || (ch === '~' && doc.dialect.strikethrough))
    return getDelimiters(scan);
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
    applyNodeSpans(scan);
    if (scan.buf === '') scan.segStart = scan.i;
    scan.iterStart = scan.i;
    if (getConstruct(scan)) continue;
    scan.buf += src[scan.i]!;
    scan.i++;
  }
  applyNodeSpans(scan);
  applyBufferedText(scan);
  applyNodeSpans(scan);
  for (const d of scan.delims) d.start = d.node.pos?.[0] ?? 0;
  const resolved = resolveEmphasis(scan.nodes, scan.delims);
  return applyAbbreviations(mergeText(resolved), doc);
}
