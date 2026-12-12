import {
  mdParse,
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

export type MdHtmlPolicy = 'escape' | 'allowlist' | 'allow' | 'strip';

export interface MdRenderOptions {
  html?: MdHtmlPolicy;
  protocols?: readonly string[];
  linkRel?: string;
  linkTarget?: string;
  /** Adds data-line attributes to blocks so the preview can map back to the source. */
  lines?: boolean;
  baseUrl?: string;
  resolveUrl?: (url: string, kind: 'link' | 'image') => string;
  headingIdPrefix?: string;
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
  /** Render frontmatter and footnote definitions too (rich editing keeps every line). */
  keepAll?: boolean;
}

export interface MdRendered {
  html: string;
  doc: MdDocument;
  headings: { level: number; text: string; id: string; line: number }[];
}

interface Ctx {
  doc: MdDocument;
  opts: MdRenderOptions;
  ids: Map<string, number>;
  headings: MdRendered['headings'];
  footOrder: string[];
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
      'data-math',
      'data-container',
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
    ids: new Map(),
    headings: [],
    footOrder: [],
    report: opts.report ?? {
      removedTags: [],
      removedAttributes: [],
      blockedUrls: [],
    },
  };
  let html = blocks(
    opts.keepAll
      ? doc.blocks
      : doc.blocks.filter((b) => b.t !== 'footdef' && b.t !== 'frontmatter'),
    ctx,
    false,
  );
  const defs = opts.keepAll
    ? []
    : doc.blocks.filter(
        (b): b is Extract<MdBlock, { t: 'footdef' }> => b.t === 'footdef',
      );
  if (ctx.footOrder.length) {
    const items = ctx.footOrder
      .map((id, i) => {
        const def = defs.find((d) => d.id === id);
        const body = def ? blocks(def.children, ctx, true) : '';
        return `<li id="fn-${mdEscape(id)}" data-footnote="${i + 1}">${body} <a href="#fnref-${mdEscape(id)}" class="footnote-back" aria-label="Back to reference ${i + 1}">↩</a></li>`;
      })
      .join('');
    html += `<section class="footnotes" role="doc-endnotes"><hr><ol>${items}</ol></section>`;
  }
  if (opts.html === 'allowlist')
    html = mdSanitizeHtml(html, RENDERED, ctx.report);
  return { html, doc, headings: ctx.headings };
}

function attrLine(b: MdBlock, ctx: Ctx): string {
  return ctx.opts.lines ? ` data-line="${b.line}" data-end="${b.end}"` : '';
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
  switch (b.t) {
    case 'heading': {
      const text = plainOf(b.c);
      let id = '';
      if (ctx.doc.dialect.headingIds) {
        const slug = mdSlug(text);
        const seen = ctx.ids.get(slug) ?? 0;
        ctx.ids.set(slug, seen + 1);
        id = `${ctx.opts.headingIdPrefix ?? ''}${seen ? `${slug}-${seen}` : slug}`;
      }
      ctx.headings.push({ level: b.level, text, id, line: b.line });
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
      return htmlBlock(b.v, ctx);
    case 'math':
      return `<div class="math math-display"${at} data-math>${mdEscape(b.v)}</div>`;
    case 'deflist':
      return `<dl${at}>${b.items
        .map(
          (i) =>
            `<dt>${inlines(i.term, ctx)}</dt>${i.defs.map((d) => `<dd>${inlines(d, ctx)}</dd>`).join('')}`,
        )
        .join('')}</dl>`;
    case 'container':
      return `<div class="container container-${mdEscape(b.name)}" data-container="${mdEscape(b.name)}"${at}>${b.title ? `<p class="container-title">${mdEscape(b.title)}</p>` : ''}${blocks(b.children, ctx, false)}</div>`;
    case 'footdef':
    case 'frontmatter':
      return '';
  }
}

function htmlBlock(raw: string, ctx: Ctx): string {
  switch (ctx.opts.html ?? 'escape') {
    case 'allow':
      return raw;
    case 'allowlist':
      return mdSanitizeHtml(raw, {}, ctx.report);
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
        case 'allowlist':
          return mdSanitizeTag(n.v, {}, ctx.report);
        case 'strip':
          return '';
        default:
          return mdEscape(n.v);
      }
    case 'footref': {
      let idx = ctx.footOrder.indexOf(n.id);
      if (idx < 0) {
        ctx.footOrder.push(n.id);
        idx = ctx.footOrder.length - 1;
      }
      return `<sup class="footnote-ref"><a href="#fn-${mdEscape(n.id)}" id="fnref-${mdEscape(n.id)}" role="doc-noteref">${idx + 1}</a></sup>`;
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
