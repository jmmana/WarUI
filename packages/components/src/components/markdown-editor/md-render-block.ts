import { type MdBlock } from './md-parse.js';
import { renderInlines } from './md-render-inline.js';
import {
  type Ctx,
  type MdHtmlPolicy,
  type MdRenderOptions,
  RENDERED,
} from './md-render-types.js';
import {
  mdEscape,
  mdSafeAttributes,
  mdSafeTags,
  getMdSanitizedHtml,
} from './md-sanitize.js';

import {
  renderAdmonitionHtml,
  renderCodeHtml,
  renderContainerHtml,
  renderDefinitionListHtml,
  renderHeadingHtml,
  renderListHtml,
  renderTableHtml,
} from './md-render-kinds.js';

/** Builds the data-line, data-end and data-sourcepos attributes of a block. */
export function getLineAttributes(b: MdBlock, ctx: Ctx): string {
  const line = ctx.opts.lines
    ? ` data-line="${b.line}" data-end="${b.end}"`
    : '';
  const p = ctx.opts.positions?.get(b);
  return p
    ? `${line} data-sourcepos="${p.start.line}:${p.start.column}-${p.end.line}:${p.end.column}"`
    : line;
}

/** Renders a list of blocks joined by line breaks. */
export function renderBlocks(
  list: MdBlock[],
  ctx: Ctx,
  tight: boolean,
): string {
  return list.map((b) => renderBlock(b, ctx, tight)).join('\n');
}

/** Renders one block and lets the node renderer replace its HTML. */
export function renderBlock(b: MdBlock, ctx: Ctx, tight: boolean): string {
  const html = renderBlockHtml(b, ctx, tight);
  return ctx.opts.nodeRenderer?.(b, html) ?? html;
}

/** Renders one block to HTML by its kind. */
export function renderBlockHtml(b: MdBlock, ctx: Ctx, tight: boolean): string {
  const at = getLineAttributes(b, ctx);
  if (b.t === 'paragraph' || b.t === 'heading')
    ctx.cur = { line: b.line, raw: b.raw, cursor: 0 };
  else if (b.t !== 'html') ctx.cur = undefined;
  switch (b.t) {
    case 'heading':
      return renderHeadingHtml(b, ctx, at);
    case 'paragraph':
      return tight
        ? renderInlines(b.c, ctx)
        : `<p${at}>${renderInlines(b.c, ctx)}</p>`;
    case 'code':
      return renderCodeHtml(b, ctx, at);
    case 'quote':
      return `<blockquote${at}>\n${renderBlocks(b.children, ctx, false)}\n</blockquote>`;
    case 'list':
      return renderListHtml(b, ctx, at);
    case 'table':
      return renderTableHtml(b, ctx, at);
    case 'hr':
      return `<hr${at}>`;
    case 'html':
      ctx.report.at = { line: b.line + 1, column: 1 };
      return renderHtmlBlock(b.v, ctx);
    case 'math':
      return `<div class="math math-display"${at} data-math>${mdEscape(b.v)}</div>`;
    case 'deflist':
      return renderDefinitionListHtml(b, ctx, at);
    case 'container':
      return renderContainerHtml(b, ctx, at);
    case 'admonition':
      return renderAdmonitionHtml(b, ctx, at);
    case 'footdef':
    case 'frontmatter':
      return '';
  }
}

/** True when the html policy sanitizes or filters by allowlist. */
export const isSanitizing = (policy: MdHtmlPolicy | undefined): boolean =>
  policy === 'sanitize' || policy === 'allowlist';

/** The default allowlist extended with the host's tags and attributes. */
export function getUserList(opts: MdRenderOptions): {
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

/** Builds the sanitizer allowlist from the render options. */
export function getRenderedList(opts: MdRenderOptions): {
  tags: readonly string[];
  attributes: Record<string, readonly string[]>;
} {
  const user = getUserList(opts);
  const attributes: Record<string, readonly string[]> = {
    ...RENDERED.attributes,
  };
  for (const [k, v] of Object.entries(user.attributes))
    attributes[k] = [...new Set([...(attributes[k] ?? []), ...v])];
  return { tags: [...new Set([...RENDERED.tags, ...user.tags])], attributes };
}

/** Records where in the source the inline markup being sanitised starts. */
export function resolveLocation(ctx: Ctx, text: string): void {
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

/** Renders a raw HTML block according to the html policy. */
export function renderHtmlBlock(raw: string, ctx: Ctx): string {
  switch (ctx.opts.html ?? 'escape') {
    case 'allow':
      return raw;
    case 'sanitize':
    case 'allowlist':
      return getMdSanitizedHtml(raw, getUserList(ctx.opts), ctx.report);
    case 'strip':
      return '';
    default:
      return `<p>${mdEscape(raw)}</p>`;
  }
}
