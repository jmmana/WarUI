/** Pure text-editing commands: (text, selection) in, (text, selection) out. */

export interface MdState {
  text: string;
  start: number;
  end: number;
}

export const mdClamp = (n: number, lo: number, hi: number): number =>
  Math.min(hi, Math.max(lo, n));

/** Start of the line containing offset, and the end (before the newline). */
export function mdLineBounds(text: string, offset: number): [number, number] {
  const start = text.lastIndexOf('\n', offset - 1) + 1;
  const nl = text.indexOf('\n', offset);
  return [start, nl < 0 ? text.length : nl];
}

/** Lines touched by a selection; a selection ending at a line start does not include that line. */
export function mdSelectedLines(state: MdState): [number, number] {
  const from = mdLineBounds(state.text, state.start)[0];
  const endOffset =
    state.end > state.start && state.text[state.end - 1] === '\n'
      ? state.end - 1
      : state.end;
  return [from, mdLineBounds(state.text, endOffset)[1]];
}

export function mdReplace(
  state: MdState,
  from: number,
  to: number,
  insert: string,
  select: 'end' | 'inserted' = 'end',
): MdState {
  const text = state.text.slice(0, from) + insert + state.text.slice(to);
  return select === 'inserted'
    ? { text, start: from, end: from + insert.length }
    : { text, start: from + insert.length, end: from + insert.length };
}

/** Indents or outdents the selected lines by one unit; a caret with no selection inserts the unit. */
export function mdIndent(
  state: MdState,
  unit: string,
  outdent: boolean,
): MdState {
  const multi = state.text.slice(state.start, state.end).includes('\n');
  if (!outdent && !multi && state.start === state.end)
    return mdReplace(state, state.start, state.end, unit);
  const [from, to] = mdSelectedLines(state);
  const lines = state.text.slice(from, to).split('\n');
  let first = 0;
  let total = 0;
  const next = lines.map((line, i) => {
    let out = line;
    let delta = 0;
    if (outdent) {
      const m = line.startsWith(unit)
        ? unit.length
        : /^ {1,}/.exec(line)?.[0].length
          ? Math.min(unit.length, /^ +/.exec(line)![0].length)
          : line.startsWith('\t')
            ? 1
            : 0;
      out = line.slice(m);
      delta = -m;
    } else if (line !== '') {
      out = unit + line;
      delta = unit.length;
    }
    if (i === 0) first = delta;
    total += delta;
    return out;
  });
  const text =
    state.text.slice(0, from) + next.join('\n') + state.text.slice(to);
  return {
    text,
    start: Math.max(from, state.start + first),
    end: Math.max(from, state.end + total),
  };
}
