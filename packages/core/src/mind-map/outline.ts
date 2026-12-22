/** A mind map as an indented text or Markdown outline, and back. */
import { getSafeLink, readMindMap } from './tree.js';
import type { WarMindMapOutlineFormat, WarMindMapTopic } from './types.js';

const oneLine = (text: string): string => text.replace(/\s*\n\s*/g, ' ').trim();

/** The text of one topic as one line of an outline. */
function formatTopic(
  topic: WarMindMapTopic,
  format: WarMindMapOutlineFormat,
): string {
  const text = oneLine(topic.text);
  const link = getSafeLink(topic.link);
  if (format === 'text' || !link) return text;
  return `[${text.replace(/[[\]]/g, '\\$&')}](${link.replace(/\)/g, '%29')})`;
}

/** Writes a map as an outline. Icons, colours and collapsed state are left out. */
export function writeOutline(
  root: WarMindMapTopic,
  format: WarMindMapOutlineFormat = 'markdown',
): string {
  const markdown = format === 'markdown';
  const lines: string[] = [];
  const write = (topic: WarMindMapTopic, depth: number): void => {
    const indent = '  '.repeat(Math.max(0, markdown ? depth - 1 : depth));
    const mark = !markdown ? '' : depth ? '- ' : '# ';
    lines.push(`${indent}${mark}${formatTopic(topic, format)}`);
    if (markdown && topic.note)
      for (const line of topic.note.split('\n'))
        lines.push(`${depth ? `${indent}  ` : ''}> ${line}`);
    for (const child of topic.children ?? []) write(child, depth + 1);
  };
  write(root, 0);
  return `${lines.join('\n')}\n`;
}

/** A topic from the text of one outline line, reading a Markdown link. */
function parseTopic(text: string): WarMindMapTopic {
  const linked = /^\[((?:\\.|[^\]\\])*)\]\(([^)\s]+)\)$/.exec(text);
  if (!linked || !getSafeLink(linked[2])) return { id: '', text };
  return { id: '', text: linked[1]!.replace(/\\(.)/g, '$1'), link: linked[2]! };
}

/** The level of one line: headings first, then indentation under them. */
function createLevelReader(): (line: string) => [number, string] | undefined {
  let heading = -1;
  const indents: number[] = [];
  return (line) => {
    const title = /^\s*(#{1,6})\s+(.*)$/.exec(line);
    if (title) {
      heading = title[1]!.length - 1;
      indents.length = 0;
      return [heading, title[2]!.trim()];
    }
    const [, space, text] = /^(\s*)(?:(?:[-*+]|\d+[.)])\s+)?(.*)$/.exec(line)!;
    if (!text!.trim()) return undefined;
    const width = space!.replace(/\t/g, '    ').length;
    while (indents.length && indents.at(-1)! >= width) indents.pop();
    indents.push(width);
    return [heading + indents.length, text!.trim()];
  };
}

/**
 * Reads an outline: Markdown headings and lists, or plain indented lines.
 * Several top-level lines become the branches of a new central topic.
 */
export function readOutline(source: string): WarMindMapTopic {
  const top: WarMindMapTopic = { id: '', text: '', children: [] };
  const open: [number, WarMindMapTopic][] = [[-1, top]];
  const readLevel = createLevelReader();
  let last: WarMindMapTopic | undefined;
  for (const line of source.split(/\r?\n/)) {
    const note = /^\s*>\s?(.*)$/.exec(line);
    if (note && last) {
      last.note = last.note ? `${last.note}\n${note[1]}` : note[1]!;
      continue;
    }
    const read = readLevel(line);
    if (!read) continue;
    while (open.at(-1)![0] >= read[0]) open.pop();
    last = parseTopic(read[1]);
    (open.at(-1)![1].children ??= []).push(last);
    open.push([read[0], last]);
  }
  return readMindMap(top.children!.length === 1 ? top.children![0] : top);
}
