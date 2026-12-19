import type { Inline, Block } from './markdown-types.js';

export const esc = (s: string) =>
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
