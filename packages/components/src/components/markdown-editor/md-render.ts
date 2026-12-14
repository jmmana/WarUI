import { type MdPosition } from './md-ast.js';
import {
  mdParse,
  parseInline,
  mdResolveDialect,
  mdSlug,
  plainOf,
  type MdBlock,
  type MdDialect,
  type MdDocument,
  type MdPreset,
  type MdInline,
} from './md-parse.js';
import {
  mdDefaultProtocols,
  mdEscape,
  mdSafeUrl,
  mdSafeAttributes,
  mdSafeTags,
  mdSanitizeHtml,
  mdSanitizeTag,
  type MdSanitizeReport,
} from './md-sanitize.js';

export type MdHtmlPolicy =
  'escape' | 'strip' | 'sanitize' | 'allowlist' | 'allow';

export type MdHeading = Extract<MdBlock, { t: 'heading' }>;

export interface MdOutlineEntry {
  level: number;
  text: string;
  id: string;
  line: number;
  children: MdOutlineEntry[];
}

export interface MdContainerPosition {
  start: { line: number; column: number };
  end: { line: number; column: number };
}

export interface MdContainerContext {
  name: string;
  args: string;
  /** The rendered HTML of the container body. */
  children: string;
  node: Extract<MdBlock, { t: 'container' }>;
  position: MdContainerPosition;
}

/** Returns the HTML of one container, or undefined to use the default markup. */
export type MdContainerRenderer = (
  ctx: MdContainerContext,
) => string | undefined;

export interface MdRenderOptions {
  /** Source ranges of blocks; when given, blocks carry data-sourcepos. */
  positions?: ReadonlyMap<MdBlock, MdPosition>;
  /** Renderers of registered container names. */
  containers?: ReadonlyMap<string, MdContainerRenderer>;
  html?: MdHtmlPolicy;
  protocols?: readonly string[];
  linkRel?: string;
  linkTarget?: string;
  /** Adds data-line attributes to blocks so the preview can map back to the source. */
  lines?: boolean;
  baseUrl?: string;
  resolveUrl?: (url: string, kind: 'link' | 'image') => string;
  headingIdPrefix?: string;
  /** Overrides the dialect's headingIds switch. */
  headingIds?: boolean;
  /** Builds the slug of a heading from its plain text and AST node. */
  slugify?: (text: string, node: MdHeading) => string;
  /** Prefix of the ids generated for task labels and footnotes. */
  idPrefix?: string;
  allowDataImages?: boolean;
  /** Replaces the HTML of one node; return undefined to keep the default. */
  nodeRenderer?: (block: MdBlock, html: string) => string | undefined;
  /** Renders the body of a fenced code block (highlighters plug in here). Must return safe HTML. */
  codeRenderer?: (
    code: string,
    lang: string,
    info: string,
  ) => string | undefined;
  report?: MdSanitizeReport;
  /** Extra tags and attributes the sanitize policy keeps; script, style and on* attributes never survive. */
  allowlist?: {
    tags?: readonly string[];
    attributes?: Readonly<Record<string, readonly string[]>>;
  };
  /** Render frontmatter and footnote definitions too (rich editing keeps every line). */
  keepAll?: boolean;
}

export interface MdRendered {
  html: string;
  doc: MdDocument;
  headings: {
    level: number;
    text: string;
    id: string;
    line: number;
    node: MdHeading;
  }[];
  footnotes: {
    label: string;
    number: number;
    refCount: number;
    node: Extract<MdBlock, { t: 'footdef' }>;
  }[];
}

interface Ctx {
  doc: MdDocument;
  opts: MdRenderOptions;
  headingIds: MdHeadingIds;
  headings: MdRendered['headings'];
  footOrder: string[];
  footRefs: Map<string, number>;
  defs: Extract<MdBlock, { t: 'footdef' }>[];
  cur?: { line: number; raw: string; cursor: number };
  report: MdSanitizeReport;
}

const RENDERED = {
  tags: [...mdSafeTags, 'input', 'section', 'dl', 'dt', 'dd', 'abbr'],
  attributes: {
    ...mdSafeAttributes,
    '*': [
      ...(mdSafeAttributes['*'] ?? []),
      'data-line',
      'data-end',
      'data-sourcepos',
      'data-math',
      'data-container',
      'data-kind',
      'data-icon',
      'aria-hidden',
      'data-footnote',
      'role',
      'aria-label',
    ],
    input: [
      'type',
      'checked',
      'disabled',
      'class',
      'data-task-line',
      'aria-labelledby',
    ],
    div: ['tabindex'],
    code: ['class'],
    table: [],
  },
};

export function mdUrl(
  ctx: { opts: MdRenderOptions; report?: MdSanitizeReport },
  url: string,
  kind: 'link' | 'image',
): string | null {
  const protocols = ctx.opts.protocols ?? mdDefaultProtocols;
  let target = url;
  if (ctx.opts.resolveUrl) target = ctx.opts.resolveUrl(url, kind);
  else if (
    ctx.opts.baseUrl &&
    !/^[a-z][a-z0-9+.-]*:|^#/i.test(url.trim()) &&
    !url.startsWith('//')
  ) {
    try {
      target = new URL(url, ctx.opts.baseUrl).href;
    } catch {
      target = url;
    }
  }
  const safe = mdSafeUrl(target, protocols, {
    allowDataImages: kind === 'image' && ctx.opts.allowDataImages,
  });
  if (safe === null) ctx.report?.blockedUrls.push(url);
  return safe;
}

/** Hands out unique heading ids: -1, -2 suffixes in document order, skipping ids the document already uses. */
export class MdHeadingIds {
  readonly enabled: boolean;
  readonly #used = new Set<string>();
  readonly #opts: MdRenderOptions;
  constructor(doc: MdDocument, opts: MdRenderOptions) {
    this.#opts = opts;
    this.enabled = opts.headingIds ?? doc.dialect.headingIds;
    const walk = (list: MdBlock[]): void => {
      for (const b of list) {
        const raw =
          b.t === 'html'
            ? b.v
            : b.t === 'paragraph' || b.t === 'heading'
              ? b.raw
              : '';
        for (const m of raw.matchAll(
          /<[a-zA-Z][^>]*?\sid\s*=\s*["']?([^\s"'>]+)/g,
        ))
          this.#used.add(m[1]!);
        if (b.t === 'quote' || b.t === 'container' || b.t === 'footdef')
          walk(b.children);
        else if (b.t === 'list') for (const i of b.items) walk(i.children);
        if (b.t === 'footdef') {
          const pre = doc.dialect.options.footnotes.idPrefix;
          this.#used.add(`${pre}fn-${b.id}`).add(`${pre}fnref-${b.id}`);
        }
      }
    };
    walk(doc.blocks);
  }
  next(text: string, node: MdHeading): string {
    const custom = this.#opts.slugify?.(text, node);
    const base =
      (typeof custom === 'string'
        ? custom.trim().replace(/\s+/g, '-')
        : mdSlug(text)) || 'section';
    const prefix = this.#opts.headingIdPrefix ?? '';
    let id = `${prefix}${base}`;
    for (let n = 1; this.#used.has(id); n++) id = `${prefix}${base}-${n}`;
    this.#used.add(id);
    return id;
  }
}

/** The headings of a document as a nested outline, using the same ids the render produces. */
export function mdOutline(
  doc: MdDocument,
  opts: MdRenderOptions = {},
): MdOutlineEntry[] {
  const ids = new MdHeadingIds(doc, opts);
  const flat: MdOutlineEntry[] = [];
  const walk = (list: MdBlock[]): void => {
    for (const b of list) {
      if (b.t === 'heading') {
        const text = plainOf(b.c);
        flat.push({
          level: b.level,
          text,
          id: ids.enabled ? ids.next(text, b) : '',
          line: b.line + 1,
          children: [],
        });
      } else if (b.t === 'quote' || b.t === 'container') walk(b.children);
      else if (b.t === 'list') for (const i of b.items) walk(i.children);
    }
  };
  walk(doc.blocks);
  const root: MdOutlineEntry[] = [];
  const stack: MdOutlineEntry[] = [];
  for (const e of flat) {
    while (stack.length && stack[stack.length - 1]!.level >= e.level)
      stack.pop();
    (stack.length ? stack[stack.length - 1]!.children : root).push(e);
    stack.push(e);
  }
  return root;
}

export function mdRender(
  source: string,
  dialect: MdDialect,
  opts: MdRenderOptions = {},
): MdRendered {
  const doc = mdParse(source, dialect);
  return mdRenderDoc(doc, opts);
}

export function mdRenderDoc(
  doc: MdDocument,
  opts: MdRenderOptions = {},
): MdRendered {
  const ctx: Ctx = {
    doc,
    opts,
    headingIds: new MdHeadingIds(doc, opts),
    headings: [],
    footOrder: [],
    footRefs: new Map(),
    defs: doc.blocks.filter(
      (b): b is Extract<MdBlock, { t: 'footdef' }> => b.t === 'footdef',
    ),
    report: opts.report ?? {
      removedTags: [],
      removedAttributes: [],
      blockedUrls: [],
      removed: [],
    },
  };
  let html = blocks(
    opts.keepAll
      ? doc.blocks
      : doc.blocks.filter((b) => b.t !== 'footdef' && b.t !== 'frontmatter'),
    ctx,
    false,
  );
  const defs = opts.keepAll ? [] : ctx.defs;
  const footnotes: MdRendered['footnotes'] = [];
  if (ctx.footOrder.length) {
    const fn = doc.dialect.options.footnotes;
    const pre = mdEscape(fn.idPrefix);
    let items = '';
    // Definitions may reference further footnotes, so the order grows while rendering.
    for (let i = 0; i < ctx.footOrder.length; i++) {
      const key = ctx.footOrder[i]!;
      const def = defs.find((d) => d.id.toLowerCase() === key);
      const body = def ? blocks(def.children, ctx, false) : '';
      const refs = ctx.footRefs.get(key) ?? 1;
      const id = mdEscape(def?.id ?? key);
      const backs = Array.from({ length: refs }, (_, r) => {
        const target =
          r === 0 ? `${pre}fnref-${id}` : `${pre}fnref-${id}-${r + 1}`;
        return `<a href="#${target}" class="footnote-back" role="doc-backlink" aria-label="Back to reference ${i + 1}${refs > 1 ? `-${r + 1}` : ''}">↩${r > 0 ? `<sup>${r + 1}</sup>` : ''}</a>`;
      }).join(' ');
      items += `<li id="${pre}fn-${id}" data-footnote="${i + 1}">${body} ${backs}</li>`;
      if (def)
        footnotes.push({
          label: def.id,
          number: i + 1,
          refCount: refs,
          node: def,
        });
    }
    html += `<section class="footnotes" role="doc-endnotes" aria-label="${mdEscape(fn.sectionLabel)}"><hr><ol>${items}</ol></section>`;
  }
  if (isSanitizing(opts.html)) {
    ctx.report.at = undefined;
    html = mdSanitizeHtml(html, renderedList(opts), ctx.report);
  }
  return { html, doc, headings: ctx.headings, footnotes };
}

function attrLine(b: MdBlock, ctx: Ctx): string {
  const line = ctx.opts.lines
    ? ` data-line="${b.line}" data-end="${b.end}"`
    : '';
  const p = ctx.opts.positions?.get(b);
  return p
    ? `${line} data-sourcepos="${p.start.line}:${p.start.column}-${p.end.line}:${p.end.column}"`
    : line;
}

function blocks(list: MdBlock[], ctx: Ctx, tight: boolean): string {
  return list.map((b) => block(b, ctx, tight)).join('\n');
}

function block(b: MdBlock, ctx: Ctx, tight: boolean): string {
  const html = blockHtml(b, ctx, tight);
  return ctx.opts.nodeRenderer?.(b, html) ?? html;
}

function blockHtml(b: MdBlock, ctx: Ctx, tight: boolean): string {
  const at = attrLine(b, ctx);
  if (b.t === 'paragraph' || b.t === 'heading')
    ctx.cur = { line: b.line, raw: b.raw, cursor: 0 };
  else if (b.t !== 'html') ctx.cur = undefined;
  switch (b.t) {
    case 'heading': {
      const text = plainOf(b.c);
      const id = ctx.headingIds.enabled ? ctx.headingIds.next(text, b) : '';
      ctx.headings.push({ level: b.level, text, id, line: b.line, node: b });
      return `<h${b.level}${id ? ` id="${mdEscape(id)}"` : ''}${at}>${inlines(b.c, ctx)}</h${b.level}>`;
    }
    case 'paragraph':
      return tight ? inlines(b.c, ctx) : `<p${at}>${inlines(b.c, ctx)}</p>`;
    case 'code': {
      const custom = ctx.opts.codeRenderer?.(b.text, b.lang, b.info);
      const cls = b.lang ? ` class="language-${mdEscape(b.lang)}"` : '';
      return `<pre${at}><code${cls}>${custom ?? mdEscape(b.text)}</code></pre>`;
    }
    case 'quote':
      return `<blockquote${at}>\n${blocks(b.children, ctx, false)}\n</blockquote>`;
    case 'list': {
      const tag = b.ordered ? 'ol' : 'ul';
      const start = b.ordered && b.start !== 1 ? ` start="${b.start}"` : '';
      const tasks = b.items.some((i) => i.task !== null)
        ? ' class="task-list"'
        : '';
      const items = b.items
        .map((item) => {
          let box = '';
          let body = blocks(item.children, ctx, b.tight);
          if (item.task !== null) {
            const id = `${ctx.opts.idPrefix ?? ''}task-${item.line + 1}`;
            const interactive = ctx.doc.dialect.options.taskLists.interactive;
            box = `<input type="checkbox" class="task-checkbox" data-task-line="${item.line + 1}" aria-labelledby="${mdEscape(id)}"${interactive ? '' : ' disabled'}${item.task ? ' checked' : ''}> `;
            const first = item.children[0];
            if (first?.t === 'paragraph') {
              const rest = blocks(item.children.slice(1), ctx, b.tight);
              const text = `<span class="task-text" id="${mdEscape(id)}">${inlines(first.c, ctx)}</span>`;
              body = b.tight
                ? text + (rest ? `\n${rest}` : '')
                : `<p>${text}</p>${rest ? `\n${rest}` : ''}`;
            }
          }
          return `<li${item.task === null ? '' : ' class="task-list-item"'}>${box}${body}</li>`;
        })
        .join('\n');
      return `<${tag}${start}${tasks}${at}>\n${items}\n</${tag}>`;
    }
    case 'table': {
      const tbl = ctx.doc.dialect.options.tables;
      const cell = (tag: string, c: MdInline[], i: number): string => {
        const al = b.align[i];
        const attrs = tag === 'th' ? ' scope="col"' : '';
        const mark = !al
          ? ''
          : tbl.alignmentMode === 'attribute'
            ? ` align="${al}"`
            : tbl.alignmentMode === 'style'
              ? ` style="text-align: ${al}"`
              : ` class="align-${al}"`;
        return `<${tag}${attrs}${mark}>${inlines(c, ctx)}</${tag}>`;
      };
      const head = `<thead><tr>${b.head.map((c, i) => cell('th', c, i)).join('')}</tr></thead>`;
      const body = b.rows.length
        ? `<tbody>${b.rows.map((r) => `<tr>${r.map((c, i) => cell('td', c, i)).join('')}</tr>`).join('')}</tbody>`
        : '';
      return tbl.scrollable && !ctx.opts.keepAll
        ? `<div class="table-scroll" tabindex="0" role="region" aria-label="${mdEscape(tbl.label)}"${at}><table>${head}${body}</table></div>`
        : `<table${at}>${head}${body}</table>`;
    }
    case 'hr':
      return `<hr${at}>`;
    case 'html':
      ctx.report.at = { line: b.line + 1, column: 1 };
      return htmlBlock(b.v, ctx);
    case 'math':
      return `<div class="math math-display"${at} data-math>${mdEscape(b.v)}</div>`;
    case 'deflist': {
      const tightDefs = ctx.doc.dialect.options.definitionLists.tight;
      return `<dl${at}>${b.items
        .map(
          (i) =>
            `<dt>${inlines(i.term, ctx)}</dt>${i.defs
              .map(
                (d) =>
                  `<dd>${blocks(d, ctx, tightDefs && d.length === 1 && d[0]!.t === 'paragraph')}</dd>`,
              )
              .join('')}`,
        )
        .join('')}</dl>`;
    }
    case 'container': {
      const children = blocks(b.children, ctx, false);
      const custom = ctx.opts.containers?.get(b.name);
      if (custom) {
        const out = custom({
          name: b.name,
          args: b.title,
          children,
          node: b,
          position: {
            start: { line: b.line + 1, column: 1 },
            end: { line: b.end, column: 1 },
          },
        });
        if (out !== undefined) return out;
      }
      const mode = ctx.doc.dialect.options.containers.unknown;
      if (mode === 'strip') return '';
      if (mode === 'paragraph')
        return `<p${at}>${mdEscape(`::: ${b.name}${b.title ? ` ${b.title}` : ''}`)}</p>\n${children}`;
      const safe = b.name.toLowerCase().replace(/[^a-z0-9_-]/g, '');
      return `<div class="war-container war-container--${safe}" data-container="${safe}"${at}>${children}</div>`;
    }
    case 'admonition': {
      const types = ctx.doc.dialect.options.admonitions.types;
      const def = types[b.kind] ?? { label: b.kind, icon: '' };
      const title = b.title || def.label;
      const kind = mdEscape(b.kind.replace(/[^a-z0-9_-]/g, ''));
      const icon = `<span class="war-admonition-icon" data-icon="${mdEscape(def.icon)}" aria-hidden="true"></span>`;
      const body = blocks(b.children, ctx, false);
      const cls = `war-admonition war-admonition--${kind}`;
      if (b.collapsible)
        return `<details class="${cls}" data-kind="${kind}"${b.collapsible === 'open' ? ' open' : ''}${at}><summary class="war-admonition-title">${icon}${inlines(parseInline(title, ctx.doc), ctx)}</summary>${body}</details>`;
      return `<div class="${cls}" role="note" data-kind="${kind}"${at}><p class="war-admonition-title">${icon}${inlines(parseInline(title, ctx.doc), ctx)}</p>${body}</div>`;
    }
    case 'footdef':
    case 'frontmatter':
      return '';
  }
}

const isSanitizing = (policy: MdHtmlPolicy | undefined): boolean =>
  policy === 'sanitize' || policy === 'allowlist';

/** The default allowlist extended with the host's tags and attributes. */
function userList(opts: MdRenderOptions): {
  tags: readonly string[];
  attributes: Record<string, readonly string[]>;
} {
  const attributes: Record<string, readonly string[]> = {
    ...mdSafeAttributes,
  };
  for (const [k, v] of Object.entries(opts.allowlist?.attributes ?? {}))
    attributes[k] = [...(attributes[k] ?? []), ...v];
  return {
    tags: [...mdSafeTags, ...(opts.allowlist?.tags ?? [])],
    attributes,
  };
}

function renderedList(opts: MdRenderOptions): {
  tags: readonly string[];
  attributes: Record<string, readonly string[]>;
} {
  const user = userList(opts);
  const attributes: Record<string, readonly string[]> = {
    ...RENDERED.attributes,
  };
  for (const [k, v] of Object.entries(user.attributes))
    attributes[k] = [...new Set([...(attributes[k] ?? []), ...v])];
  return { tags: [...new Set([...RENDERED.tags, ...user.tags])], attributes };
}

/** Records where in the source the inline markup being sanitised starts. */
function locate(ctx: Ctx, text: string): void {
  const cur = ctx.cur;
  if (!cur) return;
  const idx = cur.raw.indexOf(text, cur.cursor);
  const at = idx < 0 ? cur.cursor : idx;
  if (idx >= 0) cur.cursor = idx + text.length;
  const before = cur.raw.slice(0, at);
  const nl = before.lastIndexOf('\n');
  ctx.report.at = {
    line: cur.line + 1 + (before.match(/\n/g)?.length ?? 0),
    column: at - nl,
  };
}

function htmlBlock(raw: string, ctx: Ctx): string {
  switch (ctx.opts.html ?? 'escape') {
    case 'allow':
      return raw;
    case 'sanitize':
    case 'allowlist':
      return mdSanitizeHtml(raw, userList(ctx.opts), ctx.report);
    case 'strip':
      return '';
    default:
      return `<p>${mdEscape(raw)}</p>`;
  }
}

function inlines(list: MdInline[], ctx: Ctx): string {
  return list.map((n) => inline(n, ctx)).join('');
}

function inline(n: MdInline, ctx: Ctx): string {
  switch (n.t) {
    case 'text':
      return mdEscape(n.v);
    case 'code':
      return `<code>${mdEscape(n.v)}</code>`;
    case 'em':
    case 'strong':
      return `<${n.t}>${inlines(n.c, ctx)}</${n.t}>`;
    case 'del':
      return `<del>${inlines(n.c, ctx)}</del>`;
    case 'br':
      return '<br>';
    case 'link': {
      const href = mdUrl(ctx, n.href, 'link');
      const inner = inlines(n.c, ctx);
      if (href === null) return `<span class="blocked-link">${inner}</span>`;
      const title = n.title ? ` title="${mdEscape(n.title)}"` : '';
      const external = /^https?:/i.test(href);
      const target =
        ctx.opts.linkTarget && external
          ? ` target="${mdEscape(ctx.opts.linkTarget)}"`
          : '';
      const rel =
        ctx.opts.linkRel ?? (ctx.opts.linkTarget ? 'noopener noreferrer' : '');
      return `<a href="${mdEscape(href)}"${title}${target}${rel ? ` rel="${mdEscape(rel)}"` : ''}>${inner}</a>`;
    }
    case 'image': {
      const src = mdUrl(ctx, n.src, 'image');
      if (src === null)
        return `<span class="blocked-image">${mdEscape(n.alt)}</span>`;
      return `<img src="${mdEscape(src)}" alt="${mdEscape(n.alt)}"${n.title ? ` title="${mdEscape(n.title)}"` : ''}>`;
    }
    case 'html':
      switch (ctx.opts.html ?? 'escape') {
        case 'allow':
          return n.v;
        case 'sanitize':
        case 'allowlist':
          locate(ctx, n.v);
          return mdSanitizeTag(n.v, userList(ctx.opts), ctx.report);
        case 'strip':
          return '';
        default:
          return mdEscape(n.v);
      }
    case 'footref': {
      const key = n.id.toLowerCase();
      const def = ctx.defs.find((d) => d.id.toLowerCase() === key);
      if (!def) return mdEscape(`[^${n.id}]`);
      let idx = ctx.footOrder.indexOf(key);
      if (idx < 0) {
        ctx.footOrder.push(key);
        idx = ctx.footOrder.length - 1;
      }
      const count = (ctx.footRefs.get(key) ?? 0) + 1;
      ctx.footRefs.set(key, count);
      const pre = mdEscape(ctx.doc.dialect.options.footnotes.idPrefix);
      const id = mdEscape(def.id);
      return `<sup class="footnote-ref"><a href="#${pre}fn-${id}" id="${pre}fnref-${id}${count > 1 ? `-${count}` : ''}" role="doc-noteref">${idx + 1}</a></sup>`;
    }
    case 'math':
      return `<span class="math math-inline" data-math>${mdEscape(n.v)}</span>`;
    case 'abbr':
      return `<abbr title="${mdEscape(n.title)}">${mdEscape(n.v)}</abbr>`;
    case 'emoji':
      return `<span class="emoji" title=":${mdEscape(n.name)}:">${n.v}</span>`;
  }
}

export function mdRenderWith(
  source: string,
  preset: MdPreset | undefined,
  overrides: Partial<MdDialect> | undefined,
  opts: MdRenderOptions,
): MdRendered {
  return mdRender(source, mdResolveDialect(preset, overrides), opts);
}
