import {
  mdParse,
  mdResolveDialect,
  type MdBlock,
  type MdDialect,
  type MdDocument,
  type MdPreset,
} from './md-parse.js';
import { mdEscape, mdSanitizeHtml } from './md-sanitize.js';
import {
  type MdHtmlPolicy,
  type MdHeading,
  type MdOutlineEntry,
  type MdRenderOptions,
  type MdRendered,
  type Ctx,
} from './md-render-types.js';
import { MdHeadingIds } from './md-render-headings.js';
import { mdUrl } from './md-render-url.js';
import {
  renderBlocks,
  isSanitizing,
  getRenderedList,
} from './md-render-block.js';
export { mdUrl } from './md-render-url.js';
export { MdHeadingIds, mdOutline } from './md-render-headings.js';
export type {
  MdHtmlPolicy,
  MdHeading,
  MdOutlineEntry,
  MdContainerPosition,
  MdContainerContext,
  MdContainerRenderer,
  MdRenderOptions,
  MdRendered,
} from './md-render-types.js';

/** Parses markdown source with a dialect and renders it to HTML. */
export function renderMarkdown(
  source: string,
  dialect: MdDialect,
  opts: MdRenderOptions = {},
): MdRendered {
  const doc = mdParse(source, dialect);
  return renderMarkdownDoc(doc, opts);
}

/** Builds the render context: heading ids, outline, footnote bookkeeping and the sanitize report. */
function createRenderContext(doc: MdDocument, opts: MdRenderOptions): Ctx {
  return {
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
}

/** Renders the footnotes section and appends each used definition to `footnotes`. */
function renderFootnotesHtml(
  doc: MdDocument,
  ctx: Ctx,
  opts: MdRenderOptions,
  footnotes: MdRendered['footnotes'],
): string {
  const defs = opts.keepAll ? [] : ctx.defs;
  let html = '';
  if (ctx.footOrder.length) {
    const fn = doc.dialect.options.footnotes;
    const pre = mdEscape(fn.idPrefix);
    let items = '';
    // Definitions may reference further footnotes, so the order grows while rendering.
    for (let i = 0; i < ctx.footOrder.length; i++) {
      const key = ctx.footOrder[i]!;
      const def = defs.find((d) => d.id.toLowerCase() === key);
      const body = def ? renderBlocks(def.children, ctx, false) : '';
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
    html = `<section class="footnotes" role="doc-endnotes" aria-label="${mdEscape(fn.sectionLabel)}"><hr><ol>${items}</ol></section>`;
  }
  return html;
}

/** Renders a parsed document to HTML with its outline and footnotes. */
export function renderMarkdownDoc(
  doc: MdDocument,
  opts: MdRenderOptions = {},
): MdRendered {
  const ctx = createRenderContext(doc, opts);
  let html = renderBlocks(
    opts.keepAll
      ? doc.blocks
      : doc.blocks.filter((b) => b.t !== 'footdef' && b.t !== 'frontmatter'),
    ctx,
    false,
  );
  const footnotes: MdRendered['footnotes'] = [];
  html += renderFootnotesHtml(doc, ctx, opts, footnotes);
  if (isSanitizing(opts.html)) {
    ctx.report.at = undefined;
    html = mdSanitizeHtml(html, getRenderedList(opts), ctx.report);
  }
  return { html, doc, headings: ctx.headings, footnotes };
}

/** Renders markdown source with a preset name and dialect overrides. */
export function renderMarkdownWith(
  source: string,
  preset: MdPreset | undefined,
  overrides: Partial<MdDialect> | undefined,
  opts: MdRenderOptions,
): MdRendered {
  return renderMarkdown(source, mdResolveDialect(preset, overrides), opts);
}

export { renderMarkdown as mdRender };

export { renderMarkdownWith as mdRenderWith };

export { renderMarkdownDoc as mdRenderDoc };
