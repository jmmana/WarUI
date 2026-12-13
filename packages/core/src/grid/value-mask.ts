/** Applies a pattern mask: 9 = digit, A = letter, * = any; other characters are literals. */
export function applyGridValueMask(
  raw: string,
  mask: string,
): { text: string; complete: boolean } {
  let out = '';
  let i = 0;
  const chars = [...raw];
  for (const m of mask) {
    if (m === '9' || m === 'A' || m === '*') {
      while (
        i < chars.length &&
        !(m === '9' ? /\d/ : m === 'A' ? /[a-z]/i : /./).test(chars[i] ?? '')
      )
        i++;
      if (i >= chars.length) return { text: out, complete: false };
      out += chars[i++];
    } else {
      if (i >= chars.length && out === '')
        return { text: out, complete: false };
      out += m;
      if (chars[i] === m) i++;
    }
  }
  return { text: out, complete: true };
}
