/** Long-text cell: preview with a char limit, plus textarea rows for the editor. */
export function previewGridLongText(text: string, maxChars = 80) {
  const firstLine = text.split('\n')[0] ?? '';
  const truncated = text.length > maxChars || text.includes('\n');
  return {
    preview:
      firstLine.length > maxChars
        ? `${firstLine.slice(0, maxChars - 1)}…`
        : truncated
          ? `${firstLine}…`
          : firstLine,
    truncated,
    lines: text.split('\n').length,
  };
}

/** Rows to show in the text editor, bounded. */
export const gridTextEditorRows = (text: string, min = 3, max = 12): number =>
  Math.min(max, Math.max(min, text.split('\n').length));
