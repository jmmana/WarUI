/** Computes footer height from the text, width and line limits so wrapped footers never clip. */
export function computeGridFooterHeight(
  text: string,
  widthPx: number,
  options: {
    charWidth?: number;
    lineHeight?: number;
    maxLines?: number;
    padding?: number;
  } = {},
) {
  const {
    charWidth = 8,
    lineHeight = 20,
    maxLines = 3,
    padding = 12,
  } = options;
  const perLine = Math.max(1, Math.floor(widthPx / charWidth));
  const lines = Math.max(1, Math.ceil(text.length / perLine));
  const shown = Math.min(lines, maxLines);
  return {
    lines: shown,
    truncated: lines > maxLines,
    height: shown * lineHeight + padding,
  };
}
