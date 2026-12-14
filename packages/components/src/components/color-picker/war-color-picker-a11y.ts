import { WarColorPicker } from './war-color-picker.js';
import { features, type SwatchesHost } from './features.js';
import { normalize, type WarColorPickerColor } from './color.js';
import { rgbUnit, srgbToOklab, toLinear, toPolar } from './spaces.js';
import { NAMED } from './named-colors.js';

type Rec = Record<string, unknown>;
type Full = Required<WarColorPickerColor>;
type Axis = 'h' | 's' | 'v' | 'a';
const rec = (host: SwatchesHost) => host as unknown as Rec;
const str = (v: unknown, fallback: string): string =>
  typeof v === 'string' ? v : fallback;
const priv = (host: SwatchesHost) =>
  host as unknown as {
    color: Full;
    input(c: WarColorPickerColor): void;
    commit(before: WarColorPickerColor): void;
    disabled: boolean;
    readonly: boolean;
    alphaEnabled: boolean;
    isOpen: boolean;
  };

/** Default English strings; every user-facing accessibility string is a key here. */
export const A11Y_MESSAGES: Record<string, string> = {
  hue: 'Hue',
  alpha: 'Opacity',
  area: 'Saturation and value',
  saturation: 'Saturation',
  brightness: 'Brightness',
  degrees: '{n} degrees',
  hueText: '{n} degrees hue',
  opacity: '{n}% opacity',
  transparent: 'fully transparent',
  opaque: 'fully opaque',
  areaText: 'Saturation {s}%, brightness {v}%',
  blackNote: 'black, saturation has no effect',
  percent: '{n}%',
  invalidColor: 'Enter a valid color value.',
  mostlyTransparent: 'mostly transparent {name}',
};
const BUNDLES: Record<string, Record<string, string>> = {
  de: {
    hue: 'Farbton',
    alpha: 'Deckkraft',
    area: 'Sättigung und Helligkeit',
    saturation: 'Sättigung',
    brightness: 'Helligkeit',
    degrees: '{n} Grad',
    hueText: '{n} Grad Farbton',
    opacity: '{n} % Deckkraft',
    transparent: 'vollständig transparent',
    opaque: 'vollständig deckend',
    areaText: 'Sättigung {s} %, Helligkeit {v} %',
  },
  fr: {
    hue: 'Teinte',
    alpha: 'Opacité',
    area: 'Saturation et valeur',
    saturation: 'Saturation',
    brightness: 'Luminosité',
    degrees: '{n} degrés',
    hueText: 'teinte {n} degrés',
    opacity: 'opacité {n} %',
    transparent: 'totalement transparent',
    opaque: 'totalement opaque',
    areaText: 'Saturation {s} %, luminosité {v} %',
  },
  ja: {
    hue: '色相',
    alpha: '不透明度',
    area: '彩度と明度',
    saturation: '彩度',
    brightness: '明度',
    degrees: '{n}度',
    hueText: '色相{n}度',
    opacity: '不透明度{n}%',
    transparent: '完全に透明',
    opaque: '完全に不透明',
    areaText: '彩度{s}%、明度{v}%',
  },
  ar: {
    hue: 'التدرج',
    alpha: 'التعتيم',
    area: 'التشبع والسطوع',
    saturation: 'التشبع',
    brightness: 'السطوع',
    degrees: '{n} درجة',
    hueText: 'التدرج {n} درجة',
    opacity: 'التعتيم {n}%',
    transparent: 'شفاف تماما',
    opaque: 'معتم تماما',
    areaText: 'التشبع {s}%، السطوع {v}%',
  },
};
const warned = new WeakMap<object, Set<string>>();
/** Resolves one message: custom bundle, then locale bundle, then English. */
export function message(
  host: SwatchesHost,
  key: string,
  vars: Record<string, string | number> = {},
): string {
  const custom = rec(host).messages as Record<string, string> | undefined;
  const lang = str(rec(host).locale, '').toLowerCase().split('-')[0]!;
  let text = custom?.[key] ?? BUNDLES[lang]?.[key];
  if (text === undefined) {
    text = A11Y_MESSAGES[key] ?? key;
    if (lang && lang !== 'en' && rec(host).devWarnings !== false) {
      const seen = warned.get(host) ?? new Set<string>();
      warned.set(host, seen);
      if (!seen.has(key)) {
        seen.add(key);
        console.warn(`WarColorPicker: missing "${key}" for locale ${lang}.`);
      }
    }
  }
  return text.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));
}

const R = (n: number) => Math.round(n);
/** Alpha as a whole percentage; decimals round half up consistently. */
export const alphaPercent = (a: number) => R(Math.min(1, Math.max(0, a)) * 100);

function slider(host: SwatchesHost, panel: string): HTMLElement | null {
  return (
    host.shadowRoot?.querySelector<HTMLElement>(
      `[data-panel="${panel}"] [role="slider"]`,
    ) ?? null
  );
}
function setLabel(el: HTMLElement, label: string, labelledBy?: string): void {
  const ref = labelledBy ? findLabel(el, labelledBy) : undefined;
  if (ref) {
    el.setAttribute('aria-labelledby', ref);
    el.removeAttribute('aria-label');
  } else {
    el.removeAttribute('aria-labelledby');
    el.setAttribute('aria-label', label);
  }
}
function findLabel(el: HTMLElement, id: string): string | undefined {
  const root = el.getRootNode() as Document | ShadowRoot;
  const doc = el.ownerDocument;
  return root.getElementById?.(id) || doc.getElementById(id) ? id : undefined;
}
const setAttr = (el: Element, name: string, value: string) => {
  if (el.getAttribute(name) !== value) el.setAttribute(name, value);
};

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
const STORE = 'war-color-picker:verbosity';
const memory = new WeakMap<object, string>();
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
const nameOrDescribe = (host: SwatchesHost) =>
  colorName(host) || descriptiveName(host, priv(host).color);
const valueTextFor = (host: SwatchesHost, axis: Axis | 'sv'): string => {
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

/* ---- live announcements (COLO-A08-F11) ---- */
interface Live {
  region?: HTMLElement;
  timer?: ReturnType<typeof setTimeout>;
  pending?: string;
  flip: boolean;
  keyboard: boolean;
}
const lives = new WeakMap<object, Live>();
const L = (host: SwatchesHost): Live => {
  let l = lives.get(host);
  if (!l) lives.set(host, (l = { flip: false, keyboard: false }));
  return l;
};
function speak(host: SwatchesHost, text: string): void {
  const l = L(host);
  if (!l.region) return;
  l.flip = !l.flip;
  // A hidden suffix makes a repeated message count as a change.
  l.region.textContent = l.flip ? text : `${text} `;
  host.event('announce', { message: text });
  (rec(host).onAnnounce as ((m: string) => void) | undefined)?.(text);
}
function changeMessage(host: SwatchesHost): string {
  const level = verbosity(host);
  const value = (host as unknown as { currentValue: string }).currentValue;
  const name = nameOrDescribe(host);
  const base =
    level === 'name' ? name : level === 'value' ? value : `${name}, ${value}`;
  const ref = contrastReport(host).find((e) => e.element === 'value');
  return ref
    ? `${base}, contrast ${ref.ratio} to 1 ${ref.pass ? 'pass' : 'fail'}`
    : base;
}
function schedule(host: SwatchesHost): void {
  if (rec(host).announceChanges === false || verbosity(host) === 'off') return;
  const l = L(host);
  const ms = Number(rec(host).announceDebounceMs ?? 150);
  if (!ms || ms < 0) return speak(host, changeMessage(host));
  if (l.timer) {
    l.pending = changeMessage(host);
    return;
  }
  speak(host, changeMessage(host));
  l.timer = setTimeout(() => {
    l.timer = undefined;
    if (l.pending) speak(host, l.pending);
    l.pending = undefined;
  }, ms);
}
function wireLive(host: SwatchesHost): void {
  const l = L(host);
  if (l.region || !host.shadowRoot) return;
  ensureStyle(host);
  const region = host.ownerDocument.createElement('div');
  region.className = 'sr-live';
  region.setAttribute('aria-live', 'polite');
  region.setAttribute('aria-atomic', 'true');
  host.shadowRoot.append(region);
  l.region = region;
  host.shadowRoot.addEventListener(
    'keydown',
    (event) => {
      if ((event.target as HTMLElement).matches?.('[role="slider"]')) {
        l.keyboard = true;
        setTimeout(() => (l.keyboard = false), 0);
      }
    },
    true,
  );
  host.addEventListener('valueChange', (event) => {
    const d = (event as CustomEvent<{ reason?: string }>).detail;
    if (l.keyboard) return;
    if (d?.reason === 'api' && rec(host).announceProgrammatic === false) return;
    schedule(host);
  });
}
Object.defineProperty(WarColorPicker.prototype, 'announce', {
  value(this: SwatchesHost, text: string) {
    speak(this, String(text));
  },
});
Object.defineProperty(WarColorPicker.prototype, 'setVerbosity', {
  value(this: SwatchesHost, level: string) {
    rec(this).verbosity = level;
    if (rec(this).persistVerbosity === true)
      try {
        this.ownerDocument.defaultView?.localStorage.setItem(STORE, level);
      } catch {
        memory.set(this, level);
      }
    this.requestUpdate();
  },
});

/* ---- accessible text inputs (COLO-A08-F17) ---- */
const textInput = (host: SwatchesHost) =>
  host.shadowRoot?.querySelector<HTMLInputElement>(
    'input[aria-label="Hex color"], input[aria-label="Color value"]',
  ) ?? null;
function inputErrors(host: SwatchesHost): void {
  const r = rec(host);
  const input = textInput(host);
  if (!input || input.getAttribute('aria-invalid') !== 'true') return;
  const id = input.getAttribute('aria-describedby');
  const note = id ? host.shadowRoot?.getElementById(id) : null;
  const custom = (r.errorMessages as Record<string, string> | undefined)
    ?.invalid;
  const text = custom ?? message(host, 'invalidColor');
  if (note && note.textContent !== text) note.textContent = text;
}
function wireInputs(host: SwatchesHost): void {
  const root = host.shadowRoot!;
  let composing = false;
  const check = () => {
    const input = textInput(host);
    if (!input || composing || rec(host).validateOn !== 'input') return;
    const text = input.value.trim();
    const bad =
      text !== '' &&
      !(host as unknown as { parseAny(v: string): unknown }).parseAny(text);
    const was = (host as unknown as { invalid: boolean }).invalid;
    (host as unknown as { invalid: boolean }).invalid = bad;
    if (bad !== was) host.requestUpdate();
    if (bad && !was) {
      host.event('invalidInput', { value: text });
    }
  };
  root.addEventListener('compositionstart', () => (composing = true), true);
  root.addEventListener(
    'compositionend',
    () => {
      composing = false;
      check();
    },
    true,
  );
  root.addEventListener('input', check, true);
  host.addEventListener('invalidInput', (event) =>
    (rec(host).onInvalidInput as ((d: unknown) => void) | undefined)?.(
      (event as CustomEvent).detail,
    ),
  );
}

/* ---- contrast audit (COLO-A08-F20) ---- */
export interface ContrastEntry {
  pair: string;
  foreground: string;
  background: string;
  ratio: number;
  required: number;
  pass: boolean;
  element: string;
}
const luminance = (rgb: number[]) => {
  const [r, g, b] = rgb.map(toLinear) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
/** WCAG 2 contrast ratio of two opaque sRGB colours in 0..1. */
export function wcagRatio(a: number[], b: number[]): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [
    number,
    number,
  ];
  return (hi + 0.05) / (lo + 0.05);
}
const PAIRS: [string, string, string, 'text' | 'ui'][] = [
  ['text on surface', '--war-color-on-surface', '--war-color-surface', 'text'],
  ['border on surface', '--war-color-border', '--war-color-surface', 'ui'],
  [
    'focus outer ring on surface',
    '--war-focus-ring-outer',
    '--war-color-surface',
    'ui',
  ],
];
function token(host: SwatchesHost, name: string): number[] | undefined {
  const raw = host.ownerDocument.defaultView
    ?.getComputedStyle(host)
    .getPropertyValue(name)
    .trim();
  const fallback =
    name === '--war-focus-ring-outer' ? '--war-color-on-surface' : '';
  if (!raw) return fallback ? token(host, fallback) : undefined;
  const c = (
    host as unknown as { parseAny(v: string): Full | undefined }
  ).parseAny(raw);
  return c ? rgbUnit(c) : undefined;
}
/** Measures the chrome token pairs against the minimums of the active contrast mode. */
export function contrastReport(host: SwatchesHost): ContrastEntry[] {
  const high =
    host.getAttribute('data-contrast') === 'high' ||
    rec(host).contrast === 'high';
  const out: ContrastEntry[] = [];
  for (const [pair, fg, bg, kind] of PAIRS) {
    const a = token(host, fg);
    const b = token(host, bg);
    if (!a || !b) continue;
    const required = kind === 'text' ? (high ? 7 : 4.5) : high ? 4.5 : 3;
    const ratio = Math.round(wcagRatio(a, b) * 100) / 100;
    out.push({
      pair,
      foreground: fg,
      background: bg,
      ratio,
      required,
      pass: ratio >= required,
      element: 'war-color-picker',
    });
  }
  const against = rec(host).showContrastAgainst as string | undefined;
  const ref = against
    ? (host as unknown as { parseAny(v: string): Full | undefined }).parseAny(
        against,
      )
    : undefined;
  if (ref) {
    const ratio =
      Math.round(wcagRatio(rgbUnit(priv(host).color), rgbUnit(ref)) * 100) /
      100;
    out.push({
      pair: 'current color on reference',
      foreground: 'value',
      background: String(against),
      ratio,
      required: 3,
      pass: ratio >= 3,
      element: 'value',
    });
  }
  return out;
}
const lastAudit = new WeakMap<object, string>();
function runAudit(host: SwatchesHost): void {
  if (rec(host).auditContrast !== true) return;
  const report = contrastReport(host);
  if (!report.length) return;
  const key = JSON.stringify(report);
  if (lastAudit.get(host) === key) return;
  lastAudit.set(host, key);
  host.event('contrastAudit', { report });
  (rec(host).onContrastAudit as ((r: ContrastEntry[]) => void) | undefined)?.(
    report,
  );
}

/* ---- area as a two-axis control (COLO-A08-F03) ---- */
function areaSliders(host: SwatchesHost, c: Full): void {
  const area = host.shadowRoot?.querySelector<HTMLElement>(
    '[data-panel="area"] .area[role="slider"]',
  );
  if (!area) return;
  const split = rec(host).areaMode === 'split';
  const label = str(rec(host).areaLabel, message(host, 'area'));
  setAttr(area, 'aria-valuemin', '0');
  setAttr(area, 'aria-valuemax', '100');
  setAttr(area, 'aria-valuenow', String(R(c.s)));
  area.removeAttribute('aria-orientation');
  const section = area.parentElement!;
  let second = section.querySelector<HTMLElement>('.split-v');
  if (!split) {
    second?.remove();
    setLabel(area, label);
    setAttr(area, 'aria-valuetext', valueTextFor(host, 'sv'));
    area.removeAttribute('data-axis');
    return;
  }
  if (!second) {
    second = host.ownerDocument.createElement('div');
    second.className = 'split-v';
    second.setAttribute('role', 'slider');
    second.dataset.axis = 'v';
    second.setAttribute('aria-valuemin', '0');
    second.setAttribute('aria-valuemax', '100');
    second.setAttribute('aria-orientation', 'vertical');
    second.tabIndex = 0;
    section.append(second);
    ensureStyle(host);
  }
  area.dataset.axis = 's';
  setAttr(area, 'aria-label', message(host, 'saturation'));
  setAttr(area, 'aria-valuetext', message(host, 'percent', { n: R(c.s) }));
  setAttr(second, 'aria-label', message(host, 'brightness'));
  setAttr(second, 'aria-valuenow', String(R(c.v)));
  setAttr(second, 'aria-valuetext', message(host, 'percent', { n: R(c.v) }));
}
function ensureStyle(host: SwatchesHost): void {
  const root = host.shadowRoot!;
  if (root.querySelector('style[data-a11y]')) return;
  const style = host.ownerDocument.createElement('style');
  style.dataset.a11y = '';
  style.textContent =
    '.split-v{position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%)}' +
    '.split-v:focus-visible{clip-path:none;inline-size:24px;block-size:24px;outline:2px solid var(--war-color-on-surface)}' +
    '.sr-live{position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}';
  root.append(style);
}

/* ---- keyboard model (COLO-A08-F04, F05) ---- */
const KEYS = [
  'ArrowRight',
  'ArrowLeft',
  'ArrowUp',
  'ArrowDown',
  'Home',
  'End',
  'PageUp',
  'PageDown',
];
const round6 = (n: number) => Math.round(n * 1e6) / 1e6;
const RANGE: Record<Axis, number> = { h: 360, s: 100, v: 100, a: 1 };
const perAxis = (host: SwatchesHost, prop: string, axis: Axis) =>
  (rec(host)[prop] as Partial<Record<Axis, number>> | undefined)?.[axis];
const pos = (n: unknown): number | undefined =>
  typeof n === 'number' && Number.isFinite(n) && n > 0 ? n : undefined;
const AXIS_OF: Record<string, Axis> = {
  hue: 'h',
  alpha: 'a',
  value: 'v',
};
/** Channel moved by a key on one slider, or undefined when the key is not handled. */
function axisFor(
  host: SwatchesHost,
  target: HTMLElement,
  key: string,
): Axis | undefined {
  const panel = target.closest<HTMLElement>('[data-panel]')?.dataset.panel;
  if (!panel || target.dataset.surface) return undefined;
  if (panel !== 'area') return AXIS_OF[panel];
  if (target.dataset.axis) return target.dataset.axis as Axis;
  if (key === 'ArrowUp' || key === 'ArrowDown' || key.startsWith('Page'))
    return 'v';
  if (key === 'Home' || key === 'End')
    return rec(host).homeEndAxisInArea === 'brightness' ? 'v' : 's';
  return 's';
}
function onKey(host: SwatchesHost, event: KeyboardEvent): void {
  const target = event.target as HTMLElement;
  if (!KEYS.includes(event.key) || !target.matches?.('[role="slider"]')) return;
  const h = priv(host);
  if (h.disabled || h.readonly) return;
  const corner =
    (event.ctrlKey || event.metaKey) &&
    rec(host).areaCornerKeys === true &&
    (event.key === 'Home' || event.key === 'End') &&
    target.closest('[data-panel="area"]') &&
    !target.dataset.surface;
  if ((event.ctrlKey || event.metaKey) && !corner) return;
  const axis = corner ? 's' : axisFor(host, target, event.key);
  if (!axis) return;
  event.preventDefault();
  event.stopPropagation();
  const before = { ...h.color };
  const next = { ...h.color };
  const page = event.key.startsWith('Page');
  const base =
    perAxis(host, 'keyboardStepPerAxis', axis) ??
    pos(axis === 'a' ? rec(host).alphaStep : rec(host).keyboardStep) ??
    (axis === 'a' ? 0.01 : 1);
  const max = RANGE[axis];
  let amount = base;
  if (page) {
    const pct =
      perAxis(host, 'pageStepPerAxis', axis) ?? pos(rec(host).pageStep);
    amount =
      pct !== undefined
        ? pct / (axis === 'a' ? 100 : 1)
        : axis === 'a'
          ? base * 10
          : (pos(rec(host).largeStep) ?? 10);
  } else if (event.shiftKey) {
    const mult = pos(rec(host).shiftStepMultiplier);
    amount = mult
      ? base * mult
      : axis === 'a'
        ? base * 10
        : (pos(rec(host).largeStep) ?? 10);
  } else if (event.altKey && pos(rec(host).fineStep)) {
    amount = (rec(host).fineStep as number) / (axis === 'a' ? 100 : 1);
  }
  const dir =
    event.key === 'ArrowRight' ||
    event.key === 'ArrowUp' ||
    event.key === 'PageUp'
      ? 1
      : -1;
  const wrap = axis === 'h' && rec(host).wrapHue === true;
  const fit = (n: number) =>
    wrap ? ((n % max) + max) % max : Math.min(max, Math.max(0, n));
  if (corner) {
    next.s = event.key === 'Home' ? 0 : 100;
    next.v = event.key === 'Home' ? 100 : 0;
  } else if (event.key === 'Home') next[axis] = 0;
  else if (event.key === 'End') next[axis] = max;
  else next[axis] = fit(round6(h.color[axis] + dir * amount));
  if (axis === 'h' && event.key === 'End') next.h = 360;
  const changed = (['h', 's', 'v', 'a'] as Axis[]).some(
    (k) => round6(normalize(next)[k]) !== round6(before[k]),
  );
  if (!changed) return;
  h.input(next);
  h.commit(before);
  const detail = {
    key: event.key,
    axis,
    step: amount,
    before,
    after: { ...h.color },
  };
  host.event('keyStep', detail);
  (rec(host).onKeyStep as ((d: unknown) => void) | undefined)?.(detail);
}
const wired = new WeakSet<object>();
function wire(host: SwatchesHost): void {
  if (wired.has(host) || !host.shadowRoot) return;
  wired.add(host);
  host.shadowRoot.addEventListener(
    'keydown',
    (event) => onKey(host, event as KeyboardEvent),
    true,
  );
}

function after(host: SwatchesHost): void {
  const h = priv(host);
  wireLive(host);
  wire(host);
  runAudit(host);
  if (!inputsWired.has(host) && host.shadowRoot) {
    inputsWired.add(host);
    wireInputs(host);
  }
  inputErrors(host);
  const hue = slider(host, 'hue');
  if (hue) {
    setLabel(
      hue,
      str(rec(host).hueLabel, message(host, 'hue')),
      rec(host).ariaLabelledBy as string | undefined,
    );
    setAttr(hue, 'aria-valuenow', String(R(h.color.h)));
    setAttr(hue, 'aria-valuemin', '0');
    setAttr(hue, 'aria-valuemax', '360');
    setAttr(hue, 'aria-orientation', String(rec(host).sliderOrientation));
  }
  const alpha = slider(host, 'alpha');
  if (alpha) {
    setLabel(alpha, str(rec(host).alphaLabel, message(host, 'alpha')));
    setAttr(alpha, 'aria-valuemin', '0');
    setAttr(alpha, 'aria-valuemax', '100');
    setAttr(alpha, 'aria-valuenow', String(alphaPercent(h.color.a)));
    setAttr(alpha, 'aria-valuetext', alphaText(host, h.color.a));
  }
  if (hue) {
    const text = valueTextFor(host, 'h');
    if (
      rec(host).colorNameMode ||
      rec(host).valueTextFormat ||
      rec(host).verbosity !== undefined
    )
      setAttr(hue, 'aria-valuetext', text);
  }
  areaSliders(host, h.color);
  const locale = str(rec(host).locale, '');
  const seen = locales.get(host);
  locales.set(host, locale);
  if (seen !== undefined && seen !== locale) {
    const detail = { locale, previous: seen };
    host.event('localeChange', detail);
    (rec(host).onLocaleChange as ((d: unknown) => void) | undefined)?.(detail);
  }
}
const inputsWired = new WeakSet<object>();
const locales = new WeakMap<object, string>();

const AXIS_PROPS = [
  'hueLabel',
  'ariaLabelledBy',
  'alphaLabel',
  'formatAlphaText',
  'areaMode',
  'areaLabel',
  'colorNameMode',
  'valueTextFormat',
  'valueTextOrder',
  'colorNamer',
  'keyboardStepPerAxis',
  'fineStep',
  'wrapHue',
  'onKeyStep',
  'pageStepPerAxis',
  'homeEndAxisInArea',
  'areaCornerKeys',
  'onLocaleChange',
  'auditContrast',
  'onContrastAudit',
  'showContrastAgainst',
  'validateOn',
  'errorMessages',
  'onInvalidInput',
  'announceChanges',
  'announceDebounceMs',
  'onAnnounce',
  'announceProgrammatic',
  'verbosity',
  'persistVerbosity',
  'messages',
  'locale',
] as const;
for (const name of AXIS_PROPS)
  WarColorPicker.createProperty(name, { attribute: false });
Object.defineProperty(WarColorPicker.prototype, 'getAxisElement', {
  value(this: SwatchesHost, axis: string) {
    return (
      this.shadowRoot?.querySelector<HTMLElement>(
        `[data-panel="${axis}"] [role="slider"]`,
      ) ?? null
    );
  },
});
Object.defineProperty(WarColorPicker.prototype, 'runContrastAudit', {
  value(this: SwatchesHost) {
    return contrastReport(this);
  },
});
Object.defineProperty(WarColorPicker.prototype, 'getColorName', {
  value(this: SwatchesHost) {
    return colorName(this);
  },
});
features.after.push(after);
export { normalize, type Axis };
