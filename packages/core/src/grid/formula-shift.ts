/**
 * Moves the relative references of a formula, as filling or pasting a formula
 * cell to another cell does. `$A$1` stays put, `A$1` keeps its row, `$A1` its
 * column. A reference moved off the sheet becomes `#REF!`. Text inside string
 * literals is left alone. Pure text work: nothing is parsed or run.
 */
const reference = /(\$?)([A-Za-z]{1,3})(\$?)(\d+)(?![\p{L}\p{N}_$(])/uy;
const lettersToIndex = (letters: string) =>
  [...letters.toUpperCase()].reduce(
    (n, ch) => n * 26 + ch.charCodeAt(0) - 64,
    0,
  );
const indexToLetters = (index: number) => {
  let n = index;
  let out = '';
  while (n > 0) {
    out = String.fromCharCode(65 + ((n - 1) % 26)) + out;
    n = Math.floor((n - 1) / 26);
  }
  return out;
};

export function shiftFormula(
  text: string,
  rows: number,
  columns: number,
): string {
  if (!text.startsWith('=') || (rows === 0 && columns === 0)) return text;
  let out = '';
  let i = 0;
  while (i < text.length) {
    const ch = text[i]!;
    if (ch === '"') {
      let end = i + 1;
      while (end < text.length) {
        if (text[end] === '"') {
          if (text[end + 1] === '"') end += 2;
          else break;
        } else end++;
      }
      out += text.slice(i, end + 1);
      i = end + 1;
      continue;
    }
    const before = text[i - 1];
    if (/[A-Za-z$]/.test(ch) && !(before && /[\p{L}\p{N}_.]/u.test(before))) {
      reference.lastIndex = i;
      const match = reference.exec(text);
      if (match) {
        const [whole, absCol, letters, absRow, digits] = match as unknown as [
          string,
          string,
          string,
          string,
          string,
        ];
        const column = absCol
          ? lettersToIndex(letters)
          : lettersToIndex(letters) + columns;
        const row = absRow ? Number(digits) : Number(digits) + rows;
        out +=
          column < 1 || row < 1
            ? '#REF!'
            : `${absCol}${indexToLetters(column)}${absRow}${row}`;
        i += whole.length;
        continue;
      }
    }
    out += ch;
    i++;
  }
  return out;
}
