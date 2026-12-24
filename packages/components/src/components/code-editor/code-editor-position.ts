/** Line and column of an offset, both starting at 0. */
export function getLineColumn(
  text: string,
  offset: number,
): { line: number; column: number } {
  let line = 0;
  let start = 0;
  for (
    let at = text.indexOf('\n');
    at >= 0 && at < offset;
    at = text.indexOf('\n', at + 1)
  ) {
    line++;
    start = at + 1;
  }
  return { line, column: offset - start };
}

/** Offset of a 0-based line and column, clamped to the text. */
export function getOffset(text: string, line: number, column = 0): number {
  let start = 0;
  for (let i = 0; i < line; i++) {
    const at = text.indexOf('\n', start);
    if (at < 0) break;
    start = at + 1;
  }
  const end = text.indexOf('\n', start);
  return Math.min(start + column, end < 0 ? text.length : end);
}
