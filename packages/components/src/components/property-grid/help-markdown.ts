/**
 * Markdown to templates. Every piece of the source ends up as text or as an
 * element made here: no HTML of the source is ever read.
 */
import { html, type TemplateResult } from 'lit';
import { HELP_LENGTH } from './help-sanitize.js';
import type { WarPropertyMarkdownFeature } from './help-types.js';

export interface MarkdownOptions {
  readonly features: ReadonlySet<WarPropertyMarkdownFeature>;
  /** The level of the heading above the text. */
  readonly level: number;
  readonly renderLink: (address: string, content: unknown) => unknown;
}

// No expression here or below may read one character more than a few times:
// a label stops at the next `[`, and so does an address.
const INLINE =
  /(`[^`\n]+`|\*\*[^*\n]+\*\*|\*[^*\n]+\*|\[[^[\]\n]+\]\([^\s)[]+\))/g;

function formatPiece(piece: string, options: MarkdownOptions): unknown {
  const { features } = options;
  if (piece.startsWith('`'))
    return features.has('code')
      ? html`<code>${piece.slice(1, -1)}</code>`
      : piece;
  if (piece.startsWith('*')) {
    if (!features.has('emphasis')) return piece;
    return piece.startsWith('**')
      ? html`<strong>${formatInline(piece.slice(2, -2), options)}</strong>`
      : html`<em>${formatInline(piece.slice(1, -1), options)}</em>`;
  }
  const [, label, address] = /^\[([^\]]+)\]\((.+)\)$/.exec(piece)!;
  return features.has('links') ? options.renderLink(address!, label) : piece;
}

/** Bold, italic, code and links of one run of text. */
export function formatInline(
  text: string,
  options: MarkdownOptions,
): unknown[] {
  return text
    .slice(0, HELP_LENGTH)
    .split(INLINE)
    .map((piece, i) => (i % 2 ? formatPiece(piece, options) : piece));
}

const getCells = (line: string): string[] =>
  line
    .trim()
    .replace(/^\||\|$/g, '')
    .split('|')
    .map((cell) => cell.trim());

/** A table: a head line, a line of dashes and the rows. */
function renderTable(
  lines: readonly string[],
  options: MarkdownOptions,
): TemplateResult {
  const [head, , ...rows] = lines;
  return html`<table>
    <thead>
      <tr>
        ${getCells(head!).map(
          (cell) => html`<th>${formatInline(cell, options)}</th>`,
        )}
      </tr>
    </thead>
    <tbody>
      ${rows.map(
        (row) =>
          html`<tr>
            ${getCells(row).map(
              (cell) => html`<td>${formatInline(cell, options)}</td>`,
            )}
          </tr>`,
      )}
    </tbody>
  </table>`;
}

/** A heading under the one of the panel, at most of level 6. */
function createHeading(
  marks: number,
  content: unknown,
  level: number,
): unknown {
  const at = Math.min(6, level + marks);
  return html`<div part="help-heading" role="heading" aria-level=${at}>
    ${content}
  </div>`;
}

interface Block {
  readonly view: unknown;
  /** The lines it took. */
  readonly size: number;
}

/** The lines from `at` on that pass the test. */
function getRun(
  lines: readonly string[],
  at: number,
  test: (line: string) => boolean,
): string[] {
  let end = at;
  while (end < lines.length && test(lines[end]!)) end++;
  return lines.slice(at, end);
}

/** A fenced code block, which keeps its lines as written. */
function parseCode(lines: readonly string[], at: number): Block {
  const inside = getRun(lines, at + 1, (line) => !line.startsWith('```'));
  const view = html`<pre><code>${inside.join('\n')}</code></pre>`;
  return { view, size: inside.length + 2 };
}

const ITEM = /^(\s*)(?:[-*]|\d+[.)]) +/;
const NUMBER = /^\s*\d/;
/** Lists deeper than this stay at this level. */
const DEPTH = 3;

/** A list and, inside its items, those indented further. */
function createList(
  items: readonly string[],
  options: MarkdownOptions,
  depth: number,
): TemplateResult {
  const getIndent = (line: string) => ITEM.exec(line)![1]!.length;
  const content: TemplateResult[] = [];
  for (let at = 0; at < items.length;) {
    const indent = getIndent(items[at]!);
    let end = at + 1;
    if (depth < DEPTH)
      while (end < items.length && getIndent(items[end]!) > indent) end++;
    const inside = items.slice(at + 1, end);
    content.push(
      html`<li>
        ${formatInline(items[at]!.replace(ITEM, ''), options)}${
          inside.length ? createList(inside, options, depth + 1) : ''
        }
      </li>`,
    );
    at = end;
  }
  return NUMBER.test(items[0]!)
    ? html`<ol>
        ${content}
      </ol>`
    : html`<ul>
        ${content}
      </ul>`;
}

function parseList(
  lines: readonly string[],
  at: number,
  options: MarkdownOptions,
): Block {
  const items = getRun(lines, at, (line) => ITEM.test(line));
  return { view: createList(items, options, 1), size: items.length };
}

/** The block that starts at a line; undefined for a line of a paragraph. */
function parseBlock(
  lines: readonly string[],
  at: number,
  options: MarkdownOptions,
): Block | undefined {
  const line = lines[at]!;
  const { features } = options;
  if (features.has('codeBlocks') && line.startsWith('```'))
    return parseCode(lines, at);
  const heading = /^(#{1,6}) +(.*)$/.exec(line);
  if (features.has('headings') && heading) {
    const content = formatInline(heading[2]!, options);
    const view = createHeading(heading[1]!.length, content, options.level);
    return { view, size: 1 };
  }
  if (features.has('lists') && ITEM.test(line))
    return parseList(lines, at, options);
  const rule = lines[at + 1] ?? '';
  if (
    features.has('tables') &&
    line.includes('|') &&
    rule.includes('-') &&
    /^[\s:|-]*$/.test(rule)
  ) {
    const table = getRun(lines, at, (one) => one.includes('|'));
    return { view: renderTable(table, options), size: table.length };
  }
  return undefined;
}

/** The blocks of a Markdown text. */
export function formatBlocks(
  source: string,
  options: MarkdownOptions,
): unknown[] {
  const lines = source.slice(0, HELP_LENGTH).split(/\r?\n/);
  const out: unknown[] = [];
  let text: string[] = [];
  const close = (): void => {
    if (text.length)
      out.push(html`<p>${formatInline(text.join('\n'), options)}</p>`);
    text = [];
  };
  for (let at = 0; at < lines.length;) {
    const block = parseBlock(lines, at, options);
    if (block) {
      close();
      out.push(block.view);
      at += block.size;
      continue;
    }
    if (lines[at]!.trim()) text.push(lines[at]!);
    else close();
    at++;
  }
  close();
  return out;
}
