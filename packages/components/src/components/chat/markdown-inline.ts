import type { MarkdownParseOptions, Inline } from './markdown-types.js';
import { readLink } from './markdown-links.js';

const PUNCT = /[!-/:-@[-`{-~]/;

const isSpace = (c: string | undefined) => c === undefined || /\s/.test(c);

const isWord = (c: string | undefined) => !!c && /[\p{L}\p{N}]/u.test(c);

function findClose(s: string, from: number, marker: string): number {
  for (let j = from; j < s.length; j++) {
    if (s[j] === '\\') {
      j++;
      continue;
    }
    if (s[j] === '`') {
      const run = /^`+/.exec(s.slice(j))![0];
      const end = s.indexOf(run, j + run.length);
      if (end > 0) j = end + run.length - 1;
      continue;
    }
    if (s.startsWith(marker, j) && !isSpace(s[j - 1]) && j > from) {
      if (marker.length === 1 && (s[j + 1] === marker || s[j - 1] === marker))
        continue;
      if (marker === '_' && isWord(s[j + 1])) continue;
      return j;
    }
  }
  return -1;
}

/** Scanner state of one inline parse: the input, the output and the cursor. */
interface InlineScan {
  s: string;
  options: MarkdownParseOptions;
  depth: number;
  streaming: boolean;
  out: Inline[];
  buf: string;
  i: number;
}

/** Pushes the pending plain text of a scan as a text node. */
function flushText(scan: InlineScan): void {
  if (scan.buf) scan.out.push({ t: 'text', text: scan.buf });
  scan.buf = '';
}

/** Reads a backslash escape; returns whether it consumed input. */
function scanEscape(scan: InlineScan): boolean {
  const { s, i } = scan;
  if (s[i] !== '\\' || i + 1 >= s.length || !PUNCT.test(s[i + 1]!))
    return false;
  scan.buf += s[++scan.i];
  return true;
}

/** Reads a code span; returns whether it consumed input. */
function scanCode(scan: InlineScan): boolean {
  const { s, i } = scan;
  if (s[i] !== '`') return false;
  const run = /^`+/.exec(s.slice(i))![0];
  const end = s.indexOf(run, i + run.length);
  if (end > 0 || (scan.streaming && i + run.length < s.length)) {
    flushText(scan);
    const raw = s.slice(i + run.length, end > 0 ? end : s.length);
    scan.out.push({ t: 'code', text: raw.replace(/^ (.*) $/s, '$1') });
    scan.i = (end > 0 ? end + run.length : s.length) - 1;
  } else {
    scan.buf += run;
    scan.i += run.length - 1;
  }
  return true;
}

/** Reads an image; returns whether it consumed input. */
function scanImage(scan: InlineScan): boolean {
  const { s, i } = scan;
  if (s[i] !== '!' || s[i + 1] !== '[') return false;
  const link = readLink(s, i + 1);
  if (!link || link.open) return false;
  flushText(scan);
  scan.out.push({ t: 'image', src: link.href, alt: link.label });
  scan.i = link.end - 1;
  return true;
}

/** Reads a link, complete or unfinished; returns whether it consumed input. */
function scanLink(scan: InlineScan): boolean {
  const { s, i, options, depth } = scan;
  if (s[i] !== '[') return false;
  const link = readLink(s, i);
  if (!link) return false;
  if (link.open && !scan.streaming) {
    scan.buf += s[i];
    return true;
  }
  flushText(scan);
  if (link.open) {
    const children = parseInline(link.label, options, depth + 1);
    if (options.incompleteLinkMode === 'disabled-link')
      scan.out.push({ t: 'link', href: '', children, disabled: true });
    else scan.out.push(...children);
    scan.i = s.length;
  } else {
    scan.out.push({
      t: 'link',
      href: link.href,
      children: parseInline(link.label, options, depth + 1),
    });
    scan.i = link.end - 1;
  }
  return true;
}

/** Reads strong, emphasis or strikethrough; returns whether it consumed input. */
function scanEmphasis(scan: InlineScan): boolean {
  const { s, i, options, depth } = scan;
  const c = s[i]!;
  const double = s.startsWith('**', i)
    ? '**'
    : s.startsWith('__', i)
      ? '__'
      : s.startsWith('~~', i)
        ? '~~'
        : '';
  const single = c === '*' || c === '_' ? c : '';
  const marker = double || single;
  if (
    !marker ||
    isSpace(s[i + marker.length]) ||
    (marker === '_' && isWord(s[i - 1]))
  )
    return false;
  let end = findClose(s, i + marker.length, marker);
  let unclosed = false;
  if (end < 0 && scan.streaming) {
    end = s.length;
    unclosed = true;
  }
  if (end > i + marker.length || (unclosed && end > i + marker.length)) {
    flushText(scan);
    const inner = s.slice(i + marker.length, end);
    scan.out.push({
      t: marker === '~~' ? 'del' : marker.length === 2 ? 'strong' : 'em',
      children: parseInline(inner, options, depth + 1),
    });
    scan.i = unclosed ? s.length : end + marker.length - 1;
    return true;
  }
  scan.buf += marker;
  scan.i += marker.length - 1;
  return true;
}

/** Reads a bare http(s) address; returns whether it consumed input. */
function scanAutolink(scan: InlineScan): boolean {
  const { s, i } = scan;
  if (s[i] !== 'h' || !/^https?:\/\//i.test(s.slice(i)) || isWord(s[i - 1]))
    return false;
  const m = /^https?:\/\/[^\s<]+/i.exec(s.slice(i))![0];
  const url = m.replace(/[.,;:!?)\]'"]+$/, '');
  flushText(scan);
  scan.out.push({
    t: 'link',
    href: url,
    children: [{ t: 'text', text: url }],
  });
  scan.i += url.length - 1;
  return true;
}

/** Parses inline markdown. Unfinished constructs follow `options.streaming`. */
export function parseInline(
  s: string,
  options: MarkdownParseOptions = {},
  depth = 0,
): Inline[] {
  if (depth > 12) return [{ t: 'text', text: s }];
  const scan: InlineScan = {
    s,
    options,
    depth,
    streaming: options.streaming === true,
    out: [],
    buf: '',
    i: 0,
  };
  for (; scan.i < s.length; scan.i++) {
    if (
      scanEscape(scan) ||
      scanCode(scan) ||
      scanImage(scan) ||
      scanLink(scan) ||
      scanEmphasis(scan) ||
      scanAutolink(scan)
    )
      continue;
    scan.buf += s[scan.i]!;
  }
  flushText(scan);
  return scan.out;
}
