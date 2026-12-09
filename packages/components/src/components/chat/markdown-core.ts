/**
 * Streaming-tolerant markdown parser and URL policy for WarChat (CHAT-A04-F01, F02, F09, F10).
 * Pure functions, no DOM. Raw HTML is never interpreted: it stays text.
 */

export type Inline =
  | { t: 'text'; text: string }
  | { t: 'strong' | 'em' | 'del'; children: Inline[] }
  | { t: 'code'; text: string }
  | { t: 'link'; href: string; children: Inline[]; disabled?: boolean }
  | { t: 'image'; src: string; alt: string };

export type Block =
  | { t: 'heading'; level: number; children: Inline[] }
  | { t: 'paragraph'; children: Inline[] }
  | { t: 'code'; lang: string; text: string; closed: boolean }
  | { t: 'quote'; children: Block[] }
  | {
      t: 'list';
      ordered: boolean;
      start: number;
      items: { task: boolean | null; children: Block[] }[];
    }
  | {
      t: 'table';
      align: ('left' | 'right' | 'center' | null)[];
      head: Inline[][];
      rows: Inline[][][];
    }
  | { t: 'hr' };

export interface MarkdownParseOptions {
  /** Close unfinished constructs while text is still arriving. */
  streaming?: boolean;
  /** What an unfinished `[text](url` shows: its text only, or a link without target. */
  incompleteLinkMode?: 'text' | 'disabled-link';
}

const FENCE = /^ {0,3}(`{3,}|~{3,})\s*([^\s`]*)[^`]*$/;
const HEADING = /^ {0,3}(#{1,6})(?:\s+(.*?))?(?:\s+#+)?\s*$/;
const HR = /^ {0,3}([-*_])(?:\s*\1){2,}\s*$/;
const ITEM = /^(\s*)([-*+]|\d{1,9}[.)])\s+(.*)$/;
const DELIM = /^\s*\|?\s*:?-+:?\s*(?:\|\s*:?-+:?\s*)*\|?\s*$/;

function splitRow(line: string): string[] {
  let s = line.trim();
  if (s.startsWith('|')) s = s.slice(1);
  if (s.endsWith('|') && !s.endsWith('\\|')) s = s.slice(0, -1);
  const cells: string[] = [];
  let cell = '';
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '\\' && s[i + 1] === '|') {
      cell += '|';
      i++;
    } else if (s[i] === '|') {
      cells.push(cell.trim());
      cell = '';
    } else cell += s[i];
  }
  cells.push(cell.trim());
  return cells;
}

const LONG_LINE = 4096;

/** Lines this long are never block syntax; skipping the regexes keeps huge inputs linear. */
const isBlockStart = (line: string) =>
  line.length <= LONG_LINE &&
  (FENCE.test(line) ||
    HEADING.test(line) ||
    HR.test(line) ||
    /^ {0,3}>/.test(line) ||
    ITEM.test(line));

/** Parses markdown into blocks. Never throws, for any input. */
export function parseMarkdown(
  source: string,
  options: MarkdownParseOptions = {},
  depth = 0,
): Block[] {
  if (depth > 40)
    return [{ t: 'paragraph', children: [{ t: 'text', text: source }] }];
  const lines = source.replace(/\r\n?/g, '\n').split('\n');
  const blocks: Block[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i]!;
    if (!line.trim()) {
      i++;
      continue;
    }
    if (line.length > LONG_LINE) {
      blocks.push({
        t: 'paragraph',
        children: parseInline(line.trim(), options),
      });
      i++;
      continue;
    }
    const fence = FENCE.exec(line);
    if (fence) {
      const marker = fence[1]!;
      const body: string[] = [];
      i++;
      let closed = false;
      while (i < lines.length) {
        const l = lines[i]!;
        if (
          new RegExp(
            `^ {0,3}${marker[0] === '`' ? '`' : '~'}{${marker.length},}\\s*$`,
          ).test(l)
        ) {
          closed = true;
          i++;
          break;
        }
        body.push(l);
        i++;
      }
      blocks.push({
        t: 'code',
        lang: fence[2] ?? '',
        text: body.join('\n'),
        closed,
      });
      continue;
    }
    const heading = HEADING.exec(line);
    if (heading) {
      blocks.push({
        t: 'heading',
        level: heading[1]!.length,
        children: parseInline(heading[2] ?? '', options),
      });
      i++;
      continue;
    }
    if (HR.test(line)) {
      blocks.push({ t: 'hr' });
      i++;
      continue;
    }
    if (/^ {0,3}>/.test(line)) {
      const body: string[] = [];
      while (i < lines.length && /^ {0,3}>/.test(lines[i]!)) {
        body.push(lines[i]!.replace(/^ {0,3}> ?/, ''));
        i++;
      }
      blocks.push({
        t: 'quote',
        children: parseMarkdown(body.join('\n'), options, depth + 1),
      });
      continue;
    }
    const item = ITEM.exec(line);
    if (item) {
      const baseIndent = item[1]!.length;
      const ordered = /\d/.test(item[2]!);
      const items: { task: boolean | null; children: Block[] }[] = [];
      const start = ordered ? parseInt(item[2]!, 10) : 1;
      while (i < lines.length) {
        const m = ITEM.exec(lines[i]!);
        if (!m || m[1]!.length !== baseIndent || /\d/.test(m[2]!) !== ordered)
          break;
        const content = [m[3]!];
        const inner = baseIndent + m[2]!.length + 1;
        i++;
        while (i < lines.length) {
          const l = lines[i]!;
          if (!l.trim()) {
            const next = lines.slice(i + 1).find((x) => x.trim());
            if (
              next !== undefined &&
              /^\s+\S/.test(next) &&
              next.search(/\S/) > baseIndent
            ) {
              content.push('');
              i++;
              continue;
            }
            break;
          }
          const indent = l.search(/\S/);
          if (indent > baseIndent) {
            content.push(l.slice(Math.min(inner, indent)));
            i++;
          } else break;
        }
        let task: boolean | null = null;
        const t = /^\[([ xX])\]\s+/.exec(content[0]!);
        if (t) {
          task = t[1] !== ' ';
          content[0] = content[0]!.slice(t[0].length);
        }
        items.push({
          task,
          children: parseMarkdown(content.join('\n'), options, depth + 1),
        });
      }
      blocks.push({ t: 'list', ordered, start, items });
      continue;
    }
    if (
      line.includes('|') &&
      i + 1 < lines.length &&
      DELIM.test(lines[i + 1]!) &&
      lines[i + 1]!.includes('-')
    ) {
      const head = splitRow(line);
      const delim = splitRow(lines[i + 1]!);
      if (head.length === delim.length) {
        const align = delim.map((d) =>
          d.startsWith(':') && d.endsWith(':')
            ? 'center'
            : d.endsWith(':')
              ? 'right'
              : d.startsWith(':')
                ? 'left'
                : null,
        );
        i += 2;
        const rows: Inline[][][] = [];
        while (
          i < lines.length &&
          lines[i]!.trim() &&
          lines[i]!.includes('|')
        ) {
          const cells = splitRow(lines[i]!);
          rows.push(head.map((_, c) => parseInline(cells[c] ?? '', options)));
          i++;
        }
        blocks.push({
          t: 'table',
          align,
          head: head.map((h) => parseInline(h, options)),
          rows,
        });
        continue;
      }
    }
    const text: string[] = [line.trim()];
    i++;
    while (i < lines.length && lines[i]!.trim() && !isBlockStart(lines[i]!)) {
      if (
        lines[i]!.includes('|') &&
        i + 1 < lines.length &&
        DELIM.test(lines[i + 1]!)
      )
        break;
      text.push(lines[i]!.trim());
      i++;
    }
    blocks.push({
      t: 'paragraph',
      children: parseInline(text.join('\n'), options),
    });
  }
  return blocks;
}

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

interface LinkRead {
  label: string;
  href: string;
  end: number;
  open: boolean;
}

function readLink(s: string, at: number): LinkRead | null {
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

export type ImageVerdict =
  | { ok: true; src: string }
  | { ok: false; reason: 'origin' | 'protocol' | 'data' | 'invalid' };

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

const esc = (s: string) =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

function inlineText(nodes: Inline[]): string {
  return nodes
    .map((n) =>
      n.t === 'text' || n.t === 'code'
        ? n.text
        : n.t === 'image'
          ? n.alt
          : inlineText(n.children),
    )
    .join('');
}

/** Plain text of a markdown document (no markers). */
export function blocksToText(blocks: Block[]): string {
  return blocks
    .map((b): string => {
      switch (b.t) {
        case 'heading':
        case 'paragraph':
          return inlineText(b.children);
        case 'code':
          return b.text;
        case 'quote':
          return blocksToText(b.children);
        case 'list':
          return b.items
            .map(
              (it, i) =>
                `${b.ordered ? `${b.start + i}.` : '-'} ${blocksToText(it.children)}`,
            )
            .join('\n');
        case 'table':
          return [b.head, ...b.rows]
            .map((r) => r.map(inlineText).join('\t'))
            .join('\n');
        case 'hr':
          return '';
      }
    })
    .filter(Boolean)
    .join('\n\n');
}

function inlineHtml(nodes: Inline[]): string {
  return nodes
    .map((n): string => {
      switch (n.t) {
        case 'text':
          return esc(n.text);
        case 'code':
          return `<code>${esc(n.text)}</code>`;
        case 'image':
          return esc(n.alt);
        case 'link': {
          const href = safeLink(n.href);
          return href && !n.disabled
            ? `<a href="${esc(href)}">${inlineHtml(n.children)}</a>`
            : inlineHtml(n.children);
        }
        default:
          return `<${n.t === 'strong' ? 'strong' : n.t === 'em' ? 'em' : 'del'}>${inlineHtml(n.children)}</${n.t === 'strong' ? 'strong' : n.t === 'em' ? 'em' : 'del'}>`;
      }
    })
    .join('');
}

/** Escaped HTML for the clipboard. Only produced from the parsed tree, never from raw input. */
export function blocksToHtml(blocks: Block[]): string {
  return blocks
    .map((b): string => {
      switch (b.t) {
        case 'heading':
          return `<h${Math.min(6, b.level)}>${inlineHtml(b.children)}</h${Math.min(6, b.level)}>`;
        case 'paragraph':
          return `<p>${inlineHtml(b.children)}</p>`;
        case 'code':
          return `<pre><code>${esc(b.text)}</code></pre>`;
        case 'quote':
          return `<blockquote>${blocksToHtml(b.children)}</blockquote>`;
        case 'list': {
          const tag = b.ordered ? 'ol' : 'ul';
          return `<${tag}>${b.items.map((it) => `<li>${blocksToHtml(it.children)}</li>`).join('')}</${tag}>`;
        }
        case 'table':
          return `<table><thead><tr>${b.head.map((h) => `<th>${inlineHtml(h)}</th>`).join('')}</tr></thead><tbody>${b.rows
            .map(
              (r) =>
                `<tr>${r.map((c) => `<td>${inlineHtml(c)}</td>`).join('')}</tr>`,
            )
            .join('')}</tbody></table>`;
        case 'hr':
          return '<hr>';
      }
    })
    .join('');
}

/** Serializes a parsed table as CSV (RFC 4180 quoting), TSV or Markdown, keeping alignment markers. */
export function tableToText(
  table: Extract<Block, { t: 'table' }>,
  format: 'csv' | 'tsv' | 'markdown',
): string {
  const rows = [table.head, ...table.rows].map((row) => row.map(inlineText));
  if (format === 'tsv')
    return rows
      .map((r) => r.map((c) => c.replace(/[\t\r\n]+/g, ' ')).join('\t'))
      .join('\n');
  if (format === 'csv') {
    const cell = (c: string) =>
      /[",\r\n]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c;
    return rows.map((r) => r.map(cell).join(',')).join('\r\n');
  }
  const line = (r: string[]) =>
    `| ${r.map((c) => c.replace(/\|/g, '\\|')).join(' | ')} |`;
  const marker = table.align.map((a) =>
    a === 'center'
      ? ':---:'
      : a === 'right'
        ? '---:'
        : a === 'left'
          ? ':---'
          : '---',
  );
  return [
    line(rows[0]!),
    `| ${marker.join(' | ')} |`,
    ...rows.slice(1).map(line),
  ].join('\n');
}
