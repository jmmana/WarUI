import type { MarkdownParseOptions, Block, Inline } from './markdown-types.js';
import { LONG_LINE, FENCE, HEADING, HR, ITEM, DELIM, isBlockStart } from './markdown-patterns.js';
import { parseInline } from './markdown-inline.js';

function splitRow(line: string): string[] {
  let s = line.trim();
  if (s.startsWith('|')) s = s.slice(1);
  if (s.endsWith('|') && !s.endsWith('\\|')) s = s.slice(0, -1);
  const cells: string[] = [];
  let cell = '';
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '\\' && s[i + 1] === '|') {
      cell += '|';
      i++;
    } else if (s[i] === '|') {
      cells.push(cell.trim());
      cell = '';
    } else cell += s[i];
  }
  cells.push(cell.trim());
  return cells;
}


/** Parses markdown into blocks. Never throws, for any input. */
export function parseMarkdown(
  source: string,
  options: MarkdownParseOptions = {},
  depth = 0,
): Block[] {
  if (depth > 40)
    return [{ t: 'paragraph', children: [{ t: 'text', text: source }] }];
  const lines = source.replace(/\r\n?/g, '\n').split('\n');
  const blocks: Block[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i]!;
    if (!line.trim()) {
      i++;
      continue;
    }
    if (line.length > LONG_LINE) {
      blocks.push({
        t: 'paragraph',
        children: parseInline(line.trim(), options),
      });
      i++;
      continue;
    }
    const fence = FENCE.exec(line);
    if (fence) {
      const marker = fence[1]!;
      const body: string[] = [];
      i++;
      let closed = false;
      while (i < lines.length) {
        const l = lines[i]!;
        if (
          new RegExp(
            `^ {0,3}${marker[0] === '`' ? '`' : '~'}{${marker.length},}\\s*$`,
          ).test(l)
        ) {
          closed = true;
          i++;
          break;
        }
        body.push(l);
        i++;
      }
      blocks.push({
        t: 'code',
        lang: fence[2] ?? '',
        text: body.join('\n'),
        closed,
      });
      continue;
    }
    const heading = HEADING.exec(line);
    if (heading) {
      blocks.push({
        t: 'heading',
        level: heading[1]!.length,
        children: parseInline(heading[2] ?? '', options),
      });
      i++;
      continue;
    }
    if (HR.test(line)) {
      blocks.push({ t: 'hr' });
      i++;
      continue;
    }
    if (/^ {0,3}>/.test(line)) {
      const body: string[] = [];
      while (i < lines.length && /^ {0,3}>/.test(lines[i]!)) {
        body.push(lines[i]!.replace(/^ {0,3}> ?/, ''));
        i++;
      }
      blocks.push({
        t: 'quote',
        children: parseMarkdown(body.join('\n'), options, depth + 1),
      });
      continue;
    }
    const item = ITEM.exec(line);
    if (item) {
      const baseIndent = item[1]!.length;
      const ordered = /\d/.test(item[2]!);
      const items: { task: boolean | null; children: Block[] }[] = [];
      const start = ordered ? parseInt(item[2]!, 10) : 1;
      while (i < lines.length) {
        const m = ITEM.exec(lines[i]!);
        if (!m || m[1]!.length !== baseIndent || /\d/.test(m[2]!) !== ordered)
          break;
        const content = [m[3]!];
        const inner = baseIndent + m[2]!.length + 1;
        i++;
        while (i < lines.length) {
          const l = lines[i]!;
          if (!l.trim()) {
            const next = lines.slice(i + 1).find((x) => x.trim());
            if (
              next !== undefined &&
              /^\s+\S/.test(next) &&
              next.search(/\S/) > baseIndent
            ) {
              content.push('');
              i++;
              continue;
            }
            break;
          }
          const indent = l.search(/\S/);
          if (indent > baseIndent) {
            content.push(l.slice(Math.min(inner, indent)));
            i++;
          } else break;
        }
        let task: boolean | null = null;
        const t = /^\[([ xX])\]\s+/.exec(content[0]!);
        if (t) {
          task = t[1] !== ' ';
          content[0] = content[0]!.slice(t[0].length);
        }
        items.push({
          task,
          children: parseMarkdown(content.join('\n'), options, depth + 1),
        });
      }
      blocks.push({ t: 'list', ordered, start, items });
      continue;
    }
    if (
      line.includes('|') &&
      i + 1 < lines.length &&
      DELIM.test(lines[i + 1]!) &&
      lines[i + 1]!.includes('-')
    ) {
      const head = splitRow(line);
      const delim = splitRow(lines[i + 1]!);
      if (head.length === delim.length) {
        const align = delim.map((d) =>
          d.startsWith(':') && d.endsWith(':')
            ? 'center'
            : d.endsWith(':')
              ? 'right'
              : d.startsWith(':')
                ? 'left'
                : null,
        );
        i += 2;
        const rows: Inline[][][] = [];
        while (
          i < lines.length &&
          lines[i]!.trim() &&
          lines[i]!.includes('|')
        ) {
          const cells = splitRow(lines[i]!);
          rows.push(head.map((_, c) => parseInline(cells[c] ?? '', options)));
          i++;
        }
        blocks.push({
          t: 'table',
          align,
          head: head.map((h) => parseInline(h, options)),
          rows,
        });
        continue;
      }
    }
    const text: string[] = [line.trim()];
    i++;
    while (i < lines.length && lines[i]!.trim() && !isBlockStart(lines[i]!)) {
      if (
        lines[i]!.includes('|') &&
        i + 1 < lines.length &&
        DELIM.test(lines[i + 1]!)
      )
        break;
      text.push(lines[i]!.trim());
      i++;
    }
    blocks.push({
      t: 'paragraph',
      children: parseInline(text.join('\n'), options),
    });
  }
  return blocks;
}
