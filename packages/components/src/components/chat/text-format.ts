/** `rtl` or `ltr` from the first strong character, or null while there is none yet. */
export function detectDirection(text: string): 'ltr' | 'rtl' | null {
  for (const ch of text) {
    if (/[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufeff]/.test(ch)) return 'rtl';
    if (/\p{L}/u.test(ch)) return 'ltr';
  }
  return null;
}


/** Formats a value as indented JSON text; never throws, handles cycles and huge values. */
export function formatJson(
  value: unknown,
  max = 20_000,
): { text: string; truncated: boolean } {
  let text: string;
  if (typeof value === 'string') text = value;
  else {
    const seen = new WeakSet<object>();
    try {
      text =
        JSON.stringify(
          value,
          (_k, v: unknown) => {
            if (typeof v === 'object' && v !== null) {
              if (seen.has(v)) return '[circular]';
              seen.add(v);
            }
            return typeof v === 'bigint' ? v.toString() : v;
          },
          2,
        ) ?? String(value);
    } catch {
      text = String(value);
    }
  }
  return text.length > max
    ? { text: text.slice(0, max), truncated: true }
    : { text, truncated: false };
}
