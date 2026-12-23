import { tableToText, type Block } from './markdown-core.js';
import { type TemplateResult, html, nothing } from 'lit';
import { runRenderer } from './chat-renderers.js';
import type { WarChatMarkdownHost } from './war-chat-markdown-internals.js';
import { getMarkdownStrings } from './markdown-strings.js';
import { renderInline } from './markdown-inline-render.js';

/** Copies a table as csv, tsv or markdown. */
export function copyTable(
  element: WarChatMarkdownHost,
  table: Parameters<typeof tableToText>[0],
  format: 'csv' | 'tsv' | 'markdown',
): void {
  const text = tableToText(table, format);
  void navigator.clipboard?.writeText(text);
  element.emit('chat-table-copy', { format, text });
}

/** Renders one block node. */
export function renderBlock(
  element: WarChatMarkdownHost,
  b: Block,
): TemplateResult {
  switch (b.t) {
    case 'heading':
      return renderHeading(element, b);
    case 'paragraph':
      return html`<p>${renderInline(element, b.children)}</p>`;
    case 'hr':
      return html`<hr />`;
    case 'quote':
      return html`<blockquote>
        ${b.children.map((c) => renderBlock(element, c))}
      </blockquote>`;
    case 'list':
      return renderList(element, b);
    case 'table':
      return renderTable(element, b);
    case 'code':
      return renderCodeBlock(element, b);
  }
}

/** Renders a heading with the host heading offset. */
function renderHeading(
  element: WarChatMarkdownHost,
  b: Extract<Block, { t: 'heading' }>,
): TemplateResult {
  const level = Math.min(6, b.level + (element.headingOffset || 0));
  const inner = renderInline(element, b.children);
  const tags = [
    html`<h1>${inner}</h1>`,
    html`<h2>${inner}</h2>`,
    html`<h3>${inner}</h3>`,
    html`<h4>${inner}</h4>`,
    html`<h5>${inner}</h5>`,
    html`<h6>${inner}</h6>`,
  ];
  return tags[level - 1] ?? tags[5]!;
}

/** Renders an ordered, unordered or task list. */
function renderList(
  element: WarChatMarkdownHost,
  b: Extract<Block, { t: 'list' }>,
): TemplateResult {
  const items = b.items.map(
    (item) =>
      html`<li>
        ${
          item.task === null
            ? nothing
            : html`<input
                type="checkbox"
                disabled
                ?checked=${item.task}
                aria-label=${item.task ? getMarkdownStrings(element).taskDone : getMarkdownStrings(element).taskOpen}
              />`
        }
        ${item.children.map((c) => renderBlock(element, c))}
      </li>`,
  );
  return b.ordered
    ? html`<ol start=${b.start}>
        ${items}
      </ol>`
    : html`<ul>
        ${items}
      </ul>`;
}

/** Renders a table with its copy tools. */
function renderTable(
  element: WarChatMarkdownHost,
  b: Extract<Block, { t: 'table' }>,
): TemplateResult {
  return html`${
      element.tableTools
        ? html`<div part="table-tools">
            ${(['csv', 'tsv', 'markdown'] as const).map(
              (f) =>
                html`<button
                  type="button"
                  part="table-copy"
                  @click=${() => copyTable(element, b, f)}
                >
                  ${f === 'csv' ? getMarkdownStrings(element).copyCsv : f === 'tsv' ? getMarkdownStrings(element).copyTsv : getMarkdownStrings(element).copyMarkdown}
                </button>`,
            )}
          </div>`
        : nothing
    }
    <div part="table-wrap">
      <table>
        <thead>
          <tr>
            ${b.head.map((h, i) => html`<th scope="col" align=${b.align[i] ?? nothing}>${renderInline(element, h)}</th>`)}
          </tr>
        </thead>
        <tbody>
          ${b.rows.map(
            (row) =>
              html`<tr>
                ${row.map((c, i) => html`<td align=${b.align[i] ?? nothing}>${renderInline(element, c)}</td>`)}
              </tr>`,
          )}
        </tbody>
      </table>
    </div>`;
}

/** Renders a code block, or a custom block renderer result. */
function renderCodeBlock(
  element: WarChatMarkdownHost,
  b: Extract<Block, { t: 'code' }>,
): TemplateResult {
  const custom = b.lang
    ? runRenderer(element.blockRenderers, b.lang, {
        lang: b.lang,
        code: b.text,
        streaming: element.streaming,
      })
    : null;
  if (custom)
    return html`<div part="block" data-lang=${b.lang}>${custom}</div>`;
  return html`<div part="code-block">
    <div part="code-header">
      <span>${b.lang || getMarkdownStrings(element).codeLabel}</span>
      <war-copy-button
        .value=${b.text}
        .language=${b.lang}
        @war-copy-success=${() => element.emit('chat-code-copy', { text: b.text, language: b.lang })}
        >${getMarkdownStrings(element).copy}</war-copy-button
      >
    </div>
    <pre><code>${b.text}</code></pre>
  </div>`;
}
