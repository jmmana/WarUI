/** HTML to markdown conversion used by rich editing and rich paste. In-house, DOM-based. */

export interface MdHtmlOptions {
  bullet?: '-' | '*' | '+';
  emphasis?: '*' | '_';
  strong?: '**' | '__';
  fence?: '```' | '~~~';
  /** Extra rules: return a string to replace the default conversion of an element. */
  rules?: Readonly<
    Record<string, (el: Element, inner: string) => string | undefined>
  >;
}

const BLOCKS = new Set([
  'p',
  'div',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'ul',
  'ol',
  'li',
  'blockquote',
  'pre',
  'hr',
  'table',
  'section',
  'article',
  'header',
  'footer',
  'dl',
  'details',
  'figure',
]);

export function mdEscapeText(text: string, lineStart = false): string {
  let t = text.replace(/\\/g, '\\\\').replace(/([*_`[\]<])/g, '\\$1');
  if (lineStart)
    t = t.replace(/^(\s*)([#>]|[-+](?=\s)|\d+(?=[.)]\s))/, '$1\\$2');
  return t;
}

export function mdFence(code: string, preferred: string = '```'): string {
  const ch = preferred[0]!;
  let max = 2;
  for (const m of code.matchAll(
    new RegExp(`${ch === '`' ? '`' : '~'}{3,}`, 'g'),
  ))
    max = Math.max(max, m[0].length);
  return ch.repeat(Math.max(3, max + 1));
}

export function mdInlineCode(text: string): string {
  let max = 0;
  for (const m of text.matchAll(/`+/g)) max = Math.max(max, m[0].length);
  const ticks = '`'.repeat(max + 1);
  const pad = /^`|`$/.test(text) || /^ .* $/.test(text) ? ' ' : '';
  return `${ticks}${pad}${text}${pad}${ticks}`;
}

export function htmlToMarkdown(
  root: Node,
  options: MdHtmlOptions = {},
): string {
  const out = blockChildren(root, options, 0)
    .replace(/\n{3,}/g, '\n\n')
    .replace(/^\n+|\n+$/g, '');
  return out;
}

function blockChildren(parent: Node, o: MdHtmlOptions, depth: number): string {
  const parts: string[] = [];
  let run = '';
  const flush = (): void => {
    const text = run
      .replace(/^[ \t]+|[ \t]+$/gm, (m) => (m.includes('\n') ? m : ''))
      .trim();
    if (text) parts.push(text);
    run = '';
  };
  for (const child of parent.childNodes) {
    if (
      child.nodeType === 1 &&
      BLOCKS.has((child as Element).tagName.toLowerCase())
    ) {
      flush();
      const b = blockOf(child as Element, o, depth);
      if (b !== '') parts.push(b);
    } else run += inlineOf(child, o);
  }
  flush();
  return parts.join('\n\n');
}

function blockOf(el: Element, o: MdHtmlOptions, depth: number): string {
  const tag = el.tagName.toLowerCase();
  const custom = o.rules?.[tag]?.(el, '');
  if (custom !== undefined) return custom;
  switch (tag) {
    case 'h1':
    case 'h2':
    case 'h3':
    case 'h4':
    case 'h5':
    case 'h6':
      return `${'#'.repeat(Number(tag[1]))} ${inlineChildren(el, o).replace(/\s+/g, ' ').trim()}`;
    case 'p':
      return inlineChildren(el, o).trim();
    case 'hr':
      return '---';
    case 'blockquote':
      return blockChildren(el, o, depth)
        .split('\n')
        .map((l) => (l ? `> ${l}` : '>'))
        .join('\n');
    case 'pre': {
      const code = el.querySelector('code');
      const text = (code ?? el).textContent.replace(/\n$/, '');
      const lang =
        /(?:^|\s)language-([\w+-]+)/.exec(
          code?.getAttribute('class') ?? '',
        )?.[1] ?? '';
      const fence = mdFence(text, o.fence);
      return `${fence}${lang}\n${text}\n${fence}`;
    }
    case 'ul':
    case 'ol':
      return listOf(el, o, depth);
    case 'table':
      return tableOf(el, o);
    default:
      return blockChildren(el, o, depth);
  }
}

function listOf(el: Element, o: MdHtmlOptions, depth: number): string {
  const ordered = el.tagName.toLowerCase() === 'ol';
  let n = Number(el.getAttribute('start') ?? 1);
  const lines: string[] = [];
  for (const li of el.children) {
    if (li.tagName.toLowerCase() !== 'li') continue;
    const marker = ordered ? `${n++}.` : (o.bullet ?? '-');
    const box = li.querySelector(':scope > input[type="checkbox"]');
    const task = box
      ? box.hasAttribute('checked') || (box as HTMLInputElement).checked
        ? '[x] '
        : '[ ] '
      : '';
    const copy = li.cloneNode(true) as Element;
    copy.querySelector(':scope > input[type="checkbox"]')?.remove();
    const body = blockChildren(copy, o, depth + 1) || '';
    const pad = ' '.repeat(marker.length + 1);
    const text = body
      .split('\n')
      .map((l, i) => (i === 0 ? l : l ? pad + l : l))
      .join('\n');
    lines.push(`${marker} ${task}${text}`);
  }
  return lines.join('\n');
}

function tableOf(el: Element, o: MdHtmlOptions): string {
  const rows = [...el.querySelectorAll('tr')];
  if (!rows.length) return '';
  const cells = (tr: Element): string[] =>
    [...tr.children].map((c) =>
      inlineChildren(c, o)
        .replace(/\s*\n\s*/g, ' ')
        .replace(/\|/g, '\\|')
        .trim(),
    );
  const head = cells(rows[0]!);
  const align = [...rows[0]!.children].map((c) => {
    const a = (
      c.getAttribute('align') ??
      /align-(left|center|right)/.exec(c.className)?.[1] ??
      ''
    ).toLowerCase();
    return a === 'center'
      ? ':---:'
      : a === 'right'
        ? '---:'
        : a === 'left'
          ? ':---'
          : '---';
  });
  const body = rows.slice(1).map((r) => cells(r));
  const line = (c: string[]): string =>
    `| ${head.map((_, i) => c[i] ?? '').join(' | ')} |`;
  return [line(head), `| ${align.join(' | ')} |`, ...body.map(line)].join('\n');
}

function inlineChildren(parent: Node, o: MdHtmlOptions): string {
  let s = '';
  for (const c of parent.childNodes) s += inlineOf(c, o);
  return s;
}

function wrap(mark: string, inner: string): string {
  const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(inner)!;
  return m[2] ? `${m[1]}${mark}${m[2]}${mark}${m[3]}` : inner;
}

function inlineOf(node: Node, o: MdHtmlOptions): string {
  if (node.nodeType === 3)
    return mdEscapeText((node.textContent ?? '').replace(/\s+/g, ' '));
  if (node.nodeType !== 1) return '';
  const el = node as Element;
  const tag = el.tagName.toLowerCase();
  const inner = (): string => inlineChildren(el, o);
  const custom = o.rules?.[tag]?.(el, inner());
  if (custom !== undefined) return custom;
  switch (tag) {
    case 'strong':
    case 'b':
      return wrap(o.strong ?? '**', inner());
    case 'em':
    case 'i':
      return wrap(o.emphasis ?? '*', inner());
    case 'del':
    case 's':
    case 'strike':
      return wrap('~~', inner());
    case 'code':
      return mdInlineCode(el.textContent ?? '');
    case 'br':
      return '  \n';
    case 'a': {
      const href = el.getAttribute('href') ?? '';
      const title = el.getAttribute('title');
      const text = inner();
      return href
        ? `[${text}](${href.replace(/[()\s]/g, (c) => encodeURIComponent(c))}${title ? ` "${title.replace(/"/g, '\\"')}"` : ''})`
        : text;
    }
    case 'img': {
      const src = el.getAttribute('src') ?? '';
      const title = el.getAttribute('title');
      return `![${(el.getAttribute('alt') ?? '').replace(/[[\]]/g, '')}](${src}${title ? ` "${title.replace(/"/g, '\\"')}"` : ''})`;
    }
    case 'script':
    case 'style':
      return '';
    default:
      return inner();
  }
}
