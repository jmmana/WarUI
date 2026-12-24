/** Inline formatting of markdown source: finds, adds and removes marker pairs. */
import { type MdState, mdLineBounds, mdReplace } from './md-commands.js';

/** The inline markers the built-in commands write. */
export type MdInlineMarker = '**' | '*' | '~~' | '`';

interface Span {
  from: number;
  to: number;
  size: number;
}

/** Offsets in a line where a run of the marker opens or closes this format. */
function getMarks(line: string, marker: MdInlineMarker): number[] {
  const char = marker[0]!;
  const found: number[] = [];
  const runs = new RegExp(`\\\\.|\`+|\\${char}+`, 'g');
  let isCode = false;
  for (let m = runs.exec(line); m; m = runs.exec(line)) {
    const run = m[0];
    if (run[0] === '\\') continue;
    if (run[0] === '`' && char !== '`') isCode = !isCode;
    if (isCode || run[0] !== char) continue;
    if (marker === '*' ? run.length % 2 === 1 : run.length >= marker.length)
      found.push(m.index);
  }
  return found;
}

/** The paired spans of one format in a line, as offsets of the whole text. */
function getSpans(text: string, at: number, marker: MdInlineMarker): Span[] {
  const [from, to] = mdLineBounds(text, at);
  const marks = getMarks(text.slice(from, to), marker);
  const spans: Span[] = [];
  for (let i = 0; i + 1 < marks.length; i += 2)
    spans.push({
      from: from + marks[i]!,
      to: from + marks[i + 1]! + marker.length,
      size: marker.length,
    });
  return spans;
}

/** Narrows a selection so that the markers wrap the trimmed text. */
function getTrimmed(text: string, start: number, end: number): [number, number] {
  while (start < end && /\s/.test(text[start]!)) start++;
  while (end > start && /\s/.test(text[end - 1]!)) end--;
  return [start, end];
}

const isCovered = (span: Span, start: number, end: number): boolean =>
  start >= span.from &&
  end <= span.to &&
  (start !== end || (start > span.from && start < span.to));

const isOverlapped = (span: Span, start: number, end: number): boolean =>
  start < span.to - span.size && end > span.from + span.size;

/** Whether the caret or selection is formatted: true, false or partly. */
export function getInlineState(
  state: MdState,
  marker: MdInlineMarker,
): boolean | 'mixed' {
  const [start, end] = getTrimmed(state.text, state.start, state.end);
  const spans = getSpans(state.text, start, marker);
  if (spans.some((span) => isCovered(span, start, end))) return true;
  return spans.some((span) => isOverlapped(span, start, end)) ? 'mixed' : false;
}

/** Removes the two markers of a span and keeps the selection on the same text. */
function applyUnwrap(state: MdState, span: Span): MdState {
  const inner = state.text.slice(span.from + span.size, span.to - span.size);
  const next = mdReplace(state, span.from, span.to, inner);
  const move = (offset: number): number =>
    Math.min(Math.max(offset - span.size, span.from), span.from + inner.length);
  return { text: next.text, start: move(state.start), end: move(state.end) };
}

/** Wraps a range of one line, absorbing the markers of this format inside it. */
function applyWrap(state: MdState, marker: MdInlineMarker): MdState {
  let [from, to] = [state.start, state.end];
  const inside: number[] = [];
  for (const span of getSpans(state.text, from, marker)) {
    if (span.to <= from || span.from >= to) continue;
    from = Math.min(from, span.from);
    to = Math.max(to, span.to);
    inside.push(span.from - from, span.to - span.size - from);
  }
  let inner = state.text.slice(from, to);
  for (const offset of inside.sort((a, b) => b - a))
    inner = inner.slice(0, offset) + inner.slice(offset + marker.length);
  const next = mdReplace(state, from, to, marker + inner + marker);
  const start = from + marker.length;
  return { text: next.text, start, end: start + inner.length };
}

/** Toggles a format on a selection that stays inside one line. */
function toggleLine(state: MdState, marker: MdInlineMarker): MdState {
  const { text } = state;
  const [start, end] = getTrimmed(text, state.start, state.end);
  const size = marker.length;
  if (
    start === end &&
    text.slice(start - size, start) === marker &&
    text.slice(start, start + size) === marker
  )
    return { ...mdReplace(state, start - size, start + size, '') };
  const span = getSpans(text, start, marker).find((s) => isCovered(s, start, end));
  if (span) return applyUnwrap({ text, start, end }, span);
  if (start !== end) return applyWrap({ text, start, end }, marker);
  const next = mdReplace(state, state.start, state.start, marker + marker);
  return {
    text: next.text,
    start: state.start + size,
    end: state.start + size,
  };
}

/** Adds or removes a format; a selection over several lines is handled line by line. */
export function toggleInline(state: MdState, marker: MdInlineMarker): MdState {
  if (!state.text.slice(state.start, state.end).includes('\n'))
    return toggleLine(state, marker);
  const remove = getLinesState(state, marker) === true;
  let { text, end } = state;
  let line = mdLineBounds(text, end)[0];
  while (line >= 0) {
    const [from, to] = mdLineBounds(text, line);
    const start = Math.max(from, state.start);
    const stop = Math.min(to, end);
    const piece = { text, start, end: stop };
    if (
      text.slice(start, stop).trim() &&
      (getInlineState(piece, marker) === true) === remove
    ) {
      const next = toggleLine(piece, marker);
      end += next.text.length - text.length;
      text = next.text;
    }
    line = from > state.start ? mdLineBounds(text, from - 1)[0] : -1;
  }
  return { text, start: state.start, end };
}

/** The state of a format over every line of a selection. */
export function getLinesState(
  state: MdState,
  marker: MdInlineMarker,
): boolean | 'mixed' {
  const seen = new Set<boolean | 'mixed'>();
  let from = state.start;
  for (const line of state.text.slice(state.start, state.end).split('\n')) {
    const piece = { text: state.text, start: from, end: from + line.length };
    if (line.trim()) seen.add(getInlineState(piece, marker));
    from += line.length + 1;
  }
  if (seen.size === 0) return getInlineState(state, marker);
  return seen.size === 1 ? [...seen][0]! : 'mixed';
}
