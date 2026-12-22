/** Pure editing commands: (text and selection) in, the new state out. */
import {
  mdLineBounds,
  mdReplace,
  mdSelectedLines,
  type MdState,
} from '../markdown-editor/md-commands.js';

const PAIRS: Readonly<Record<string, string>> = {
  '(': ')',
  '[': ']',
  '{': '}',
  '"': '"',
  "'": "'",
  '`': '`',
};
const CLOSERS = new Set(Object.values(PAIRS));
const QUOTES = new Set(['"', "'", '`']);

/** The line comment of each language; languages not listed have none. */
export function getCommentToken(language: string): string {
  const name = language.toLowerCase();
  if (/^(?:javascript|js|typescript|ts|jsonc|json)$/.test(name)) return '//';
  if (/^(?:python|py)$/.test(name)) return '#';
  return /sql|sqlite|mariadb|postgres|oracle|pg/.test(name) ? '--' : '';
}

/** A new line that keeps the indent, one level deeper after an opening bracket. */
export function applyNewLine(
  state: MdState,
  unit: string,
  language: string,
): MdState {
  const { text, start, end } = state;
  const before = text.slice(mdLineBounds(text, start)[0], start);
  const indent = /^[ \t]*/.exec(before)![0];
  const last = before.trimEnd().slice(-1);
  const isOpen =
    '([{'.includes(last || ' ') || (language === 'python' && last === ':');
  const inner = isOpen ? indent + unit : indent;
  const next = mdReplace(state, start, end, `\n${inner}`);
  if (!isOpen || PAIRS[last] !== text[end]) return next;
  return {
    ...next,
    text: `${next.text.slice(0, next.end)}\n${indent}${next.text.slice(next.end)}`,
  };
}

/** Typing a bracket or quote: wraps, closes or steps over; undefined leaves it to the browser. */
export function applyPair(state: MdState, typed: string): MdState | undefined {
  const { text, start, end } = state;
  const next = text[end] ?? '';
  if (start === end && CLOSERS.has(typed) && next === typed)
    return { text, start: start + 1, end: start + 1 };
  const close = PAIRS[typed];
  if (!close) return undefined;
  if (start !== end) {
    const inner = text.slice(start, end);
    const wrapped = mdReplace(state, start, end, typed + inner + close);
    return { text: wrapped.text, start: start + 1, end: end + 1 };
  }
  if (next && !/[\s)\]},;.:]/.test(next)) return undefined;
  if (QUOTES.has(typed) && /[\w'"`]/.test(text[start - 1] ?? ''))
    return undefined;
  const pair = mdReplace(state, start, end, typed + close);
  return { text: pair.text, start: start + 1, end: start + 1 };
}

/** Backspace between an empty pair removes both characters. */
export function applyPairDelete(state: MdState): MdState | undefined {
  const { text, start, end } = state;
  const open = text[start - 1] ?? '';
  if (start !== end || !PAIRS[open] || PAIRS[open] !== text[start])
    return undefined;
  return mdReplace(state, start - 1, start + 1, '');
}

/** Comments the selected lines, or uncomments them when all are commented. */
export function toggleComment(
  state: MdState,
  token: string,
): MdState | undefined {
  if (!token) return undefined;
  const [from, to] = mdSelectedLines(state);
  const lines = state.text.slice(from, to).split('\n');
  const filled = lines.filter((line) => line.trim());
  const isOn = filled.every((line) => line.trimStart().startsWith(token));
  const column = Math.min(...filled.map((l) => l.length - l.trimStart().length));
  const next = lines.map((line) => {
    if (!line.trim() && filled.length) return line;
    if (isOn && filled.length) {
      const at = line.indexOf(token);
      const after = line.slice(at + token.length).replace(/^ /, '');
      return line.slice(0, at) + after;
    }
    const at = filled.length ? column : line.length;
    return `${line.slice(0, at)}${token} ${line.slice(at)}`;
  });
  const joined = next.join('\n');
  const text = state.text.slice(0, from) + joined + state.text.slice(to);
  const delta = joined.length - (to - from);
  if (state.start === state.end) {
    const caret = Math.max(from, state.end + delta);
    return { text, start: caret, end: caret };
  }
  return { text, start: from, end: from + joined.length };
}

/** Copies the selected lines above or below. */
export function applyDuplicate(state: MdState, step: number): MdState {
  const [from, to] = mdSelectedLines(state);
  const block = state.text.slice(from, to);
  const text = `${state.text.slice(0, to)}\n${block}${state.text.slice(to)}`;
  const shift = step > 0 ? block.length + 1 : 0;
  return { text, start: state.start + shift, end: state.end + shift };
}

/** Moves the selected lines one line up or down. */
export function applyMove(state: MdState, step: number): MdState | undefined {
  const { text } = state;
  const [from, to] = mdSelectedLines(state);
  if (step < 0 ? from === 0 : to === text.length) return undefined;
  const block = text.slice(from, to);
  const [otherFrom, otherTo] = mdLineBounds(
    text,
    step < 0 ? from - 1 : to + 1,
  );
  const other = text.slice(otherFrom, otherTo);
  const shift = step < 0 ? -(other.length + 1) : other.length + 1;
  const moved =
    step < 0 ? `${block}\n${other}` : `${other}\n${block}`;
  const head = Math.min(from, otherFrom);
  return {
    text: text.slice(0, head) + moved + text.slice(Math.max(to, otherTo)),
    start: state.start + shift,
    end: state.end + shift,
  };
}
