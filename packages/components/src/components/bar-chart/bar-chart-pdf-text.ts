/** Text metrics and string helpers of the `war-bar-chart` PDF writer. */
/** Helvetica widths of WinAnsi 32..126 in 1/1000 em. */
const HELVETICA_WIDTHS = [
  278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278,
  278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584,
  584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556,
  833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278,
  278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222,
  500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500,
  500, 334, 260, 334, 584,
];

/** Width of text in points for Helvetica at a size. */
export function computeTextWidth(text: string, size: number): number {
  let total = 0;
  for (const char of text) {
    const code = char.charCodeAt(0);
    total += code >= 32 && code <= 126 ? HELVETICA_WIDTHS[code - 32]! : 556;
  }
  return (total * size) / 1000;
}

/** Text a standard Helvetica font can show; other characters become `?`. */
export function computeWinAnsi(text: string): string {
  let out = '';
  for (const char of text) {
    const code = char.codePointAt(0)!;
    out +=
      code < 256 && code >= 32
        ? char
        : code === 0x2026
          ? '...'
          : code === 0x2013 || code === 0x2212
            ? '-'
            : code === 9
              ? ' '
              : '?';
  }
  return out;
}

/** Escapes text for a PDF string literal. */
export const computeEscapePdfText = (text: string) =>
  computeWinAnsi(text)
    .replaceAll('\\', '\\\\')
    .replaceAll('(', '\\(')
    .replaceAll(')', '\\)');

/** Formats a number with at most three decimals. */
export const formatNumber = (value: number) =>
  (Math.round(value * 1000) / 1000).toString();

/** Bytes of a string whose characters are all below 256. */
export function computeLatin1(text: string): Uint8Array {
  const out = new Uint8Array(text.length);
  for (let i = 0; i < text.length; i++) out[i] = text.charCodeAt(i) & 255;
  return out;
}
