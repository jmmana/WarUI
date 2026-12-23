import type { LinkRead, ImageVerdict } from './markdown-types.js';

export function readLink(s: string, at: number): LinkRead | null {
  let depth = 0;
  let j = at;
  for (; j < s.length; j++) {
    if (s[j] === '\\') j++;
    else if (s[j] === '[') depth++;
    else if (s[j] === ']' && --depth === 0) break;
  }
  if (j >= s.length) return null;
  const label = s.slice(at + 1, j);
  if (s[j + 1] !== '(') return null;
  let k = j + 2;
  let parens = 0;
  for (; k < s.length; k++) {
    if (s[k] === '\\') k++;
    else if (s[k] === '(') parens++;
    else if (s[k] === ')') {
      if (parens === 0) break;
      parens--;
    }
  }
  if (k >= s.length) return { label, href: '', end: s.length, open: true };
  const target = s
    .slice(j + 2, k)
    .trim()
    .replace(/\s+["'(].*$/s, '')
    .replace(/^<(.*)>$/, '$1');
  return { label, href: target, end: k + 1, open: false };
}


/** Removes whitespace, control and zero-width characters that browsers ignore inside URL schemes. */
function stripInvisible(url: string): string {
  let out = '';
  for (const ch of url) {
    const c = ch.codePointAt(0)!;
    const hidden =
      c <= 0x20 ||
      (c >= 0x7f && c <= 0x9f) ||
      (c >= 0x200b && c <= 0x200f) ||
      c === 0x2028 ||
      c === 0x2029 ||
      c === 0xfeff;
    if (!hidden) out += ch;
  }
  return out;
}


/** Link policy (CHAT-A04-F09). Returns a safe absolute or resolved URL, or null. */
export function safeLink(
  url: string,
  options: { allowedProtocols?: readonly string[]; linkBase?: string } = {},
): string | null {
  const allowed = options.allowedProtocols ?? [
    'http:',
    'https:',
    'mailto:',
    'tel:',
  ];
  const cleaned = stripInvisible(url);
  if (!cleaned) return null;
  const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(cleaned);
  if (scheme) {
    const protocol = `${scheme[1]!.toLowerCase()}:`;
    return allowed.includes(protocol) ? url.trim() : null;
  }
  if (cleaned.includes(':') && /^[^/?#]*:/.test(cleaned)) return null;
  if (!options.linkBase) return null;
  try {
    const resolved = new URL(url.trim(), options.linkBase);
    return allowed.includes(resolved.protocol) ? resolved.href : null;
  } catch {
    return null;
  }
}


/** Image policy (CHAT-A04-F10): remote images load only from allowed origins; data images are opt-in. */
export function checkImage(
  url: string,
  options: {
    allowedImageOrigins?: readonly string[];
    allowDataImages?: boolean;
    linkBase?: string;
  } = {},
): ImageVerdict {
  const cleaned = stripInvisible(url);
  if (/^data:/i.test(cleaned)) {
    return options.allowDataImages &&
      /^data:image\/(png|jpeg|webp)[;,]/i.test(cleaned)
      ? { ok: true, src: cleaned }
      : { ok: false, reason: 'data' };
  }
  let parsed: URL;
  try {
    parsed = new URL(url.trim(), options.linkBase);
  } catch {
    return { ok: false, reason: 'invalid' };
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:')
    return { ok: false, reason: 'protocol' };
  const origins = options.allowedImageOrigins ?? [];
  return origins.includes('*') || origins.includes(parsed.origin)
    ? { ok: true, src: parsed.href }
    : { ok: false, reason: 'origin' };
}
