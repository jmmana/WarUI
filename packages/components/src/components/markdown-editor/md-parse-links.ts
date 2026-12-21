import { type Delim } from './md-parse-text.js';
import { type MdDocument, type MdInline } from './md-parse-types.js';

/** Finds where a code span of the same backtick run closes, or -1. */
export function getBacktickClose(
  src: string,
  from: number,
  run: number,
): number {
  let i = from;
  while (i < src.length) {
    const at = src.indexOf('`', i);
    if (at < 0) return -1;
    let r = 1;
    while (src[at + r] === '`') r++;
    if (r === run) return at;
    i = at + r;
  }
  return -1;
}

/** Finds the index of the bracket that closes the link text opened at `at`, skipping escapes and code spans. */
function getLinkTextEnd(src: string, at: number): number {
  let depth = 0;
  let i = at;
  for (; i < src.length; i++) {
    const c = src[i]!;
    if (c === '\\') i++;
    else if (c === '`') {
      let run = 1;
      while (src[i + run] === '`') run++;
      const close = getBacktickClose(src, i + run, run);
      if (close >= 0) i = close + run - 1;
      else i += run - 1;
    } else if (c === '[') depth++;
    else if (c === ']') {
      depth--;
      if (depth === 0) break;
    }
  }
  return i;
}

/** Parses a link or image starting at a bracket into its text, target, title and end. */
export function parseLink(
  src: string,
  at: number,
  doc: MdDocument,
  image: boolean,
): { text: string; href: string; title?: string; end: number } | null {
  const i = getLinkTextEnd(src, at);
  if (i >= src.length) return null;
  const text = src.slice(at + 1, i);
  const after = src.slice(i + 1);
  if (after[0] === '(') {
    const m =
      /^\(\s*(<[^<>\n]*>|[^\s()]*(?:\([^\s()]*\)[^\s()]*)*)(?:\s+(?:"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)'|\(((?:[^()\\]|\\.)*)\)))?\s*\)/.exec(
        after,
      );
    if (m) {
      return {
        text,
        href: resolveUrlEscapes(m[1]!.replace(/^<|>$/g, '')),
        title: m[2] ?? m[3] ?? m[4],
        end: i + 1 + m[0].length,
      };
    }
  }
  if (!image && /^\s*$/.test(text)) return null;
  const refMatch = /^\[([^\]]*)\]/.exec(after);
  const key = (refMatch && refMatch[1] ? refMatch[1] : text)
    .toLowerCase()
    .replace(/\s+/g, ' ');
  const def = doc.refs.get(key);
  if (def)
    return {
      text,
      href: def.href,
      title: def.title,
      end: i + 1 + (refMatch ? refMatch[0].length : 0),
    };
  return null;
}

/** Removes the backslash escapes of a link destination. */
export const resolveUrlEscapes = (u: string): string =>
  u.replace(/\\([!-/:-@[-`{-~])/g, '$1');

// prettier-ignore
/** Finds the nearest delimiter before `ci` that can open the emphasis closed by `closer`, or -1. */
function findOpener(live: Delim[], ci: number, closer: Delim): number {
  let oi = ci - 1;
  for (; oi >= 0; oi--) {
    const o = live[oi]!;
    if (o.ch !== closer.ch || !o.open || o.count <= 0) continue;
    if (closer.ch === '~' && o.count !== closer.count) continue;
    if (
      closer.ch !== '~' &&
      (o.close || closer.open) &&
      (o.orig + closer.orig) % 3 === 0 &&
      (o.orig % 3 !== 0 || closer.orig % 3 !== 0)
    )
      continue;
    break;
  }
  return oi;
}

/** Resolves emphasis delimiters into strong and emphasis nodes. */
export function resolveEmphasis(nodes: MdInline[], delims: Delim[]): MdInline[] {
  const list = nodes;
  const live = [...delims];
  const textOf = (d: Delim): { t: 'text'; v: string } =>
    list[list.indexOf(d.node)] as { t: 'text'; v: string };
  for (let ci = 0; ci < live.length; ci++) {
    const closer = live[ci]!;
    if (!closer.close) continue;
    while (closer.count > 0) {
      const oi = findOpener(live, ci, closer);
      if (oi < 0) break;
      const opener = live[oi]!;
      const use =
        closer.ch === '~'
          ? closer.count
          : opener.count >= 2 && closer.count >= 2
            ? 2
            : 1;
      const from = list.indexOf(opener.node);
      const to = list.indexOf(closer.node);
      const inner = list.splice(from + 1, to - from - 1);
      const kind = closer.ch === '~' ? 'del' : use === 2 ? 'strong' : 'em';
      const oStart = opener.start! + opener.count - use;
      const cEnd = closer.start! + closer.orig - closer.count + use;
      list.splice(from + 1, 0, { t: kind, c: inner, pos: [oStart, cEnd] });
      opener.count -= use;
      closer.count -= use;
      textOf(opener).v = opener.ch.repeat(opener.count);
      opener.node.pos = [opener.start!, opener.start! + opener.count];
      textOf(closer).v = closer.ch.repeat(closer.count);
      closer.node.pos = [
        closer.start! + closer.orig - closer.count,
        closer.start! + closer.orig,
      ];
      // Delimiters between the pair can no longer match anything.
      live.splice(oi + 1, ci - oi - 1);
      ci = oi + 1;
      if (opener.count <= 0) {
        list.splice(list.indexOf(opener.node), 1);
        live.splice(oi, 1);
        ci--;
      }
      if (closer.count <= 0) {
        list.splice(list.indexOf(closer.node), 1);
        break;
      }
    }
  }
  return list;
}
