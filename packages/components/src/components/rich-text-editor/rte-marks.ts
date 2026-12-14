/** Inline mark configuration: keymap resolution, shortcut labels and HTML tag choices. */

/** True for a CSS value that cannot smuggle other declarations, URLs or script. */
export function isSafeCssValue(value: unknown): boolean {
  if (value === '' || value === undefined) return true;
  if (typeof value !== 'string' || value.length > 200) return false;
  return !/[;{}<>\\]|url\s*\(|expression\s*\(|javascript:|@import|\/\*/i.test(
    value,
  );
}

export interface RichTextPaletteEntry {
  /** Accessible name of the entry. */
  name: string;
  /** CSS color value. */
  color: string;
}
export const richTextDefaultHighlightPalette: readonly RichTextPaletteEntry[] =
  [
    { name: 'Marker', color: 'Mark' },
    { name: 'Selection', color: 'Highlight' },
    { name: 'Accent', color: 'AccentColor' },
    { name: 'Link', color: 'LinkText' },
  ];

export type RichTextPlatform = 'mac' | 'windows' | 'linux';

/** Default shortcut per command. `Mod` is Cmd on macOS and Ctrl elsewhere. */
export const richTextDefaultKeymap: Readonly<Record<string, string>> = {
  bold: 'Mod-b',
  italic: 'Mod-i',
  underline: 'Mod-u',
  strike: 'Mod-Shift-x',
  code: 'Mod-e',
  subscript: 'Mod-,',
  superscript: 'Mod-.',
  clearFormatting: 'Mod-\\',
};

/** Detects the platform from the browser, defaulting to Windows. */
export function detectPlatform(): RichTextPlatform {
  const nav = typeof navigator === 'undefined' ? undefined : navigator;
  const p = `${nav?.platform ?? ''} ${nav?.userAgent ?? ''}`;
  if (/mac|iphone|ipad/i.test(p)) return 'mac';
  if (/linux|x11/i.test(p)) return 'linux';
  return 'windows';
}

interface ParsedBinding {
  mod: boolean;
  ctrl: boolean;
  alt: boolean;
  shift: boolean;
  key: string;
}
export function parseBinding(binding: string): ParsedBinding {
  const parts = binding.split(/-(?=.)/);
  const key = (parts.pop() ?? '').toLowerCase();
  const has = (n: string): boolean =>
    parts.some((p) => p.toLowerCase() === n.toLowerCase());
  return {
    mod: has('Mod'),
    ctrl: has('Ctrl'),
    alt: has('Alt'),
    shift: has('Shift'),
    key,
  };
}

/** True when the keyboard event triggers the binding on the platform. */
export function bindingMatches(
  event: Pick<
    KeyboardEvent,
    'key' | 'code' | 'ctrlKey' | 'metaKey' | 'altKey' | 'shiftKey'
  >,
  binding: string,
  platform: RichTextPlatform,
): boolean {
  const b = parseBinding(binding);
  const mac = platform === 'mac';
  const wantCtrl = b.ctrl || (b.mod && !mac);
  const wantMeta = b.mod && mac;
  if (event.ctrlKey !== wantCtrl || event.metaKey !== wantMeta) return false;
  if (event.altKey !== b.alt) return false;
  const k = event.key.toLowerCase();
  // Shift changes the produced character, so compare it only for letters.
  if (b.key.length === 1 && /[a-z0-9]/.test(b.key))
    return k === b.key && event.shiftKey === b.shift;
  return k === b.key && event.shiftKey === b.shift;
}

/** The value of `aria-keyshortcuts` for a binding, for example `Control+Shift+X`. */
export function ariaShortcut(
  binding: string,
  platform: RichTextPlatform,
): string {
  const b = parseBinding(binding);
  const out: string[] = [];
  if (b.ctrl || (b.mod && platform !== 'mac')) out.push('Control');
  if (b.mod && platform === 'mac') out.push('Meta');
  if (b.alt) out.push('Alt');
  if (b.shift) out.push('Shift');
  out.push(b.key.length === 1 ? b.key.toUpperCase() : b.key);
  return out.join('+');
}

/** The default keymap with the host overrides applied; `false` disables a binding. */
export function resolveKeymap(
  override: Record<string, string | false> | undefined,
): Record<string, string> {
  const out: Record<string, string> = { ...richTextDefaultKeymap };
  for (const [name, value] of Object.entries(override ?? {})) {
    if (value === false) delete out[name];
    else out[name] = value;
  }
  return out;
}

export type RichTextSizeUnit = 'px' | 'pt' | 'rem' | 'em';
export interface RichTextMarkOption {
  /** HTML element used when serializing the mark. */
  outputTag?: string;
  /** Set false to turn the keyboard shortcut of this mark off. */
  shortcut?: boolean;
  /** For `code`: whether it removes and blocks the other marks (default true). */
  excludes?: boolean;
  /** For `highlight`: the choices of the color menu. */
  palette?: readonly RichTextPaletteEntry[];
  /** For `highlight`: store and serialize a color (default true). */
  multicolor?: boolean;
  /** For colors (default false) and `fontSize` (default true): accept typed values. */
  allowCustom?: boolean;
  /** For colors: how values are stored (default `hex`). */
  valueFormat?: RichTextColorFormat;
  /** For `clearFormatting`: the marks that survive clearing. */
  preserve?: readonly string[];
  /** For `fontFamily`: what happens to pasted families that are not in the list (default `strip`). */
  pastePolicy?: 'strip' | 'map';
  /** For `fontSize`: unit of the stored sizes (default `px`). */
  unit?: RichTextSizeUnit;
  /** For `fontSize`: the preset sizes in the configured unit. */
  presets?: readonly number[];
  /** For `fontSize`: smallest and largest accepted size. */
  min?: number;
  max?: number;
  /** For `fontSize`: the size of unmarked text, the start of relative steps. */
  baseSize?: number;
  /** For `fontFamily`: the allowed font stacks. */
  options?: readonly RichTextFontOption[];
}
export interface RichTextFontOption {
  /** Name shown in the menu. */
  label: string;
  /** CSS font stack stored in the document. */
  stack: string;
}
export const richTextDefaultFonts: readonly RichTextFontOption[] = [
  { label: 'Sans serif', stack: 'system-ui, sans-serif' },
  { label: 'Serif', stack: 'Georgia, serif' },
  { label: 'Monospace', stack: 'ui-monospace, monospace' },
  { label: 'Rounded', stack: 'ui-rounded, system-ui, sans-serif' },
  { label: 'Cursive', stack: 'cursive' },
];
export type RichTextMarkOptions = Record<string, RichTextMarkOption>;

/** Allowed output tags per mark. */
export const richTextOutputTags: Readonly<Record<string, readonly string[]>> = {
  bold: ['strong', 'b'],
  italic: ['em', 'i'],
  underline: ['u', 'span'],
  strike: ['s', 'del'],
};

/** Element names per mark from the host options, ignoring values outside the allowed tags. */
export function resolveTags(
  options: RichTextMarkOptions | undefined,
): Record<string, string> {
  const tags: Record<string, string> = {};
  for (const [mark, o] of Object.entries(options ?? {}))
    if (o.outputTag && richTextOutputTags[mark]?.includes(o.outputTag))
      tags[mark] = o.outputTag;
  return tags;
}

export const richTextToolbarLabels: Readonly<Record<string, string>> = {
  bold: 'Bold',
  italic: 'Italic',
  underline: 'Underline',
  strike: 'Strikethrough',
  code: 'Code',
  highlight: 'Highlight',
  textColor: 'Text color',
  backgroundColor: 'Background color',
  fontFamily: 'Font family',
  fontSize: 'Font size',
  subscript: 'Subscript',
  superscript: 'Superscript',
  clearFormatting: 'Clear formatting',
};

/** The attribute that carries the value of each value mark. */
export const richTextValueAttr: Readonly<Record<string, string>> = {
  textColor: 'color',
  backgroundColor: 'color',
  fontFamily: 'family',
  fontSize: 'size',
};
/** CSS property written for each value mark. */
export const richTextValueCss: Readonly<Record<string, string>> = {
  textColor: 'color',
  backgroundColor: 'background-color',
  fontFamily: 'font-family',
  fontSize: 'font-size',
};

export type RichTextColorFormat = 'hex' | 'rgb' | 'variable';
interface Rgba {
  r: number;
  g: number;
  b: number;
  a: number;
}
// space separated name and hex digits pairs, kept free of CSS declaration syntax
const BASIC_COLORS = new Map<string, string>();
{
  const words =
    'black 000000 silver c0c0c0 gray 808080 white ffffff maroon 800000 red ff0000 purple 800080 fuchsia ff00ff green 008000 lime 00ff00 olive 808000 yellow ffff00 navy 000080 blue 0000ff teal 008080 aqua 00ffff orange ffa500'.split(
      ' ',
    );
  for (let i = 0; i < words.length; i += 2)
    BASIC_COLORS.set(words[i]!, words[i + 1]!);
}
const SYSTEM_COLORS = new Set(
  'canvas canvastext linktext visitedtext activetext buttonface buttontext buttonborder field fieldtext highlight highlighttext mark marktext graytext accentcolor accentcolortext selecteditem selecteditemtext'.split(
    ' ',
  ),
);

/** Parses hex, rgb(), basic names and `transparent`; null for anything else. */
export function parseColor(value: string): Rgba | null {
  const v = value.trim().toLowerCase();
  if (v === 'transparent') return { r: 0, g: 0, b: 0, a: 0 };
  let hex = BASIC_COLORS.get(v);
  const h = /^#([\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/.exec(v);
  if (h) {
    hex = h[1]!;
    if (hex.length <= 4) hex = [...hex].map((c) => c + c).join('');
  }
  if (hex) {
    const n = (i: number): number => parseInt(hex.slice(i, i + 2), 16);
    return {
      r: n(0),
      g: n(2),
      b: n(4),
      a: hex.length === 8 ? Math.round((n(6) / 255) * 100) / 100 : 1,
    };
  }
  const f =
    /^rgba?\(\s*(\d{1,3}(?:\.\d+)?)[\s,]+(\d{1,3}(?:\.\d+)?)[\s,]+(\d{1,3}(?:\.\d+)?)(?:\s*[,/]\s*(\d*\.?\d+%?))?\s*\)$/.exec(
      v,
    );
  if (!f) return null;
  const [r, g, b] = [f[1], f[2], f[3]].map((x) => Number(x));
  if ([r, g, b].some((x) => x! > 255)) return null;
  let a = 1;
  if (f[4] !== undefined)
    a = f[4].endsWith('%') ? parseFloat(f[4]) / 100 : Number(f[4]);
  if (a < 0 || a > 1) return null;
  return { r: Math.round(r!), g: Math.round(g!), b: Math.round(b!), a };
}

/**
 * Normalizes a color to the configured format. Variables and system colors pass
 * through unchanged; null means the value is not a valid color.
 */
export function normalizeColor(
  value: string,
  format: RichTextColorFormat = 'hex',
): string | null {
  const v = value.trim();
  if (!v || !isSafeCssValue(v)) return null;
  if (/^var\(\s*--[\w-]+\s*(?:,[^()]*)?\)$/i.test(v)) return v;
  if (format === 'variable') return null;
  if (SYSTEM_COLORS.has(v.toLowerCase())) return v;
  const c = parseColor(v);
  if (!c) return null;
  if (format === 'rgb') {
    const fn = c.a === 1 ? 'rgb' : 'rgba';
    const args = c.a === 1 ? [c.r, c.g, c.b] : [c.r, c.g, c.b, c.a];
    return `${fn}(${args.join(', ')})`;
  }
  const two = (n: number): string => n.toString(16).padStart(2, '0');
  return `#${two(c.r)}${two(c.g)}${two(c.b)}${
    c.a === 1 ? '' : two(Math.round(c.a * 255))
  }`;
}

export const richTextDefaultTextPalette: readonly RichTextPaletteEntry[] = [
  { name: 'Text', color: 'CanvasText' },
  { name: 'Muted', color: 'GrayText' },
  { name: 'Accent', color: 'AccentColor' },
  { name: 'Link', color: 'LinkText' },
  { name: 'Visited', color: 'VisitedText' },
  { name: 'Active', color: 'ActiveText' },
  { name: 'Error', color: 'var(--war-color-error)' },
  { name: 'Warning', color: 'var(--war-color-warning)' },
  { name: 'Success', color: 'var(--war-color-success)' },
  { name: 'Info', color: 'var(--war-color-info)' },
];

/** Paint a value mark on an element through the CSS object model. */
export function applyValueStyle(
  el: HTMLElement,
  mark: string,
  value: string,
): void {
  const prop = richTextValueCss[mark];
  if (prop && value && isSafeCssValue(value)) el.style.setProperty(prop, value);
}

const UNIT_PX: Record<RichTextSizeUnit, number> = {
  px: 1,
  pt: 4 / 3,
  rem: 16,
  em: 16,
};
export const richTextDefaultSizes: readonly number[] = [
  10, 12, 14, 16, 18, 24, 32, 48,
];
export interface RichTextSizeConfig {
  unit: RichTextSizeUnit;
  presets: readonly number[];
  min: number;
  max: number;
  base: number;
}
/** Parses a stored size such as `14px` and converts it to the configured unit. */
export function parseSize(
  value: string | undefined,
  unit: RichTextSizeUnit,
): number | null {
  const m = /^(\d+(?:\.\d+)?)(px|pt|rem|em)$/.exec((value ?? '').trim());
  if (!m) return null;
  const n = (Number(m[1]) * UNIT_PX[m[2] as RichTextSizeUnit]) / UNIT_PX[unit];
  return Math.round(n * 100) / 100;
}
/** The size after one step through the presets, or null when already at the end. */
export function stepSize(
  current: number,
  dir: 1 | -1,
  c: RichTextSizeConfig,
): number | null {
  const sorted = [...c.presets].sort((a, b) => a - b);
  const next =
    dir === 1
      ? sorted.find((p) => p > current)
      : [...sorted].reverse().find((p) => p < current);
  if (next === undefined) return null;
  return Math.min(c.max, Math.max(c.min, next));
}
