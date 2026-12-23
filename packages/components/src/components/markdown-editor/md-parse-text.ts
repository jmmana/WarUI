import { type MdDocument, type MdInline } from './md-parse-types.js';

/** Splits a table row into its cells, honouring escaped pipes and code spans. */
export function parseTableRow(line: string): string[] {
  let s = line.trim();
  if (s.startsWith('|')) s = s.slice(1);
  if (s.endsWith('|') && !s.endsWith('\\|')) s = s.slice(0, -1);
  const cells: string[] = [];
  let cell = '';
  let isCode = false;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i]!;
    if (ch === '\\' && s[i + 1] === '|') {
      cell += '\\|';
      i++;
    } else if (ch === '`') {
      isCode = !isCode;
      cell += ch;
    } else if (ch === '|' && !isCode) {
      cells.push(cell.trim());
      cell = '';
    } else cell += ch;
  }
  cells.push(cell.trim());
  return cells;
}

export const ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  copy: '©',
};

/** Decodes named and numeric character references in a text. */
export function parseMarkdownEntities(text: string): string {
  return text.replace(
    /&(#x[0-9a-f]{1,6}|#\d{1,7}|[a-z]+);/gi,
    (all, body: string) => {
      if (body[0] === '#') {
        const code =
          body[1]!.toLowerCase() === 'x'
            ? parseInt(body.slice(2), 16)
            : parseInt(body.slice(1), 10);
        return code > 0 &&
          code <= 0x10ffff &&
          !(code >= 0xd800 && code <= 0xdfff)
          ? String.fromCodePoint(code)
          : '�';
      }
      return ENTITIES[body.toLowerCase()] ?? all;
    },
  );
}

export const mdEmoji: Record<string, string> = {
  smile: '😄',
  heart: '❤️',
  rocket: '🚀',
  tada: '🎉',
  thumbsup: '👍',
  warning: '⚠️',
  fire: '🔥',
  star: '⭐',
  check: '✅',
  x: '❌',
  eyes: '👀',
  bulb: '💡',
};

export const PUNCT = /[!-/:-@[-`{-~ -⁯　-〿]/;

/** True for a whitespace character. */
export const isWs = (ch: string | undefined): boolean =>
  ch === undefined || /\s/.test(ch);

/** True for an ASCII or Unicode punctuation character. */
export const isPunct = (ch: string | undefined): boolean =>
  ch !== undefined && PUNCT.test(ch);

export interface Delim {
  ch: string;
  count: number;
  orig: number;
  open: boolean;
  close: boolean;
  node: MdInline;
  start?: number;
}

/** Moves the source positions of inline nodes by a column offset. */
export function applySpanShift(nodes: MdInline[], by: number): MdInline[] {
  for (const n of nodes) {
    if (n.pos) n.pos = [n.pos[0] + by, n.pos[1] + by];
    if ('c' in n) applySpanShift(n.c, by);
  }
  return nodes;
}

export const bareCache = new Map<string, RegExp>();

/** Matches a bare URL at the start of the text for the allowed schemes; javascript:, data: and vbscript: never qualify. */
export function getBareUrlPattern(protocols: readonly string[]): RegExp {
  const key = protocols.join(',');
  let re = bareCache.get(key);
  if (!re) {
    const schemes = protocols
      .map((p) => p.replace(/:$/, '').toLowerCase())
      .filter(
        (p) =>
          /^[a-z][a-z0-9+.-]*$/.test(p) &&
          !/^(javascript|data|vbscript)$/.test(p),
      );
    re = new RegExp(
      `^(?:(?:${[...schemes, 'www\\.'].map((p) => (p === 'www\\.' ? p : `${p.replace(/[.+]/g, '\\$&')}:\\/\\/`)).join('|')})[^\\s<]+)`,
      'i',
    );
    bareCache.set(key, re);
  }
  return re;
}

/** Wraps the words defined as abbreviations in abbreviation nodes. */
export function applyAbbreviations(
  nodes: MdInline[],
  doc: MdDocument,
): MdInline[] {
  if (!doc.abbrs.size) return nodes;
  const keys = [...doc.abbrs.keys()].sort((a, b) => b.length - a.length);
  const rx = new RegExp(
    `(?<![\\p{L}\\p{N}_])(${keys.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})(?![\\p{L}\\p{N}_])`,
    'gu',
  );
  const out: MdInline[] = [];
  for (const node of nodes) {
    if (node.t === 'text') {
      let last = 0;
      for (const m of node.v.matchAll(rx)) {
        const at = (k: number): number =>
          node.pos ? Math.min(node.pos[0] + k, node.pos[1]) : 0;
        if (m.index > last)
          out.push({
            t: 'text',
            v: node.v.slice(last, m.index),
            pos: node.pos && [at(last), at(m.index)],
          });
        out.push({
          t: 'abbr',
          v: m[1]!,
          title: doc.abbrs.get(m[1]!)!,
          pos: node.pos && [at(m.index), at(m.index + m[0].length)],
        });
        last = m.index + m[0].length;
      }
      if (last < node.v.length)
        out.push({
          t: 'text',
          v: node.v.slice(last),
          pos: node.pos && [
            Math.min(node.pos[0] + last, node.pos[1]),
            node.pos[1],
          ],
        });
    } else if (node.t === 'em' || node.t === 'strong' || node.t === 'del') {
      out.push({ ...node, c: applyAbbreviations(node.c, doc) });
    } else out.push(node);
  }
  return out;
}

/** Merges adjacent text nodes into one. */
export function getMergedText(nodes: MdInline[]): MdInline[] {
  const out: MdInline[] = [];
  for (const node of nodes) {
    const last = out[out.length - 1];
    if (node.t === 'text' && last?.t === 'text') {
      last.v += node.v;
      if (last.pos && node.pos) last.pos = [last.pos[0], node.pos[1]];
    } else if (node.t === 'text' && node.v === '') continue;
    else if (node.t === 'em' || node.t === 'strong' || node.t === 'del')
      out.push({ t: node.t, c: getMergedText(node.c), pos: node.pos });
    else if (node.t === 'link') out.push({ ...node, c: getMergedText(node.c) });
    else out.push(node);
  }
  return out;
}

/** Flattens inline nodes into plain text. */
export function getPlainText(nodes: MdInline[]): string {
  return nodes
    .map((n): string => {
      switch (n.t) {
        case 'text':
        case 'code':
        case 'math':
        case 'html':
          return n.t === 'html' ? '' : n.v;
        case 'br':
          return ' ';
        case 'image':
          return n.alt;
        case 'em':
        case 'strong':
        case 'del':
        case 'link':
          return getPlainText(n.c);
        case 'footref':
          return '';
        case 'abbr':
          return n.v;
        case 'emoji':
          return n.v;
      }
    })
    .join('');
}

/** Turns a heading text into a URL-safe slug. */
export function formatMarkdownSlug(text: string): string {
  return (
    text
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^\p{L}\p{N}\s_-]/gu, '')
      .trim()
      .replace(/\s+/g, '-') || 'section'
  );
}

export { parseTableRow as splitRow };

export { parseMarkdownEntities as mdDecodeEntities };

export { getPlainText as plainOf };

export { formatMarkdownSlug as mdSlug };
