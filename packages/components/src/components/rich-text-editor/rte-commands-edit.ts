/** Editing commands: pure functions from a state to a transaction (or null when not applicable). */
import { resolvePos, textblocks, tokensOf, type RichTextToken } from './rte-doc.js';
import { parseSize, stepSize, type RichTextSizeConfig } from './rte-marks.js';
import { attrStr, type RichTextMark } from './rte-schema.js';
import { selRange, textSel, type RichTextState, type RichTextTransaction } from './rte-state.js';

import { addMark, addMarkTo, activeMarks, mapRangeMarks, removeMark, toggleMark } from './rte-commands-marks.js';
import { lift, setBlockType, toggleBlockType, wrapIn } from './rte-commands-blocks.js';
import { headingCommands } from './rte-commands-headings.js';
import { handleDocumentSelection } from './rte-commands-document.js';
import { deleteSelection, insertContent, insertFragment, insertText, selectAll, selectNode, updateAttributes } from './rte-commands-insert.js';

/** Executes splitBlock. */
export function splitBlock(state: RichTextState): RichTextTransaction | null {
  if (state.selection.type === 'gap') return null;
  const { from, to } = selRange(state.selection, state.doc);
  const info = resolvePos(state.doc, from);
  const block = textblocks(state.doc, state.schema).find(
    (b) => b.start <= from && b.end >= from,
  );
  if (!block) return null;
  const tokens = tokensOf(state.doc);
  const spec = state.schema.nodes[block.type]!.spec;
  const atEnd = to === block.end;
  const nextType = atEnd && spec.next ? spec.next : block.type;
  const nextAttrs =
    nextType === block.type
      ? block.attrs
      : (state.schema.defaultAttrs(nextType) ?? undefined);
  const parentType = info.path[info.path.length - 2]?.type;
  const inItem =
    parentType === 'list_item' &&
    tokens[info.path[info.path.length - 1]!.start - 2] !== undefined &&
    info.path[info.path.length - 2]!.start ===
      info.path[info.path.length - 1]!.start - 1;
  const closes: RichTextToken[] = [{ k: 'c' }];
  const opens: RichTextToken[] = [
    { k: 'o', type: nextType, ...(nextAttrs ? { attrs: nextAttrs } : {}) },
  ];
  if (inItem) {
    closes.push({ k: 'c' });
    const li = info.path[info.path.length - 2]!;
    opens.unshift({
      k: 'o',
      type: li.type,
      ...(li.attrs ? { attrs: li.attrs } : {}),
    });
  }
  const tr = state.tr.replace(from, to, [...closes, ...opens]);
  return tr.setSelection(textSel(from + closes.length + opens.length));
}
function prevBlockEnd(
  state: RichTextState,
  open: number,
): { kind: 'text' | 'leaf' | 'container' | 'none'; at: number } {
  const tokens = tokensOf(state.doc);
  const p = tokens[open - 1];
  if (!p || p.k === 'o') return { kind: 'none', at: open };
  if (p.k === 'l') return { kind: 'leaf', at: open - 1 };
  // p is a close token: find what it closes
  let depth = 0;
  for (let i = open - 1; i >= 0; i--) {
    const t = tokens[i]!;
    if (t.k === 'c') depth++;
    else if (t.k === 'o' && --depth === 0)
      return {
        kind: state.schema.nodes[t.type]?.isTextblock ? 'text' : 'container',
        at: i,
      };
  }
  return { kind: 'none', at: open };
}
/** Executes joinBackward. */
export function joinBackward(state: RichTextState): RichTextTransaction | null {
  const { from, to } = selRange(state.selection, state.doc);
  if (from !== to) return null;
  const block = textblocks(state.doc, state.schema).find(
    (b) => b.start === from,
  );
  if (!block) return null;
  const tokens = tokensOf(state.doc);
  const prev = prevBlockEnd(state, block.open);
  if (prev.kind === 'text') {
    const tr = state.tr.replace(block.open - 1, block.open + 1, []);
    return tr.setSelection(textSel(block.open - 1));
  }
  if (prev.kind === 'leaf') {
    const tr = state.tr.replace(prev.at, prev.at + 1, []);
    return tr.setSelection(textSel(prev.at));
  }
  if (prev.kind === 'container') {
    let i = block.open - 1;
    while (tokens[i - 1]?.k === 'c') i--;
    const closers = tokens.slice(i, block.open);
    const content = tokens.slice(block.start, block.end);
    const tr = state.tr.replace(i, block.end + 1, [...content, ...closers]);
    return tr.setSelection(textSel(i));
  }
  const path = resolvePos(state.doc, from).path;
  if (path.length > 1) return lift(state);
  return null;
}
/** Executes joinForward. */
export function joinForward(state: RichTextState): RichTextTransaction | null {
  const { from, to } = selRange(state.selection, state.doc);
  if (from !== to) return null;
  const block = textblocks(state.doc, state.schema).find((b) => b.end === from);
  if (!block) return null;
  const tokens = tokensOf(state.doc);
  const n = tokens[block.end + 1];
  if (n?.k === 'o' && state.schema.nodes[n.type]?.isTextblock)
    return state.tr
      .replace(block.end, block.end + 2, [])
      .setSelection(textSel(from));
  if (n?.k === 'l')
    return state.tr
      .replace(block.end + 1, block.end + 2, [])
      .setSelection(textSel(from));
  return null;
}
/** Backspace or Delete: removes a range, an atom, a character or joins blocks. */
export function deleteDirection(
  state: RichTextState,
  dir: -1 | 1,
  atomSelectFirst = false,
): RichTextTransaction | null {
  if (state.selection.type === 'node') {
    const { from, to } = selRange(state.selection, state.doc);
    const tr = state.tr.delete(from, to);
    return tr.setSelection(textSel(tr.mapPos(from, -1)));
  }
  const del = deleteSelection(state);
  if (del) return del;
  const { from } = selRange(state.selection, state.doc);
  const tokens = tokensOf(state.doc);
  if (dir < 0) {
    const t = tokens[from - 1];
    if (t?.k === 'l') {
      if (atomSelectFirst)
        return state.tr.setSelection({ type: 'node', from: from - 1 });
      return state.tr.delete(from - 1, from).setSelection(textSel(from - 1));
    }
    if (t?.k === 't') {
      const two =
        t.ch >= '\udc00' && t.ch <= '\udfff' && tokens[from - 2]?.k === 't';
      const n = two ? 2 : 1;
      return state.tr.delete(from - n, from).setSelection(textSel(from - n));
    }
    return joinBackward(state);
  }
  const t = tokens[from];
  if (t?.k === 'l')
    return state.tr.delete(from, from + 1).setSelection(textSel(from));
  if (t?.k === 't') {
    const n = t.ch >= '\ud800' && t.ch <= '\udbff' ? 2 : 1;
    return state.tr.delete(from, from + n).setSelection(textSel(from));
  }
  return joinForward(state);
}

export interface RichTextCommandResult {
  ok: boolean;
  tr: RichTextTransaction | null;
}
export type RichTextCommandMap = Record<
  string,
  (state: RichTextState, ...args: never[]) => RichTextTransaction | null
>;
/** Removes every mark except the preserved ones, as one transaction; a caret resets the stored marks. */
export function clearFormatting(
  state: RichTextState,
  preserve: readonly string[] = [],
  range?: { from: number; to: number },
): RichTextTransaction | null {
  const keep = (marks: readonly RichTextMark[] | undefined): RichTextMark[] =>
    (marks ?? []).filter((m) => preserve.includes(m.type));
  const { from, to } = range ?? selRange(state.selection, state.doc);
  if (from === to) return state.tr.setStoredMarks(keep(activeMarks(state)));
  return mapRangeMarks(state, from, to, (marks) => keep(marks));
}
/** Moves the font size of every text run one preset up or down, each from its own size. */
export function stepFontSize(
  state: RichTextState,
  dir: 1 | -1,
  config: RichTextSizeConfig,
): RichTextTransaction | null {
  if (!state.schema.hasMark('fontSize')) return null;
  const stepMarks = (
    marks: readonly RichTextMark[] | undefined,
  ): RichTextMark[] => {
    const own = marks?.find((m) => m.type === 'fontSize');
    const current =
      parseSize(attrStr(own?.attrs?.['size']), config.unit) ?? config.base;
    const next = stepSize(current, dir, config);
    if (next === null) return [...(marks ?? [])];
    return addMarkTo(state.schema, marks, {
      type: 'fontSize',
      attrs: { size: `${next}${config.unit}` },
    });
  };
  const { from, to } = selRange(state.selection, state.doc);
  if (from === to)
    return state.tr.setStoredMarks(stepMarks(activeMarks(state)));
  return mapRangeMarks(state, from, to, (marks, parent) =>
    state.schema.allowsMark(parent, 'fontSize')
      ? stepMarks(marks)
      : (marks ?? []),
  );
}
export const richTextCommands: RichTextCommandMap = {
  ...headingCommands,
  clearFormatting,
  stepFontSize,
  toggleMark,
  setMark: addMark,
  unsetMark: removeMark,
  addMark,
  removeMark,
  setBlockType,
  toggleBlockType,
  wrapIn,
  lift,
  splitBlock: handleDocumentSelection(splitBlock),
  joinBackward,
  joinForward,
  deleteSelection: handleDocumentSelection(deleteSelection),
  insertText: handleDocumentSelection(insertText, true),
  insertContent,
  insertFragment,
  updateAttributes,
  selectNode,
  selectAll: (s) => selectAll(s),
  deleteBackward: handleDocumentSelection((s, atomSelectFirst?: boolean) =>
    deleteDirection(s, -1, !!atomSelectFirst),
  ),
  deleteForward: handleDocumentSelection((s) => deleteDirection(s, 1)),
};
/** Runs a command and rejects results that would break the schema. */
export function runCommand(
  state: RichTextState,
  commands: RichTextCommandMap,
  name: string,
  args: unknown[] = [],
): RichTextCommandResult {
  const cmd = commands[name];
  if (!cmd) return { ok: false, tr: null };
  const tr = cmd(state, ...(args as never[]));
  if (!tr || tr.failed) return { ok: false, tr: null };
  if (tr.docChanged && state.schema.validate(tr.doc).length)
    return { ok: false, tr: null };
  return { ok: true, tr };
}
