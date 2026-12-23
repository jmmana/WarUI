import {
  type MdBlock,
  type MdInline,
  parseInline,
  plainOf,
} from './md-parse.js';
import { renderInlines } from './md-render-inline.js';
import { type Ctx } from './md-render-types.js';
import { mdEscape } from './md-sanitize.js';
import { renderBlocks } from './md-render-block.js';

/** Renders a heading and registers it in the outline. */
export function renderHeadingHtml(
  b: Extract<MdBlock, { t: 'heading' }>,
  ctx: Ctx,
  at: string,
): string {
  const text = plainOf(b.c);
  const id = ctx.headingIds.enabled ? ctx.headingIds.next(text, b) : '';
  ctx.headings.push({ level: b.level, text, id, line: b.line, node: b });
  return `<h${b.level}${id ? ` id="${mdEscape(id)}"` : ''}${at}>${renderInlines(b.c, ctx)}</h${b.level}>`;
}

/** Renders a fenced or indented code block. */
export function renderCodeHtml(
  b: Extract<MdBlock, { t: 'code' }>,
  ctx: Ctx,
  at: string,
): string {
  const custom = ctx.opts.codeRenderer?.(b.text, b.lang, b.info);
  const cls = b.lang ? ` class="language-${mdEscape(b.lang)}"` : '';
  return `<pre${at}><code${cls}>${custom ?? mdEscape(b.text)}</code></pre>`;
}

/** Renders an ordered, bullet or task list. */
export function renderListHtml(
  b: Extract<MdBlock, { t: 'list' }>,
  ctx: Ctx,
  at: string,
): string {
  const tag = b.ordered ? 'ol' : 'ul';
  const start = b.ordered && b.start !== 1 ? ` start="${b.start}"` : '';
  const tasks = b.items.some((i) => i.task !== null)
    ? ' class="task-list"'
    : '';
  const items = b.items
    .map((item) => {
      let box = '';
      let body = renderBlocks(item.children, ctx, b.tight);
      if (item.task !== null) {
        const id = `${ctx.opts.idPrefix ?? ''}task-${item.line + 1}`;
        const interactive = ctx.doc.dialect.options.taskLists.interactive;
        box = `<input type="checkbox" class="task-checkbox" data-task-line="${item.line + 1}" aria-labelledby="${mdEscape(id)}"${interactive ? '' : ' disabled'}${item.task ? ' checked' : ''}> `;
        const first = item.children[0];
        if (first?.t === 'paragraph') {
          const rest = renderBlocks(item.children.slice(1), ctx, b.tight);
          const text = `<span class="task-text" id="${mdEscape(id)}">${renderInlines(first.c, ctx)}</span>`;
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

/** Renders a table with its alignment mode. */
export function renderTableHtml(
  b: Extract<MdBlock, { t: 'table' }>,
  ctx: Ctx,
  at: string,
): string {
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
    return `<${tag}${attrs}${mark}>${renderInlines(c, ctx)}</${tag}>`;
  };
  const head = `<thead><tr>${b.head.map((c, i) => cell('th', c, i)).join('')}</tr></thead>`;
  const body = b.rows.length
    ? `<tbody>${b.rows.map((r) => `<tr>${r.map((c, i) => cell('td', c, i)).join('')}</tr>`).join('')}</tbody>`
    : '';
  return tbl.scrollable && !ctx.opts.keepAll
    ? `<div class="table-scroll" tabindex="0" role="region" aria-label="${mdEscape(tbl.label)}"${at}><table>${head}${body}</table></div>`
    : `<table${at}>${head}${body}</table>`;
}

/** Renders a definition list. */
export function renderDefinitionListHtml(
  b: Extract<MdBlock, { t: 'deflist' }>,
  ctx: Ctx,
  at: string,
): string {
  const tightDefs = ctx.doc.dialect.options.definitionLists.tight;
  return `<dl${at}>${b.items
    .map(
      (i) =>
        `<dt>${renderInlines(i.term, ctx)}</dt>${i.defs
          .map(
            (d) =>
              `<dd>${renderBlocks(d, ctx, tightDefs && d.length === 1 && d[0]!.t === 'paragraph')}</dd>`,
          )
          .join('')}`,
    )
    .join('')}</dl>`;
}

/** Renders a custom container through its renderer or the unknown-container mode. */
export function renderContainerHtml(
  b: Extract<MdBlock, { t: 'container' }>,
  ctx: Ctx,
  at: string,
): string {
  const children = renderBlocks(b.children, ctx, false);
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

/** Renders an admonition as a note or a collapsible details block. */
export function renderAdmonitionHtml(
  b: Extract<MdBlock, { t: 'admonition' }>,
  ctx: Ctx,
  at: string,
): string {
  const types = ctx.doc.dialect.options.admonitions.types;
  const def = types[b.kind] ?? { label: b.kind, icon: '' };
  const title = b.title || def.label;
  const kind = mdEscape(b.kind.replace(/[^a-z0-9_-]/g, ''));
  const icon = `<span class="war-admonition-icon" data-icon="${mdEscape(def.icon)}" aria-hidden="true"></span>`;
  const body = renderBlocks(b.children, ctx, false);
  const cls = `war-admonition war-admonition--${kind}`;
  if (b.collapsible)
    return `<details class="${cls}" data-kind="${kind}"${b.collapsible === 'open' ? ' open' : ''}${at}><summary class="war-admonition-title">${icon}${renderInlines(parseInline(title, ctx.doc), ctx)}</summary>${body}</details>`;
  return `<div class="${cls}" role="note" data-kind="${kind}"${at}><p class="war-admonition-title">${icon}${renderInlines(parseInline(title, ctx.doc), ctx)}</p>${body}</div>`;
}
