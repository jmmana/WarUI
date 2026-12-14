/** Greedy word wrap into lines of at most `width` characters. */
export function gridWrapLines(text: string, width: number): string[] {
  const lines: string[] = [];
  let cur = '';
  for (const w of text.split(/\s+/).filter(Boolean)) {
    if (cur && (cur + ' ' + w).length > width) {
      lines.push(cur);
      cur = w;
    } else cur = cur ? cur + ' ' + w : w;
  }
  if (cur) lines.push(cur);
  return lines;
}

export interface GridClampResult {
  readonly lines: string[];
  readonly clamped: boolean;
  readonly height: number;
  readonly copyValue: string;
}

/** Clamp wrapped text to maxCellLines with an indicator; copy always yields the whole value. */
export function gridClampCell(
  text: string,
  width: number,
  maxCellLines: number,
  lineHeight: number,
  overflowIndicator = '…',
): GridClampResult {
  const all = gridWrapLines(text, width);
  if (all.length <= maxCellLines)
    return {
      lines: all,
      clamped: false,
      height: all.length * lineHeight,
      copyValue: text,
    };
  const lines = all.slice(0, maxCellLines);
  lines[maxCellLines - 1] = (lines[maxCellLines - 1] ?? '') + overflowIndicator;
  return {
    lines,
    clamped: true,
    height: maxCellLines * lineHeight,
    copyValue: text,
  };
}
