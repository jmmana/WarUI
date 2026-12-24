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

/** A fenced code block: its fence lines and, between them, its body. */
export interface Fence {
  from: number;
  bodyFrom: number;
  bodyTo: number;
  to: number;
}

/** Looks for the block that holds an offset, fence lines included. */
function getFenceAt(text: string, offset: number): Fence | undefined {
  const lines = /^ {0,3}(`{3,}|~{3,})([^\n]*)$/gm;
  let open: { mark: string; from: number; bodyFrom: number } | undefined;
  for (let m = lines.exec(text); m; m = lines.exec(text)) {
    const [line, mark, rest] = m as unknown as [string, string, string];
    if (!open) {
      if (m.index > offset) return undefined;
      // A backtick fence cannot have a backtick after it; that is inline code.
      if (mark[0] !== '`' || !rest.includes('`'))
        open = { mark, from: m.index, bodyFrom: m.index + line.length + 1 };
    } else if (mark.startsWith(open.mark) && !rest.trim()) {
      const to = m.index + line.length;
      if (offset <= to)
        return { ...open, bodyTo: Math.max(open.bodyFrom, m.index - 1), to };
      open = undefined;
    }
  }
  if (!open || offset < open.from) return undefined;
  const to = text.length;
  return { ...open, bodyFrom: Math.min(open.bodyFrom, to), bodyTo: to, to };
}

let last: { text: string; offset: number; fence: Fence | undefined } | undefined;

/** The block at an offset; every command of one check asks for the same one. */
export function getFence(text: string, offset: number): Fence | undefined {
  if (last?.text !== text || last.offset !== offset)
    last = { text, offset, fence: getFenceAt(text, offset) };
  return last.fence;
}

/** Whether an offset is inside a fenced code block, where markdown is literal. */
export function isInsideFence(text: string, offset: number): boolean {
  const fence = getFence(text, offset);
  return !!fence && offset >= fence.bodyFrom;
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

/** Removes the fence lines of a block and keeps the selection on its text. */
function applyFenceRemoval(state: MdState, fence: Fence): MdState {
  const body = state.text.slice(fence.bodyFrom, fence.bodyTo);
  const out = mdReplace(state, fence.from, fence.to, body);
  const opening = fence.bodyFrom - fence.from;
  const move = (offset: number): number =>
    Math.min(Math.max(offset - opening, fence.from), fence.from + body.length);
  return { text: out.text, start: move(state.start), end: move(state.end) };
}

/**
 * Removes the fence around the caret, or puts the selected lines in one; the
 * new fence is longer than any the lines hold.
 */
export function toggleFence(state: MdState): MdState {
  let [from, to] = mdSelectedLines(state);
  const first = getFence(state.text, state.start);
  if (first && to <= first.to) return applyFenceRemoval(state, first);
  const lastBlock = getFence(state.text, to);
  from = Math.min(from, first?.from ?? from);
  to = Math.max(to, lastBlock?.to ?? to);
  const body = state.text.slice(from, to);
  const runs = [...body.matchAll(/^ {0,3}(`{3,})/gm)].map((m) => m[1]!.length);
  const mark = '`'.repeat(Math.max(3, ...runs.map((length) => length + 1)));
  const out = mdReplace(state, from, to, `${mark}\n${body}\n${mark}`);
  const start = from + mark.length + 1;
  return { text: out.text, start, end: start + body.length };
}

/** A markdown link: where it is, its text and its title. */
export interface MdLink {
  from: number;
  to: number;
  label: string;
  title: string;
}

/** How far from the selection a link's text may start or end. */
const LINK_REACH = 4096;

/** The paragraph around a selection, no further than a link can reach. */
function getSurroundings({ text, start, end }: MdState) {
  const low = Math.max(0, start - LINK_REACH);
  const head = text.slice(low, start);
  const blank = head.lastIndexOf('\n\n');
  const line = head.indexOf('\n');
  const skip = blank >= 0 ? blank + 2 : low > 0 ? line + 1 : 0;
  const tail = text.slice(end, end + LINK_REACH);
  const stop = tail.indexOf('\n\n');
  const offset = low + skip;
  const paragraph = text.slice(offset, end + (stop < 0 ? tail.length : stop));
  return { offset, paragraph };
}

/** The markdown link around a selection; only its paragraph is searched. */
export function getLink(state: MdState): MdLink | undefined {
  const { start, end } = state;
  const { offset, paragraph } = getSurroundings(state);
  const links =
    /(?<!!)\[((?:\\.|\[(?:\\.|[^[\]\\])*\]|[^[\]\\])*)\]\((?:\\.|\([^()\s]*\)|[^()\s\\])*((?:[ \t]+(?:"[^"\n]*"|'[^'\n]*'))?)[ \t]*\)/g;
  for (const m of paragraph.matchAll(links)) {
    const from = offset + m.index;
    const to = from + m[0].length;
    if (start >= from && end <= to)
      return { from, to, label: m[1]!, title: m[2]! };
  }
  return undefined;
}

/** An address written so that it cannot end the link early. */
const getSafeUrl = (url: string): string =>
  url
    .replace(/\s/g, (c) => encodeURIComponent(c))
    .replace(/\(/g, '%28')
    .replace(/\)/g, '%29');

/**
 * Turns the selection into a link, or a link back into its text. With a url on
 * a link, only its address changes.
 */
export function toggleLink(state: MdState, url?: string): MdState {
  const link = getLink(state);
  if (link && url === undefined) {
    const text = link.label.replace(/\\([[\]])/g, '$1');
    const out = mdReplace(state, link.from, link.to, text);
    return { text: out.text, start: link.from, end: link.from + text.length };
  }
  if (link) {
    const next = `[${link.label}](${getSafeUrl(url!)}${link.title})`;
    const out = mdReplace(state, link.from, link.to, next);
    const move = (offset: number): number =>
      Math.min(offset, link.from + next.length);
    return { text: out.text, start: move(state.start), end: move(state.end) };
  }
  const label = state.text
    .slice(state.start, state.end)
    .replace(/\\.|[[\]]/g, (c) => (c.length === 2 ? c : `\\${c}`));
  const safe = getSafeUrl(url ?? 'url');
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
