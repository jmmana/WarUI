/** Custom themes: define, apply, export and validate. */

export type WarToastThemeTokens = Record<string, string>;

const defined = new Map<string, WarToastThemeTokens>();
const sheets = new Map<string, CSSStyleSheet>();

function property(key: string): string {
  return key.startsWith('--') ? key : `--war-color-${key}`;
}

function safe(value: string): boolean {
  return !/[;{}<>]/.test(value);
}

/** CSS file text that defines `[data-war-theme="name"]`. */
export function toastThemeToCss(
  name: string,
  tokens: WarToastThemeTokens,
): string {
  const body = Object.entries(tokens)
    .filter(([, value]) => safe(value))
    .map(([key, value]) => `  ${property(key)}: ${value};`)
    .join('\n');
  return `[data-war-theme="${name.replace(/[^\w-]/g, '')}"] {\n${body}\n}\n`;
}

/** Design-token JSON in the W3C Design Tokens Community Group format. */
export function toastThemeToJson(
  name: string,
  tokens: WarToastThemeTokens,
): string {
  const group: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(tokens)) {
    const prop = property(key);
    group[prop.replace(/^--war-/, '')] = {
      $type: prop.startsWith('--war-color-') ? 'color' : 'dimension',
      $value: value,
    };
  }
  return JSON.stringify({ [name]: group }, null, 2);
}

/** Reads a theme exported with `toastThemeToJson`. */
export function toastThemeFromJson(json: string): {
  name: string;
  tokens: WarToastThemeTokens;
} {
  const parsed = JSON.parse(json) as Record<
    string,
    Record<string, { $value: string }>
  >;
  const [name, group] = Object.entries(parsed)[0] ?? [];
  if (!name || !group) throw new Error('empty theme');
  const tokens: WarToastThemeTokens = {};
  for (const [key, entry] of Object.entries(group))
    tokens[`--war-${key}`] = entry.$value;
  return { name, tokens };
}

/** Defines a theme and makes `data-war-theme="name"` work on the page. */
export function defineToastTheme(
  name: string,
  tokens: WarToastThemeTokens,
  doc: Document = document,
): { css: string; json: string } {
  defined.set(name, tokens);
  const css = toastThemeToCss(name, tokens);
  const Sheet = (globalThis as { CSSStyleSheet?: typeof CSSStyleSheet })
    .CSSStyleSheet;
  if (Sheet && 'adoptedStyleSheets' in doc) {
    // A constructed stylesheet is allowed by a strict CSP, unlike a style tag.
    let sheet = sheets.get(name);
    if (!sheet) {
      sheet = new Sheet();
      sheets.set(name, sheet);
      doc.adoptedStyleSheets = [...doc.adoptedStyleSheets, sheet];
    }
    sheet.replaceSync(css);
  }
  return { css, json: toastThemeToJson(name, tokens) };
}

export function getDefinedToastThemes(): readonly string[] {
  return [...defined.keys()];
}

function channel(value: number): number {
  const v = value / 255;
  return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
}

function parse(color: string): [number, number, number] | undefined {
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(color.trim());
  if (hex) {
    const h =
      hex[1]!.length === 3 ? [...hex[1]!].map((c) => c + c).join('') : hex[1]!;
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [
      number,
      number,
      number,
    ];
  }
  const rgb = /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/i.exec(color.trim());
  return rgb ? [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])] : undefined;
}

/** WCAG contrast ratio of two hex or rgb colours, or `undefined` if one cannot be read. */
export function toastContrastRatio(
  foreground: string,
  background: string,
): number | undefined {
  const a = parse(foreground);
  const b = parse(background);
  if (!a || !b) return undefined;
  const luminance = ([r, g, bl]: [number, number, number]) =>
    0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(bl);
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [
    number,
    number,
  ];
  return Math.round(((light + 0.05) / (dark + 0.05)) * 100) / 100;
}

export interface WarToastThemeCheck {
  pair: string;
  ratio: number | undefined;
  passes: boolean;
}

/** Checks the text/background pairs of a theme against AA (4.5) or AAA (7). */
export function validateToastTheme(
  tokens: WarToastThemeTokens,
  level: 'AA' | 'AAA' = 'AA',
): WarToastThemeCheck[] {
  const need = level === 'AAA' ? 7 : 4.5;
  const pairs: [string, string][] = [
    ['on-surface', 'surface'],
    ['on-primary', 'primary'],
    ['on-danger', 'danger'],
  ];
  return pairs.flatMap(([fg, bg]) => {
    const f = tokens[fg] ?? tokens[`--war-color-${fg}`];
    const b = tokens[bg] ?? tokens[`--war-color-${bg}`];
    if (!f || !b) return [];
    const ratio = toastContrastRatio(f, b);
    return [
      {
        pair: `${fg} on ${bg}`,
        ratio,
        passes: ratio !== undefined && ratio >= need,
      },
    ];
  });
}
