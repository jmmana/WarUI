/** Finds the bracket that matches the one beside the caret. */
import { getBridge } from './code-editor-shared.js';
import type { CodeEditorHost, EditorMark } from './code-editor-bridge.js';
import type { LineTokens } from './code-editor-tokens-types.js';
import { getLineColumn } from './code-editor-position.js';

const OPEN = '([{';
const CLOSE = ')]}';
/** Lines searched for the partner in each direction. */
const REACH = 2000;

interface Spot {
  line: number;
  column: number;
}

/** True inside a string or a comment, where brackets do not count. */
function isQuiet(tokens: LineTokens, { line, column }: Spot): boolean {
  return !!tokens[line]?.some(
    (t) =>
      t.start <= column &&
      t.end > column &&
      (t.category === 'string' || t.category === 'comment'),
  );
}

/** Walks from a bracket to its partner, counting the pairs on the way. */
function getPartner(
  lines: readonly string[],
  tokens: LineTokens,
  from: Spot,
): Spot | undefined {
  const bracket = lines[from.line]![from.column]!;
  const step = OPEN.includes(bracket) ? 1 : -1;
  const partner =
    step > 0 ? CLOSE[OPEN.indexOf(bracket)] : OPEN[CLOSE.indexOf(bracket)];
  let depth = 0;
  let line = from.line;
  let column = from.column;
  while (
    line >= 0 &&
    line < lines.length &&
    Math.abs(line - from.line) <= REACH
  ) {
    for (; column >= 0 && column < lines[line]!.length; column += step) {
      const char = lines[line]![column];
      if (char !== bracket && char !== partner) continue;
      if (isQuiet(tokens, { line, column })) continue;
      depth += char === bracket ? 1 : -1;
      if (depth === 0) return { line, column };
    }
    line += step;
    column = step > 0 ? 0 : (lines[line]?.length ?? 0) - 1;
  }
  return undefined;
}

/** The marks of the bracket beside the caret and of its partner. */
export function computeBracketMarks(host: CodeEditorHost): EditorMark[] {
  const { text, start, end } = getBridge(host).state();
  if (start !== end) return [];
  const isBracket = (at: number): boolean =>
    at >= 0 && `${OPEN}${CLOSE}`.includes(text[at] || ' ');
  const at = isBracket(end) ? end : isBracket(end - 1) ? end - 1 : -1;
  if (at < 0) return [];
  const lines = text.split('\n');
  const spot = getLineColumn(text, at);
  const tokens =
    getBridge(host).tokenize?.(lines, Math.min(lines.length, spot.line + REACH)) ??
    [];
  if (isQuiet(tokens, spot)) return [];
  const partner = getPartner(lines, tokens, spot);
  if (!partner) return [];
  return [spot, partner].map(({ line, column }) => ({
    line,
    start: column,
    end: column + 1,
    cls: 'br',
  }));
}
