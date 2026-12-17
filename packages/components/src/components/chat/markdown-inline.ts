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


/** Parses inline markdown. Unfinished constructs follow `options.streaming`. */
export function parseInline(
  s: string,
  options: MarkdownParseOptions = {},
  depth = 0,
): Inline[] {
  const out: Inline[] = [];
  let buf = '';
  const flush = () => {
    if (buf) out.push({ t: 'text', text: buf });
    buf = '';
  };
  if (depth > 12) return [{ t: 'text', text: s }];
  const streaming = options.streaming === true;
  for (let i = 0; i < s.length; i++) {
    const c = s[i]!;
    if (c === '\\' && i + 1 < s.length && PUNCT.test(s[i + 1]!)) {
      buf += s[++i];
      continue;
    }
    if (c === '`') {
      const run = /^`+/.exec(s.slice(i))![0];
      const end = s.indexOf(run, i + run.length);
      if (end > 0 || (streaming && i + run.length < s.length)) {
        flush();
        const raw = s.slice(i + run.length, end > 0 ? end : s.length);
        out.push({ t: 'code', text: raw.replace(/^ (.*) $/s, '$1') });
        i = (end > 0 ? end + run.length : s.length) - 1;
      } else {
        buf += run;
        i += run.length - 1;
      }
      continue;
    }
    if (c === '!' && s[i + 1] === '[') {
      const link = readLink(s, i + 1);
      if (link && !link.open) {
        flush();
        out.push({ t: 'image', src: link.href, alt: link.label });
        i = link.end - 1;
        continue;
      }
    }
    if (c === '[') {
      const link = readLink(s, i);
      if (link) {
        if (link.open && !streaming) {
          buf += c;
          continue;
        }
        flush();
        if (link.open) {
          const children = parseInline(link.label, options, depth + 1);
          if (options.incompleteLinkMode === 'disabled-link')
            out.push({ t: 'link', href: '', children, disabled: true });
          else out.push(...children);
          i = s.length;
        } else {
          out.push({
            t: 'link',
            href: link.href,
            children: parseInline(link.label, options, depth + 1),
          });
          i = link.end - 1;
        }
        continue;
      }
    }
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
      marker &&
      !isSpace(s[i + marker.length]) &&
      !(marker === '_' && isWord(s[i - 1]))
    ) {
      let end = findClose(s, i + marker.length, marker);
      let unclosed = false;
      if (end < 0 && streaming) {
        end = s.length;
        unclosed = true;
      }
      if (end > i + marker.length || (unclosed && end > i + marker.length)) {
        flush();
        const inner = s.slice(i + marker.length, end);
        out.push({
          t: marker === '~~' ? 'del' : marker.length === 2 ? 'strong' : 'em',
          children: parseInline(inner, options, depth + 1),
        });
        i = unclosed ? s.length : end + marker.length - 1;
        continue;
      }
      buf += marker;
      i += marker.length - 1;
      continue;
    }
    if (c === 'h' && /^https?:\/\//i.test(s.slice(i)) && !isWord(s[i - 1])) {
      const m = /^https?:\/\/[^\s<]+/i.exec(s.slice(i))![0];
      const url = m.replace(/[.,;:!?)\]'"]+$/, '');
      flush();
      out.push({ t: 'link', href: url, children: [{ t: 'text', text: url }] });
      i += url.length - 1;
      continue;
    }
    buf += c;
  }
  flush();
  return out;
}
