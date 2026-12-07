/** Lengthens and marks text so clipping and hard-coded strings stand out. */
export function pseudoCheckboxGroupText(text: string): string {
  const padding = '~'.repeat(Math.ceil(text.length * 0.3));
  return `[${text.replace(/[aeiou]/gi, '$&$&')}${padding}]`;
}

/** Shortens a label in the middle without splitting a grapheme. */
export function middleTruncateCheckboxLabel(
  label: string,
  limit: number,
): string {
  if (!(limit > 1)) return label;
  const graphemes = [...new Intl.Segmenter().segment(label)].map(
    (item) => item.segment,
  );
  if (graphemes.length <= limit) return label;
  const head = Math.ceil((limit - 1) / 2);
  const tail = limit - 1 - head;
  return `${graphemes.slice(0, head).join('')}…${tail ? graphemes.slice(-tail).join('') : ''}`;
}
