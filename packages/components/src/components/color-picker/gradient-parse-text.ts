export /* ---------- parsing ---------- */
function splitTop(
  text: string,
  base: number,
): { text: string; offset: number }[] {
  const parts: { text: string; offset: number }[] = [];
  let depth = 0,
    start = 0;
  for (let i = 0; i <= text.length; i++) {
    const ch = text[i];
    if (ch === '(') depth++;
    else if (ch === ')') depth--;
    if ((ch === ',' && depth === 0) || i === text.length) {
      const raw = text.slice(start, i);
      const lead = raw.length - raw.trimStart().length;
      parts.push({ text: raw.trim(), offset: base + start + lead });
      start = i + 1;
    }
  }
  return parts;
}

export const words = (text: string, base: number) => {
  const out: { text: string; offset: number }[] = [];
  let depth = 0,
    start = -1;
  for (let i = 0; i <= text.length; i++) {
    const ch = text[i];
    const space = ch === undefined || (/\s/.test(ch) && depth === 0);
    if (!space && start < 0) start = i;
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (space && start >= 0) {
      out.push({ text: text.slice(start, i), offset: base + start });
      start = -1;
    }
  }
  return out;
};

export const LENGTH = /^([+-]?(?:\d+\.?\d*|\.\d+))(%|px|deg|turn|grad|rad)?$/i;

export const toDeg = (n: number, unit: string) =>
  unit === 'turn'
    ? n * 360
    : unit === 'grad'
      ? n * 0.9
      : unit === 'rad'
        ? (n * 180) / Math.PI
        : n;

export const fail = (message: string, offset: number) =>
  ({ ok: false, message, offset }) as const;
