/** ARGB text of a colour parsed to channels; the sheet format uses 8 hex digits. */
export const formatArgb = (r: number, g: number, b: number): string =>
  'FF' +
  [r, g, b]
    .map((x) => Math.round(x).toString(16).toUpperCase().padStart(2, '0'))
    .join('');
