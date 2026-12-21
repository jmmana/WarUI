/** Grapheme-safe cutting and wrapping of `war-bar-chart` axis labels. */

/** Splits text into user-perceived characters, so a cut never breaks a cluster. */
export function computeGraphemes(text: string): string[] {
  return typeof Intl.Segmenter === 'function'
    ? [
        ...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(
          text,
        ),
      ].map((part) => part.segment)
    : [...text];
}

/** Cuts text to `limit` characters with an ellipsis at the logical end. */
export function computeText(text: string, limit: number): string {
  const parts = computeGraphemes(text);
  return parts.length > limit
    ? `${parts.slice(0, Math.max(0, limit - 1)).join('')}…`
    : text;
}

/** Word pieces of a long word without spaces (Thai, Chinese, Japanese) at dictionary boundaries. */
function computePieces(word: string): string[] {
  if (typeof Intl.Segmenter !== 'function') return [word];
  const found = [
    ...new Intl.Segmenter(undefined, { granularity: 'word' }).segment(word),
  ].map((part) => part.segment);
  return found.length > 1 ? found : [word];
}

/** Splits a label into lines of at most `chars` characters. */
export function formatLabel(
  text: string,
  chars: number,
  maxLines = 3,
): string[] {
  const lines: string[] = [];
  const size = (value: string) => computeGraphemes(value).length;
  for (const paragraph of text.split('\n')) {
    let line = '';
    const add = (word: string, glue: string) => {
      if (!line) line = word;
      else if (size(line) + size(word) < chars) line += glue + word;
      else {
        lines.push(line);
        line = word;
      }
    };
    for (const word of paragraph.split(/\s+/).filter(Boolean)) {
      // A word too long for a line breaks only at its own word boundaries.
      if (size(word) > chars) {
        const parts = computePieces(word);
        if (parts.length > 1) {
          parts.forEach((part) => add(part, ''));
          continue;
        }
      }
      add(word, ' ');
    }
    lines.push(line);
  }
  const clipped = lines.slice(0, Math.max(1, maxLines));
  if (lines.length > clipped.length) clipped[clipped.length - 1] += '…';
  return clipped.map((line) => computeText(line, chars));
}
