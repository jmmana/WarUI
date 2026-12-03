/** Code points of the digit zero of the most common decimal numbering systems. */
const zeros = [
  0x0660, 0x06f0, 0x07c0, 0x0966, 0x09e6, 0x0a66, 0x0ae6, 0x0b66, 0x0be6,
  0x0c66, 0x0ce6, 0x0d66, 0x0e50, 0x0ed0, 0x0f20, 0x1040, 0x17e0, 0x1810,
  0xff10,
];

/**
 * Converts decimal digits of other numbering systems (Arabic-Indic,
 * Devanagari, fullwidth, ...) to ASCII digits, so mixed input can be parsed.
 * Other characters are left untouched.
 */
export function normalizeDigits(text: string): string {
  return text.replace(/\p{Nd}/gu, (char) => {
    const code = char.codePointAt(0) ?? 0;
    for (const zero of zeros) {
      if (code >= zero && code < zero + 10) return String(code - zero);
    }
    return char;
  });
}
