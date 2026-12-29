import { type MdInline } from './md-parse.js';
import { type Ctx } from './md-render-types.js';
import { mdUrl } from './md-render-url.js';
import { resolveLocation, getUserList } from './md-render-block.js';
import { mdEscape, getMdSanitizedTag } from './md-sanitize.js';

/** Renders a list of inline nodes to HTML. */
export function renderInlines(list: MdInline[], ctx: Ctx): string {
  return list.map((n) => renderInline(n, ctx)).join('');
}

/** Renders one inline node to HTML by its kind. */
export function renderInline(n: MdInline, ctx: Ctx): string {
  switch (n.t) {
    case 'text':
      return mdEscape(n.v);
    case 'code':
      return `<code>${mdEscape(n.v)}</code>`;
    case 'em':
    case 'strong':
      return `<${n.t}>${renderInlines(n.c, ctx)}</${n.t}>`;
    case 'del':
      return `<del>${renderInlines(n.c, ctx)}</del>`;
    case 'br':
      return '<br>';
    case 'link':
      return renderLinkHtml(n, ctx);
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
          resolveLocation(ctx, n.v);
          return getMdSanitizedTag(n.v, getUserList(ctx.opts), ctx.report);
        case 'strip':
          return '';
        default:
          return mdEscape(n.v);
      }
    case 'footref':
      return renderFootnoteRefHtml(n, ctx);
    case 'math':
      return `<span class="math math-inline" data-math>${mdEscape(n.v)}</span>`;
    case 'abbr':
      return `<abbr title="${mdEscape(n.title)}">${mdEscape(n.v)}</abbr>`;
    case 'emoji':
      return `<span class="emoji" title=":${mdEscape(n.name)}:">${n.v}</span>`;
  }
}

/** Renders a link, or a blocked span when its address is not allowed. */
export function renderLinkHtml(
  n: Extract<MdInline, { t: 'link' }>,
  ctx: Ctx,
): string {
  const href = mdUrl(ctx, n.href, 'link');
  const inner = renderInlines(n.c, ctx);
  if (href === null) return `<span class="blocked-link">${inner}</span>`;
  const title = n.title ? ` title="${mdEscape(n.title)}"` : '';
  const external = /^https?:/i.test(href);
  const target =
    ctx.opts.linkTarget && external
      ? ` target="${mdEscape(ctx.opts.linkTarget)}"`
      : '';
  const rel =
    ctx.opts.linkRel ?? (ctx.opts.linkTarget ? 'noopener noreferrer' : '');
  const html = `<a href="${mdEscape(href)}"${title}${target}${rel ? ` rel="${mdEscape(rel)}"` : ''}>${inner}</a>`;
  return (
    ctx.opts.linkRenderer?.({ href, ...(n.title && { title: n.title }) }, html) ??
    html
  );
}

/** Renders a footnote reference and records its order and count. */
export function renderFootnoteRefHtml(
  n: Extract<MdInline, { t: 'footref' }>,
  ctx: Ctx,
): string {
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
