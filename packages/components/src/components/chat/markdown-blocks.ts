import type { MarkdownParseOptions, Block, Inline } from './markdown-types.js';
import {
  LONG_LINE,
  FENCE,
  HEADING,
  HR,
  ITEM,
  DELIM,
  isBlockStart,
} from './markdown-patterns.js';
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

/** Scanner state of one block parse: the lines, the output and the cursor. */
interface BlockScan {
  lines: string[];
  options: MarkdownParseOptions;
  depth: number;
  blocks: Block[];
  i: number;
}

/** Reads a fenced code block; returns whether it consumed input. */
function scanFence(scan: BlockScan, line: string): boolean {
  const fence = FENCE.exec(line);
  if (!fence) return false;
  const { lines } = scan;
  const marker = fence[1]!;
  const body: string[] = [];
  scan.i++;
  let closed = false;
  while (scan.i < lines.length) {
    const l = lines[scan.i]!;
    if (
      new RegExp(
        `^ {0,3}${marker[0] === '`' ? '`' : '~'}{${marker.length},}\\s*$`,
      ).test(l)
    ) {
      closed = true;
      scan.i++;
      break;
    }
    body.push(l);
    scan.i++;
  }
  scan.blocks.push({
    t: 'code',
    lang: fence[2] ?? '',
    text: body.join('\n'),
    closed,
  });
  return true;
}

/** Reads an over-long line as one paragraph; returns whether it consumed input. */
function scanLongLine(scan: BlockScan, line: string): boolean {
  if (line.length <= LONG_LINE) return false;
  scan.blocks.push({
    t: 'paragraph',
    children: parseInline(line.trim(), scan.options),
  });
  scan.i++;
  return true;
}

/** Reads a heading or a rule; returns whether it consumed input. */
function scanHeading(scan: BlockScan, line: string): boolean {
  const heading = HEADING.exec(line);
  if (heading) {
    scan.blocks.push({
      t: 'heading',
      level: heading[1]!.length,
      children: parseInline(heading[2] ?? '', scan.options),
    });
  } else if (HR.test(line)) {
    scan.blocks.push({ t: 'hr' });
  } else return false;
  scan.i++;
  return true;
}

/** Reads a block quote; returns whether it consumed input. */
function scanQuote(scan: BlockScan, line: string): boolean {
  if (!/^ {0,3}>/.test(line)) return false;
  const { lines } = scan;
  const body: string[] = [];
  while (scan.i < lines.length && /^ {0,3}>/.test(lines[scan.i]!)) {
    body.push(lines[scan.i]!.replace(/^ {0,3}> ?/, ''));
    scan.i++;
  }
  scan.blocks.push({
    t: 'quote',
    children: parseMarkdown(body.join('\n'), scan.options, scan.depth + 1),
  });
  return true;
}

/** Collects the continuation lines of one list item. */
function readItemContent(
  scan: BlockScan,
  first: string,
  baseIndent: number,
  inner: number,
) {
  const { lines } = scan;
  const content = [first];
  while (scan.i < lines.length) {
    const l = lines[scan.i]!;
    if (!l.trim()) {
      const next = lines.slice(scan.i + 1).find((x) => x.trim());
      if (
        next !== undefined &&
        /^\s+\S/.test(next) &&
        next.search(/\S/) > baseIndent
      ) {
        content.push('');
        scan.i++;
        continue;
      }
      break;
    }
    const indent = l.search(/\S/);
    if (indent > baseIndent) {
      content.push(l.slice(Math.min(inner, indent)));
      scan.i++;
    } else break;
  }
  return content;
}

/** Reads a bulleted, numbered or task list; returns whether it consumed input. */
function scanList(scan: BlockScan, line: string): boolean {
  const item = ITEM.exec(line);
  if (!item) return false;
  const { lines, options, depth } = scan;
  const baseIndent = item[1]!.length;
  const ordered = /\d/.test(item[2]!);
  const items: { task: boolean | null; children: Block[] }[] = [];
  const start = ordered ? parseInt(item[2]!, 10) : 1;
  while (scan.i < lines.length) {
    const m = ITEM.exec(lines[scan.i]!);
    if (!m || m[1]!.length !== baseIndent || /\d/.test(m[2]!) !== ordered)
      break;
    const inner = baseIndent + m[2]!.length + 1;
    scan.i++;
    const content = readItemContent(scan, m[3]!, baseIndent, inner);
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
  scan.blocks.push({ t: 'list', ordered, start, items });
  return true;
}

/** Reads a pipe table; returns whether it consumed input. */
function scanTable(scan: BlockScan, line: string): boolean {
  const { lines, options } = scan;
  const i = scan.i;
  if (
    !line.includes('|') ||
    i + 1 >= lines.length ||
    !DELIM.test(lines[i + 1]!) ||
    !lines[i + 1]!.includes('-')
  )
    return false;
  const head = splitRow(line);
  const delim = splitRow(lines[i + 1]!);
  if (head.length !== delim.length) return false;
  const align = delim.map((d) =>
    d.startsWith(':') && d.endsWith(':')
      ? 'center'
      : d.endsWith(':')
        ? 'right'
        : d.startsWith(':')
          ? 'left'
          : null,
  );
  scan.i += 2;
  const rows: Inline[][][] = [];
  while (
    scan.i < lines.length &&
    lines[scan.i]!.trim() &&
    lines[scan.i]!.includes('|')
  ) {
    const cells = splitRow(lines[scan.i]!);
    rows.push(head.map((_, c) => parseInline(cells[c] ?? '', options)));
    scan.i++;
  }
  scan.blocks.push({
    t: 'table',
    align,
    head: head.map((h) => parseInline(h, options)),
    rows,
  });
  return true;
}

/** Reads a paragraph of consecutive plain lines. */
function scanParagraph(scan: BlockScan, line: string): void {
  const { lines } = scan;
  const text: string[] = [line.trim()];
  scan.i++;
  while (
    scan.i < lines.length &&
    lines[scan.i]!.trim() &&
    !isBlockStart(lines[scan.i]!)
  ) {
    if (
      lines[scan.i]!.includes('|') &&
      scan.i + 1 < lines.length &&
      DELIM.test(lines[scan.i + 1]!)
    )
      break;
    text.push(lines[scan.i]!.trim());
    scan.i++;
  }
  scan.blocks.push({
    t: 'paragraph',
    children: parseInline(text.join('\n'), scan.options),
  });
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
  const scan: BlockScan = { lines, options, depth, blocks: [], i: 0 };
  while (scan.i < lines.length) {
    const line = lines[scan.i]!;
    if (!line.trim()) {
      scan.i++;
      continue;
    }
    if (
      scanLongLine(scan, line) ||
      scanFence(scan, line) ||
      scanHeading(scan, line) ||
      scanQuote(scan, line) ||
      scanList(scan, line) ||
      scanTable(scan, line)
    )
      continue;
    scanParagraph(scan, line);
  }
  return scan.blocks;
}
