/** Text helpers of the mask, the counter and the preview. */
/** Characters or words of a text, for the counter. */
export function getCount(
  text: string,
  by: 'chars' | 'words' = 'chars',
): number {
  if (by === 'words') return text.trim() ? text.trim().split(/\s+/u).length : 0;
  return [...text].length;
}

/** Applies a mask where `#` is a digit, `A` a letter and `*` any char. */
export function formatMask(raw: string, mask: string): string {
  const source = [...raw.replace(/[^\p{L}\p{N}]/gu, '')];
  let out = '';
  for (const slot of mask) {
    if (!source.length) break;
    if (slot === '#' || slot === 'A' || slot === '*') {
      const test =
        slot === '#' ? /\p{N}/u : slot === 'A' ? /\p{L}/u : /[\p{L}\p{N}]/u;
      while (source.length && !test.test(source[0]!)) source.shift();
      if (!source.length) break;
      out += source.shift();
    } else out += slot;
  }
  return out;
}

/** The typed characters of a masked text. */
export function parseMask(masked: string): string {
  return masked.replace(/[^\p{L}\p{N}]/gu, '');
}

/** Keeps only the allowed characters. */
export function formatAllowedChars(
  text: string,
  allowed: string,
): string {
  const re = new RegExp(`[^${allowed}]`, 'gu');
  return text.replace(re, '');
}

/** Escaped HTML of bold, italic and code marks, for the preview. */
export function formatMarkdown(source: string): string {
  const escape = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return escape(source)
    .replace(/\*\*(.+?)\*\*/gu, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/gu, '<em>$1</em>')
    .replace(/`(.+?)`/gu, '<code>$1</code>');
}

export {
  getCount as inPlaceEditorCount,
  formatMask as inPlaceEditorMask,
  parseMask as inPlaceEditorUnmask,
  formatAllowedChars as inPlaceEditorFilterChars,
  formatMarkdown as inPlaceEditorMarkdown,
};
