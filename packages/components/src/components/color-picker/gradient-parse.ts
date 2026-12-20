import { normalize } from './color.js';
import { type ParseColor, type RawStop, type RawHint, type ParseFail, parseConfigArgument } from './gradient-parse-config.js';
import { fail, LENGTH, words, splitTop } from './gradient-parse-text.js';
import type { WarColorPickerGradientStop, WarColorPickerGradient, WarColorPickerGradientParse, WarColorPickerGradientType } from './gradient-types.js';
import { makeStop, defaultGradient } from './gradient-model.js';

/** Reads the colour stops and hints from the remaining arguments. */
function parseStopArguments(
  args: { text: string; offset: number }[],
  parseColor: ParseColor,
): { raw: RawStop[]; rawHints: RawHint[] } | ParseFail {
  const raw: RawStop[] = [];
  const rawHints: RawHint[] = [];
  for (const arg of args) {
    if (/\b(calc|var|env)\(/i.test(arg.text))
      return fail('calc(), var() and env() are not supported', arg.offset);
    const only = LENGTH.exec(arg.text);
    if (only) {
      if (raw.length === 0)
        return fail('A hint needs a stop before it', arg.offset);
      rawHints.push({
        n: Number(only[1]),
        unit: only[2] ?? '',
        after: raw.length - 1,
      });
      continue;
    }
    const w = words(arg.text, arg.offset);
    const positions: { n: number; unit: string }[] = [];
    while (w.length > 1 && positions.length < 2) {
      const l = LENGTH.exec(w[w.length - 1]!.text);
      if (!l) break;
      positions.unshift({ n: Number(l[1]), unit: (l[2] ?? '').toLowerCase() });
      w.pop();
    }
    const colorText = arg.text.slice(
      0,
      w.length
        ? w[w.length - 1]!.offset + w[w.length - 1]!.text.length - arg.offset
        : 0,
    );
    const color = parseColor(colorText);
    if (!color) return fail(`Invalid color "${colorText}"`, arg.offset);
    raw.push({ color: normalize(color), positions });
  }
  return { raw, rawHints };
}


/** Converts a parsed position to the model unit (percent or px). */
function convertPosition(p: { n: number; unit: string }): number {
  return p.unit === 'deg'
    ? p.n / 3.6
    : p.unit === 'turn'
      ? p.n * 100
      : p.unit === 'grad'
        ? p.n / 4
        : p.n;
}


/** Spreads the stops without a position evenly between their neighbours. */
function fillStopPositions(stops: WarColorPickerGradientStop[]): void {
  let run = stops[0]!.end ?? stops[0]!.position;
  for (let i = 1; i < stops.length; i++) {
    const s = stops[i]!;
    if (!Number.isNaN(s.position)) {
      if (s.position < run) s.position = run;
      if (s.end !== undefined && s.end < s.position) s.end = s.position;
      run = s.end ?? s.position;
      continue;
    }
    let j = i;
    while (Number.isNaN(stops[j]!.position)) j++;
    const from = run,
      to = stops[j]!.position < from ? from : stops[j]!.position;
    for (let k = i; k < j; k++)
      stops[k]!.position = from + ((to - from) * (k - i + 1)) / (j - i + 1);
    i = j - 1;
  }
}


/** Builds the stops and hints of the model from the raw parsed values. */
function applyRawStops(
  g: WarColorPickerGradient,
  raw: RawStop[],
  rawHints: RawHint[],
): void {
  const stops: WarColorPickerGradientStop[] = raw.map((r) =>
    makeStop(r.color, NaN, {
      ...(r.positions[1] ? { end: convertPosition(r.positions[1]) } : {}),
    }),
  );
  raw.forEach((r, i) => {
    if (r.positions[0]) stops[i]!.position = convertPosition(r.positions[0]);
  });
  const lastIndex = stops.length - 1;
  if (Number.isNaN(stops[0]!.position)) stops[0]!.position = 0;
  if (Number.isNaN(stops[lastIndex]!.position))
    stops[lastIndex]!.position =
      g.unit === 'px' ? Math.max(stops[0]!.position, 100) : 100;
  fillStopPositions(stops);
  g.stops = stops;
  g.hints = stops.slice(1).map(() => undefined);
  for (const h of rawHints) g.hints[h.after] = convertPosition(h);
}


/** Resolves the single position unit (percent or px) of the raw stops. */
function resolvePositionUnit(
  raw: RawStop[],
  rawHints: RawHint[],
): 'px' | '%' | undefined {
  const units = new Set(
    [...raw.flatMap((r) => r.positions), ...rawHints].map((p) =>
      p.unit === '' && p.n === 0 ? '%' : p.unit,
    ),
  );
  units.delete('');
  const kinds = new Set([...units].map((u) => (u === 'px' ? 'px' : '%')));
  if (kinds.size > 1) return undefined;
  return kinds.has('px') ? 'px' : '%';
}


/** Locates the gradient function and its closing parenthesis. */
function scanGradientHead(input: string) {
  const text = input.trim();
  const lead = input.indexOf(text);
  const m =
    /^(?:-(?:webkit|moz|o|ms)-)?(repeating-)?(linear|radial|conic)-gradient\(/i.exec(
      text,
    );
  if (!m) return fail('Not a CSS gradient', lead);
  let depth = 1,
    close = -1;
  for (let i = m[0].length; i < text.length; i++) {
    if (text[i] === '(') depth++;
    else if (text[i] === ')' && --depth === 0) {
      close = i;
      break;
    }
  }
  if (close < 0) return fail('Unclosed parenthesis', lead + text.length);
  return { text, lead, m, close };
}


/** Parses a CSS gradient string; the first layer of a multi-layer value is used. */
export function parseGradient(
  input: string,
  parseColor: ParseColor,
): WarColorPickerGradientParse {
  const head = scanGradientHead(input);
  if ('ok' in head) return head;
  const { text, lead, m, close } = head;
  const type = m[2]!.toLowerCase() as WarColorPickerGradientType;
  const rest = text.slice(close + 1).trim();
  let layers = 1;
  if (rest) {
    if (!rest.startsWith(','))
      return fail('Unexpected text after the gradient', lead + close + 1);
    layers = splitTop(text, lead).length;
  }
  const args = splitTop(text.slice(m[0].length, close), lead + m[0].length);
  const g = defaultGradient({ h: 0, s: 0, v: 0 }, { h: 0, s: 0, v: 0 });
  g.type = type;
  g.repeating = Boolean(m[1]);
  g.stops = [];
  g.hints = [];
  if (type === 'linear') g.angle = 180;
  const first = args[0]!;
  if (/^(?:[-+.\d]|to\b|in\b|from\b|at\b|circle\b|ellipse\b|closest-|farthest-)/i.test(first.text)) {
    const failure = parseConfigArgument(g, type, first);
    if (failure) return failure;
    args.shift();
  }
  if (args.length < 2)
    return fail('A gradient needs at least two color stops', first.offset);
  const parsed = parseStopArguments(args, parseColor);
  if ('ok' in parsed) return parsed;
  if (parsed.raw.length < 2)
    return fail('A gradient needs at least two color stops', first.offset);
  const unit = resolvePositionUnit(parsed.raw, parsed.rawHints);
  if (!unit) return fail('Mixed position units are not supported', first.offset);
  g.unit = unit;
  applyRawStops(g, parsed.raw, parsed.rawHints);
  return { ok: true, gradient: g, layers };
}
