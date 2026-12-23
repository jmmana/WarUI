/** Block formatting of markdown source: line prefixes, code fences and links. */
import { type MdState, mdReplace, mdSelectedLines } from './md-commands.js';

/** The line formats the built-in commands write. */
export type MdBlockKind = 'heading' | 'quote' | 'bulletList' | 'orderedList';

const PREFIXES: Readonly<Record<MdBlockKind, RegExp>> = {
  heading: /^ {0,3}#{1,6}(?:\s+|$)/,
  quote: /^ {0,3}> ?/,
  bulletList: /^ {0,3}[-*+](?:\s+|$)/,
  orderedList: /^ {0,3}\d{1,9}[.)](?:\s+|$)/,
};

/** Whether an offset is inside a fenced code block, where markdown is literal. */
export function isInsideFence(text: string, offset: number): boolean {
  let open = '';
  for (const line of text.slice(0, offset).split('\n').slice(0, -1)) {
    const fence = /^ {0,3}(`{3,}|~{3,})/.exec(line)?.[1];
    if (!fence) continue;
    if (!open) open = fence;
    else if (fence[0] === open[0] && fence.length >= open.length) open = '';
  }
  return open !== '';
}

const getLines = (state: MdState): string[] => {
  const [from, to] = mdSelectedLines(state);
  return state.text.slice(from, to).split('\n');
};

const hasPrefix = (line: string, kind: MdBlockKind, level?: number): boolean => {
  const found = PREFIXES[kind].exec(line)?.[0];
  if (found === undefined) return false;
  return level === undefined || found.trim().length === level;
};

/** Whether the selected lines carry a line format: all, none or some. */
export function getBlockState(
  state: MdState,
  kind: MdBlockKind,
  level?: number,
): boolean | 'mixed' {
  const all = getLines(state);
  const lines = all.length > 1 ? all.filter((line) => line.trim()) : all;
  const count = lines.filter((line) => hasPrefix(line, kind, level)).length;
  if (count === 0) return false;
  return count === lines.length ? true : 'mixed';
}

/** The prefix a line gets; a list or heading replaces another one. */
function formatPrefix(
  line: string,
  kind: MdBlockKind,
  number: number,
  level: number,
): string {
  if (kind === 'quote') return `> ${line}`;
  const rest = line.replace(
    PREFIXES[kind === 'heading' ? 'heading' : 'bulletList'],
    '',
  );
  const bare = kind === 'heading' ? rest : rest.replace(PREFIXES.orderedList, '');
  if (kind === 'heading') return `${'#'.repeat(level)} ${bare}`;
  return kind === 'bulletList' ? `- ${bare}` : `${number}. ${bare}`;
}

/** Adds a line format to the selected lines, or removes it when all have it. */
export function toggleBlock(
  state: MdState,
  kind: MdBlockKind,
  level = 2,
): MdState {
  const [from, to] = mdSelectedLines(state);
  const lines = getLines(state);
  const only = lines.length === 1;
  const wanted = kind === 'heading' ? level : undefined;
  const remove = getBlockState(state, kind, wanted) === true;
  let number = 0;
  const next = lines.map((line) => {
    if (!only && !line.trim()) return line;
    if (remove) return line.replace(PREFIXES[kind], '');
    number++;
    return formatPrefix(line, kind, number, level);
  });
  const out = mdReplace(state, from, to, next.join('\n'));
  if (!only) return { text: out.text, start: from, end: out.start };
  const shift = next[0]!.length - lines[0]!.length;
  const move = (offset: number): number => Math.max(from, offset + shift);
  return { text: out.text, start: move(state.start), end: move(state.end) };
}

/** Puts the selected lines in a code fence, or removes the fence around them. */
export function toggleFence(state: MdState): MdState {
  const [from, to] = mdSelectedLines(state);
  const body = state.text.slice(from, to);
  const before = /(^|\n)```[^\n]*\n$/.exec(state.text.slice(0, from));
  const after = /^\n```(?=\n|$)/.exec(state.text.slice(to));
  if (before && after) {
    const start = before.index + before[1]!.length;
    const out = mdReplace(state, start, to + after[0].length, body);
    return { text: out.text, start, end: start + body.length };
  }
  const out = mdReplace(state, from, to, `\`\`\`\n${body}\n\`\`\``);
  return { text: out.text, start: from + 4, end: from + 4 + body.length };
}

/** The markdown link around a selection, if any. */
export function getLink(
  state: MdState,
): { from: number; to: number; label: string } | undefined {
  const links = /(?<!!)\[((?:\\.|[^\]\\\n])*)\]\((?:\\.|[^)\\\n])*\)/g;
  for (let m = links.exec(state.text); m; m = links.exec(state.text))
    if (state.start >= m.index && state.end <= m.index + m[0].length)
      return { from: m.index, to: m.index + m[0].length, label: m[1]! };
  return undefined;
}

/** Turns the selection into a link, or a link back into its text. */
export function toggleLink(state: MdState, url?: string): MdState {
  const link = getLink(state);
  if (link && url === undefined) {
    const out = mdReplace(state, link.from, link.to, link.label);
    return {
      text: out.text,
      start: link.from,
      end: link.from + link.label.length,
    };
  }
  const label = state.text.slice(state.start, state.end);
  const target = (url ?? 'url').replace(/[\s()]/g, (c) => encodeURI(c));
  const safe = target.replace(/\(/g, '%28').replace(/\)/g, '%29');
  const out = mdReplace(state, state.start, state.end, `[${label}](${safe})`);
  const at = state.start + label.length + 3;
  if (!label) {
    const caret = state.start + 1;
    return { text: out.text, start: caret, end: caret };
  }
  return url === undefined
    ? { text: out.text, start: at, end: at + safe.length }
    : { text: out.text, start: out.start, end: out.end };
}
