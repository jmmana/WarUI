import type { SwatchesHost } from './features.js';
import { srgbToOklab, rgbUnit, toPolar } from './spaces.js';
import { NAMED } from './named-colors.js';
import { alphaPercent, message, A11Y_MESSAGES, R, warned } from './war-color-picker-a11y-messages.js';
import { rec, type Full, priv, type Axis } from './war-color-picker-a11y-internals.js';

/** Text of the alpha slider: percentage with the word opacity, with the 0 and 100 cases. */
export function alphaText(host: SwatchesHost, a: number): string {
  const p = alphaPercent(a);
  const custom = rec(host).formatAlphaText;
  if (typeof custom === 'function') {
    try {
      const out = (custom as (p: number, a: number) => string)(p, a);
      if (out) return String(out);
    } catch {
      /* falls back to the built-in text */
    }
  }
  return p === 0
    ? message(host, 'transparent')
    : p === 100
      ? message(host, 'opaque')
      : message(host, 'opacity', { n: p });
}


/* ---- naming (COLO-A08-F06): OKLCH lightness, chroma and hue family ---- */
// Hue family upper bounds in OKLCH degrees; thresholds are inclusive on the lower side.
const FAMILIES: [number, string][] = [
  [12, 'pink'],
  [45, 'red'],
  [75, 'orange'],
  [105, 'yellow'],
  [165, 'green'],
  [200, 'teal'],
  [235, 'cyan'],
  [285, 'blue'],
  [325, 'purple'],
  [350, 'magenta'],
  [360, 'pink'],
];

const WORDS: Record<string, string> = {
  black: 'black',
  white: 'white',
  gray: 'gray',
  'dark gray': 'dark gray',
  'light gray': 'light gray',
  'very dark': 'very dark',
  dark: 'dark',
  light: 'light',
  'very light': 'very light',
  muted: 'muted',
  vivid: 'vivid',
  brown: 'brown',
};

for (const [, f] of FAMILIES) WORDS[f] = f;

for (const key of Object.keys(WORDS)) A11Y_MESSAGES[`n.${key}`] = WORDS[key]!;

const word = (host: SwatchesHost, key: string) => message(host, `n.${key}`);

/** Deterministic descriptive name of a colour, alpha ignored. */
export function descriptiveName(host: SwatchesHost, c: Full): string {
  const [l, a, b] = srgbToOklab(
    rgbUnit(c).map((n) => Math.min(1, Math.max(0, n))),
  );
  const [chroma, hue] = toPolar(a, b);
  if (c.v === 0 || l < 0.15) return word(host, 'black');
  if (chroma < 0.03) {
    if (l > 0.96) return word(host, 'white');
    return word(host, l < 0.4 ? 'dark gray' : l < 0.75 ? 'gray' : 'light gray');
  }
  const h = Number.isNaN(hue) ? 0 : hue;
  let family = FAMILIES.find(([max]) => h < max)![1];
  const dark = l < 0.55;
  if (family === 'orange' && dark) family = 'brown';
  const tone =
    l < 0.3
      ? 'very dark'
      : l < 0.45
        ? 'dark'
        : l > 0.88
          ? 'very light'
          : l > 0.75
            ? 'light'
            : '';
  const sat = chroma < 0.07 ? 'muted' : chroma > 0.2 ? 'vivid' : '';
  return [tone, sat, family]
    .filter(Boolean)
    .map((k) => word(host, k))
    .join(' ');
}

const nearestNamed = (c: Full): string => {
  const target = srgbToOklab(rgbUnit(c));
  let best = '';
  let bestD = Infinity;
  for (const [name, hex] of NAMED) {
    const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    const o = srgbToOklab(rgb);
    const d =
      (o[0] - target[0]) ** 2 +
      (o[1] - target[1]) ** 2 +
      (o[2] - target[2]) ** 2;
    if (d < bestD) {
      bestD = d;
      best = name;
    }
  }
  return best;
};

/** Name of the current colour per colorNameMode, custom colorNamer first (never throws). */
export function colorName(host: SwatchesHost, color?: Full): string {
  const c = color ?? priv(host).color;
  const mode = (rec(host).colorNameMode as string | undefined) ?? 'off';
  const namer = rec(host).colorNamer;
  if (typeof namer === 'function') {
    try {
      const out = (namer as (c: Full, ctx: Record<string, unknown>) => unknown)(
        c,
        { locale: rec(host).locale, axis: 'color' },
      );
      if (typeof out === 'string' && out.trim()) return out;
    } catch {
      /* built-in name below */
    }
  }
  if (mode === 'off' && !namer) return '';
  const base =
    mode === 'nearest-named' ? nearestNamed(c) : descriptiveName(host, c);
  return c.a < 0.5 ? message(host, 'mostlyTransparent', { name: base }) : base;
}

const rawValueText = (host: SwatchesHost, axis: Axis | 'sv'): string => {
  const c = priv(host).color;
  const name = colorName(host);
  let value: string;
  if (axis === 'h') value = message(host, 'hueText', { n: R(c.h) });
  else if (axis === 'a') value = alphaText(host, c.a);
  else if (axis === 'v') value = message(host, 'percent', { n: R(c.v) });
  else
    value =
      c.v === 0
        ? `${message(host, 'blackNote')}`
        : message(host, 'areaText', { s: R(c.s), v: R(c.v) });
  const fmt = rec(host).valueTextFormat;
  if (typeof fmt === 'function')
    try {
      const out = (fmt as (ctx: Record<string, unknown>) => string)({
        axis,
        value,
        name,
        color: c,
      });
      if (out) return out;
    } catch {
      /* default format below */
    }
  if (typeof fmt === 'string')
    return fmt.replace(/\{(\w+)\}/g, (_, k: string) =>
      k === 'value' ? value : k === 'name' ? name : k === 'axis' ? axis : '',
    );
  if (!name || axis === 'a') return value;
  return rec(host).valueTextOrder === 'name-first'
    ? `${name}, ${value}`
    : `${value}, ${name}`;
};


/* ---- verbosity (COLO-A08-F12) ---- */
const LEVELS = ['off', 'name', 'value', 'full'];

export const STORE = 'war-color-picker:verbosity';

export const memory = new WeakMap<object, string>();

/** Current verbosity; invalid values fall back to full with a development warning. */
export function verbosity(host: SwatchesHost): string {
  const r = rec(host);
  let level = r.verbosity as string | undefined;
  if (level === undefined && r.persistVerbosity === true) {
    try {
      level =
        host.ownerDocument.defaultView?.localStorage.getItem(STORE) ??
        undefined;
    } catch {
      level = memory.get(host);
    }
  }
  if (level === undefined) return 'value';
  if (!LEVELS.includes(level)) {
    if (r.devWarnings !== false && !warned.get(host)?.has('verbosity')) {
      const seen = warned.get(host) ?? new Set<string>();
      warned.set(host, seen.add('verbosity'));
      console.warn(`WarColorPicker: unknown verbosity "${level}"; using full.`);
    }
    return 'full';
  }
  return level;
}

export const nameOrDescribe = (host: SwatchesHost) =>
  colorName(host) || descriptiveName(host, priv(host).color);

export const valueTextFor = (host: SwatchesHost, axis: Axis | 'sv'): string => {
  const raw = rawValueText(host, axis);
  const r = rec(host);
  if (r.verbosity === undefined && r.persistVerbosity !== true) return raw;
  const level = verbosity(host);
  const c = priv(host).color;
  const bare =
    axis === 'sv' ? `${R(c.s)}` : `${R(axis === 'a' ? c.a * 100 : c[axis])}`;
  return level === 'off'
    ? bare
    : level === 'name'
      ? nameOrDescribe(host)
      : level === 'value'
        ? raw
        : `${raw}, ${nameOrDescribe(host)}`;
};
