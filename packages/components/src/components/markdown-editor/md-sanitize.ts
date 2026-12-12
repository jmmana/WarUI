/** URL and HTML sanitising for WarMarkdownEditor. Every markdown-to-HTML path goes through here. */

export interface MdRemoval {
  kind: 'tag' | 'attribute' | 'url';
  /** The tag name, `tag[attribute]` or the blocked URL. */
  name: string;
  /** 1-based source line and column of the markup that was removed. */
  line: number;
  column: number;
}

export interface MdSanitizeReport {
  removedTags: string[];
  removedAttributes: string[];
  blockedUrls: string[];
  /** Every removal with its source position; filled when `at` is set. */
  removed?: MdRemoval[];
  /** The source position the markup being sanitised starts at. */
  at?: { line: number; column: number };
}

const note = (
  report: MdSanitizeReport,
  kind: MdRemoval['kind'],
  name: string,
): void => {
  report.removed?.push({
    kind,
    name,
    line: report.at?.line ?? 1,
    column: report.at?.column ?? 1,
  });
};

/** Never allowed, whatever the allowlist says. */
const NEVER_TAGS = new Set(['script', 'style']);

export interface MdSanitizeOptions {
  tags?: readonly string[];
  attributes?: Readonly<Record<string, readonly string[]>>;
  protocols?: readonly string[];
}

export const mdSafeTags: readonly string[] = [
  'a',
  'abbr',
  'b',
  'blockquote',
  'br',
  'code',
  'del',
  'details',
  'div',
  'em',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'hr',
  'i',
  'img',
  'kbd',
  'li',
  'mark',
  'ol',
  'p',
  'pre',
  's',
  'small',
  'span',
  'strong',
  'sub',
  'summary',
  'sup',
  'table',
  'tbody',
  'td',
  'tfoot',
  'th',
  'thead',
  'tr',
  'u',
  'ul',
];

export const mdSafeAttributes: Readonly<Record<string, readonly string[]>> = {
  '*': ['title', 'lang', 'dir', 'id', 'class'],
  a: ['href', 'rel', 'target'],
  img: ['src', 'alt', 'width', 'height'],
  td: ['align', 'colspan', 'rowspan'],
  th: ['align', 'colspan', 'rowspan', 'scope'],
  ol: ['start'],
  details: ['open'],
};

export const mdDefaultProtocols: readonly string[] = [
  'http:',
  'https:',
  'mailto:',
  'tel:',
];

const INVISIBLE = new RegExp(
  '[\\u0000-\\u0020\\u007f-\\u009f\\u00ad\\u200b-\\u200f\\u2028\\u2029\\u2060\\ufeff]',
  'g',
);

/** Returns a URL when its protocol is allowed, otherwise null. Resists whitespace and entity obfuscation. */
export function mdSafeUrl(
  url: string,
  protocols: readonly string[] = mdDefaultProtocols,
  options: { allowRelative?: boolean; allowDataImages?: boolean } = {},
): string | null {
  const decoded = url
    .replace(/&#x([0-9a-f]+);?/gi, (_, h: string) => safeChar(parseInt(h, 16)))
    .replace(/&#(\d+);?/g, (_, d: string) => safeChar(parseInt(d, 10)))
    .replace(/&colon;/gi, ':')
    .replace(/&tab;|&newline;/gi, '');
  let cleaned = decoded;
  try {
    cleaned = decodeURIComponent(decoded);
  } catch {
    cleaned = decoded;
  }
  const compact = cleaned.replace(INVISIBLE, '');
  const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(compact);
  if (scheme) {
    const proto = `${scheme[1]!.toLowerCase()}:`;
    if (
      proto === 'data:' &&
      options.allowDataImages &&
      /^data:image\/(png|jpeg|gif|webp);base64,/i.test(compact)
    )
      return url.trim();
    return protocols.includes(proto) ? url.trim() : null;
  }
  if (/^[^/?#]*:/.test(compact)) return null;
  if (/^\/\//.test(compact) && !protocols.includes('//'))
    return options.allowRelative === false ? null : url.trim();
  return options.allowRelative === false ? null : url.trim();
}

function safeChar(code: number): string {
  return code > 0 && code <= 0x10ffff && !(code >= 0xd800 && code <= 0xdfff)
    ? String.fromCodePoint(code)
    : '';
}

export const mdEscape = (s: string): string =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/** Sanitises an HTML fragment against an allowlist. Falls back to escaping when no DOM exists. */
export function mdSanitizeHtml(
  html: string,
  options: MdSanitizeOptions = {},
  report: MdSanitizeReport = {
    removedTags: [],
    removedAttributes: [],
    blockedUrls: [],
  },
): string {
  if (typeof document === 'undefined') return mdEscape(html);
  const tags = new Set(
    (options.tags ?? mdSafeTags).filter(
      (t) => !NEVER_TAGS.has(t.toLowerCase()),
    ),
  );
  const attrs = options.attributes ?? mdSafeAttributes;
  const protocols = options.protocols ?? mdDefaultProtocols;
  const template = document.createElement('template');
  template.innerHTML = html;
  const walk = (parent: Node): void => {
    for (const child of [...parent.childNodes]) {
      if (child.nodeType === 8) {
        parent.removeChild(child);
        continue;
      }
      if (child.nodeType !== 1) continue;
      const el = child as Element;
      const tag = el.tagName.toLowerCase();
      if (!tags.has(tag)) {
        report.removedTags.push(tag);
        note(report, 'tag', tag);
        if (
          /^(script|style|iframe|object|embed|svg|math|template|noscript|form|input|textarea|select|button|link|meta|base)$/.test(
            tag,
          )
        ) {
          parent.removeChild(el);
        } else {
          walk(el);
          while (el.firstChild) parent.insertBefore(el.firstChild, el);
          parent.removeChild(el);
        }
        continue;
      }
      const allowed = new Set([...(attrs['*'] ?? []), ...(attrs[tag] ?? [])]);
      for (const attr of [...el.attributes]) {
        const name = attr.name.toLowerCase();
        if (!allowed.has(name) || name.startsWith('on')) {
          report.removedAttributes.push(`${tag}[${name}]`);
          note(report, 'attribute', `${tag}[${name}]`);
          el.removeAttribute(attr.name);
          continue;
        }
        if (name === 'href' || name === 'src') {
          const ok = mdSafeUrl(attr.value, protocols, { allowRelative: true });
          if (ok === null) {
            report.blockedUrls.push(attr.value);
            note(report, 'url', attr.value);
            el.removeAttribute(attr.name);
          }
        }
        if (
          (name === 'id' || name === 'name') &&
          /^(?:__proto__|constructor|document|window|location|cookie|body|forms?|attributes|children)$/i.test(
            attr.value,
          )
        ) {
          report.removedAttributes.push(`${tag}[${name}]`);
          note(report, 'attribute', `${tag}[${name}]`);
          el.removeAttribute(attr.name);
        }
      }
      if (tag === 'a' && el.getAttribute('target') === '_blank')
        el.setAttribute('rel', 'noopener noreferrer');
      walk(el);
    }
  };
  walk(template.content);
  return template.innerHTML;
}

/** Rebuilds one raw tag from the allowlist: unknown tags vanish, unknown attributes are dropped. */
export function mdSanitizeTag(
  tag: string,
  options: MdSanitizeOptions = {},
  report: MdSanitizeReport = {
    removedTags: [],
    removedAttributes: [],
    blockedUrls: [],
  },
): string {
  const m = /^<(\/?)([a-zA-Z][a-zA-Z0-9-]*)((?:\s[^<>]*)?)(\/?)>$/.exec(tag);
  if (!m) return '';
  const name = m[2]!.toLowerCase();
  if (NEVER_TAGS.has(name) || !new Set(options.tags ?? mdSafeTags).has(name)) {
    report.removedTags.push(name);
    note(report, 'tag', name);
    return '';
  }
  if (m[1]) return `</${name}>`;
  const attrs = options.attributes ?? mdSafeAttributes;
  const allowed = new Set([...(attrs['*'] ?? []), ...(attrs[name] ?? [])]);
  const out: string[] = [];
  for (const a of m[3]!.matchAll(
    /([^\s=\/"'<>]+)(?:\s*=\s*("[^"]*"|'[^']*'|[^\s"'<>=`]+))?/g,
  )) {
    const key = a[1]!.toLowerCase();
    let value = a[2] ?? '';
    value = value.replace(/^["']|["']$/g, '');
    if (!allowed.has(key) || key.startsWith('on')) {
      report.removedAttributes.push(`${name}[${key}]`);
      note(report, 'attribute', `${name}[${key}]`);
      continue;
    }
    if (key === 'href' || key === 'src') {
      if (mdSafeUrl(value, options.protocols ?? mdDefaultProtocols) === null) {
        report.blockedUrls.push(value);
        note(report, 'url', value);
        continue;
      }
    }
    out.push(a[2] === undefined ? key : `${key}="${mdEscape(value)}"`);
  }
  return `<${name}${out.length ? ` ${out.join(' ')}` : ''}>`;
}
