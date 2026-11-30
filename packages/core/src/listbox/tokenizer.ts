export interface TokenizeOptions {
  /** Delimiters. A single space (`' '`) stands for any run of whitespace. Default `[',']`. */
  delimiters?: readonly string[];
  /** Honor double quotes (`"a, b"`) and doubled quotes inside quoted text (CSV). Default `true`. */
  quotes?: boolean;
  /** Treat full-width `，、；` like `,` and `;` (CJK keyboards). Default `true`. */
  foldFullWidth?: boolean;
  /** Trim every token and drop empty ones. Default `true`. */
  trim?: boolean;
  /** An IME composition is active: nothing is split. */
  composing?: boolean;
}

export interface TokenizeResult {
  /** Complete tokens, in order. */
  tokens: string[];
  /** The unfinished text after the last delimiter. Empty when `final` was requested. */
  rest: string;
}

const FULL_WIDTH: Readonly<Record<string, string>> = {
  '，': ',',
  '、': ',',
  '；': ';',
};

/**
 * Splits text into tokens. While typing (`final: false`) the text after the last delimiter is
 * returned as `rest` so the caret text stays in the input; on paste or commit (`final: true`)
 * everything becomes tokens.
 */
export function tokenize(
  text: string,
  options: TokenizeOptions = {},
  final = false,
): TokenizeResult {
  if (options.composing) return { tokens: [], rest: text };
  const delimiters = options.delimiters ?? [','];
  const quotes = options.quotes !== false;
  const fold = options.foldFullWidth !== false;
  const trim = options.trim !== false;
  const splitOnWhitespace = delimiters.includes(' ');
  const literal = delimiters.filter((d) => d !== ' ');
  const tokens: string[] = [];
  let current = '';
  let inQuotes = false;
  let wasQuoted = false;
  const push = (): void => {
    const value = trim && !wasQuoted ? current.trim() : current;
    if (value !== '' || wasQuoted) tokens.push(value);
    current = '';
    wasQuoted = false;
  };
  const chars = Array.from(text);
  for (let i = 0; i < chars.length; i++) {
    const raw = chars[i] ?? '';
    const ch = fold ? (FULL_WIDTH[raw] ?? raw) : raw;
    if (quotes && ch === '"') {
      if (inQuotes && chars[i + 1] === '"') {
        current += '"';
        i++;
      } else if (inQuotes) {
        inQuotes = false;
      } else if (current.trim() === '') {
        inQuotes = true;
        wasQuoted = true;
        current = '';
      } else {
        current += ch;
      }
      continue;
    }
    if (!inQuotes) {
      const hit = literal.find(
        (d) => d !== '' && chars.slice(i, i + d.length).join('') === d,
      );
      if (
        hit !== undefined ||
        (hit === undefined && ch !== raw && literal.includes(ch))
      ) {
        push();
        if (hit !== undefined) i += hit.length - 1;
        continue;
      }
      if (splitOnWhitespace && /\s/u.test(ch)) {
        push();
        continue;
      }
    }
    current += raw;
  }
  if (final) {
    push();
    return { tokens, rest: '' };
  }
  return { tokens, rest: inQuotes ? `"${current}` : current };
}
