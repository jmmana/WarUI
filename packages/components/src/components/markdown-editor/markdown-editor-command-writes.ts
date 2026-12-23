/** Who wrote what while something ran, so a failure takes back only its own. */
import { applyCommit } from './markdown-editor-source.js';
import { setSelection } from './markdown-editor-value.js';
import { getMarkdownEditorHost } from './markdown-editor-host.js';
import { getMarkdownEditorInternals } from './markdown-editor-internals.js';
import type { WarMarkdownEditor } from './war-markdown-editor.js';

/** The writes seen since tracking started. */
export interface Writes {
  /** Text before and after each change made through the API. */
  list: [string, string][];
  /** The user typed, pasted, dropped, undid or redid. */
  isForeign: boolean;
  stop(): void;
}

/** Where a change started, to return to it. */
export interface Start {
  text: string;
  start: number;
  end: number;
  saved: { stack: { text: string; start: number; end: number }[]; index: number };
}

/** Watches the changes of an editor until `stop`. */
export function handleWrites(editor: WarMarkdownEditor): Writes {
  const listen = (event: Event): void => {
    const { origin, previousValue, value } = (
      event as CustomEvent<Record<string, string>>
    ).detail;
    if (origin === 'api') writes.list.push([previousValue!, value!]);
    else writes.isForeign = true;
  };
  const writes: Writes = {
    list: [],
    isForeign: false,
    stop: () => editor.removeEventListener('war-change', listen),
  };
  editor.addEventListener('war-change', listen);
  return writes;
}

/** The one range that differs between two texts. */
function getDifference(from: string, to: string) {
  const max = Math.min(from.length, to.length);
  let at = 0;
  while (at < max && from[at] === to[at]) at++;
  let end = 0;
  while (end < max - at && from.at(-1 - end) === to.at(-1 - end)) end++;
  return {
    at,
    removed: from.slice(at, from.length - end),
    added: to.slice(at, to.length - end),
  };
}

/**
 * The text without those writes, newest first. It stops at the first one that
 * later edits overlap, since taking it back could remove what they added.
 */
export function getReverted(
  text: string,
  writes: readonly (readonly [string, string])[],
): string {
  let current = text;
  for (const [before, after] of [...writes].reverse()) {
    if (current === after) {
      current = before;
      continue;
    }
    const own = getDifference(before, after);
    const later = getDifference(after, current);
    let shift = 0;
    if (later.at + later.removed.length <= own.at)
      shift = later.added.length - later.removed.length;
    else if (later.at < own.at + own.added.length) break;
    const at = own.at + shift;
    if (current.slice(at, at + own.added.length) !== own.added) break;
    current =
      current.slice(0, at) +
      own.removed +
      current.slice(at + own.added.length);
  }
  return current;
}

/**
 * Takes back what failed. If nobody else wrote, the text, selection and history
 * return as they were; otherwise only the failed writes go, as one more step.
 */
export function applyRollback(
  editor: WarMarkdownEditor,
  from: Start,
  writes: Writes,
): void {
  const host = getMarkdownEditorHost(editor);
  const internals = getMarkdownEditorInternals(editor);
  const last = writes.list.at(-1)?.[1] ?? from.text;
  if (writes.isForeign || editor.text !== last) {
    applyCommit(host, getReverted(editor.text, writes.list), 'api');
    return;
  }
  applyCommit(host, from.text, 'api');
  setSelection(host, from.start, from.end);
  internals.history.load(from.saved);
  internals.lastText = editor.text;
  internals.meta = undefined;
}
