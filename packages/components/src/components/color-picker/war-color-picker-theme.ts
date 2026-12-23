import { wcagRatio } from './war-color-picker-a11y.js';
import { type SwatchesHost, features } from './features.js';
import { WarColorPicker } from './war-color-picker.js';
import { type ThemeTokens, type Host, rec, priv, str } from './war-color-picker-theme-internals.js';
import { tokensToCss, varName } from './war-color-picker-theme-tokens.js';
import { resolveScheme, schemes, applyVars, computeVars, applied } from './war-color-picker-theme-scheme.js';
import { setAttr, THEME_CSS, unstyled, parts, slots, renders } from './war-color-picker-theme-structure.js';

/* ---- export and import of themes (COLO-A10-F21) ---- */
export type ThemeFormat = 'css' | 'json' | 'js' | 'tailwind';

export function exportTheme(tokens: ThemeTokens, format: ThemeFormat): string {
  const clean = Object.fromEntries(
    Object.entries(tokens).map(([k, v]) => [k.replace(/^--war-cp-/, ''), v]),
  );
  if (format === 'json') return JSON.stringify(clean, null, 2);
  if (format === 'js')
    return `export default ${JSON.stringify(clean, null, 2)};`;
  if (format === 'tailwind')
    return `module.exports = {\n  theme: { extend: { colors: ${JSON.stringify(Object.fromEntries(Object.entries(clean).filter(([, v]) => v.startsWith('#'))), null, 2)} } },\n};`;
  return tokensToCss(clean);
}

/** Parses JSON, JS (export default) or CSS custom properties back into tokens. */
export function importTheme(text: string): ThemeTokens {
  const body = text.trim();
  const json = body.replace(/^export default\s*/, '').replace(/;\s*$/, '');
  if (json.startsWith('{'))
    try {
      return JSON.parse(json) as ThemeTokens;
    } catch {
      /* falls through to CSS */
    }
  const out: ThemeTokens = {};
  for (const m of body.matchAll(/--war-cp-([\w-]+)\s*:\s*([^;}]+);?/g))
    out[m[1]!] = m[2]!.trim();
  return out;
}

export interface ThemeAudit {
  pair: string;
  ratio: number;
  minimum: number;
  pass: boolean;
}

const hexRgb = (hex: string): number[] | undefined =>
  /^#[0-9a-f]{6}$/i.test(hex)
    ? [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    : undefined;

/** Contrast of the text and border tokens against the surface. */
export function auditTheme(tokens: ThemeTokens): ThemeAudit[] {
  const get = (k: string) => hexRgb(tokens[k] ?? tokens[varName(k)] ?? '');
  const surface = get('surface');
  if (!surface) return [];
  return (
    [
      ['text on surface', 'text', 4.5],
      ['border on surface', 'border', 3],
    ] as [string, string, number][]
  ).flatMap(([pair, key, minimum]) => {
    const fg = get(key);
    if (!fg) return [];
    const ratio = Math.round(wcagRatio(fg, surface) * 100) / 100;
    return [{ pair, ratio, minimum, pass: ratio >= minimum }];
  });
}


/** Tailwind preset: data-attribute variants for the picker state. */
export const warColorPickerTailwindPreset = {
  plugins: [
    ({
      addVariant,
    }: {
      addVariant: (name: string, selector: string) => void;
    }) => {
      addVariant('cp-dragging', '&[data-dragging]');
      addVariant('cp-disabled', '&[data-disabled]');
      addVariant('cp-dark', '&[data-war-color-scheme="dark"]');
    },
  ],
};


function after(raw: SwatchesHost): void {
  const host = raw as Host;
  const sr = host.shadowRoot;
  if (!sr) return;
  const r = rec(host);
  const scheme = resolveScheme(host);
  const prev = schemes.get(host);
  if (scheme) schemes.set(host, scheme);
  setAttr(host, 'data-war-color-scheme', scheme ?? null);
  if (scheme && prev !== scheme) {
    const detail = { scheme };
    priv(host).event('colorSchemeResolved', detail);
    (r.onColorSchemeResolved as ((d: unknown) => void) | undefined)?.(detail);
  }
  setAttr(host, 'data-war-density', str(r.densityVariant, '') || null);
  setAttr(host, 'data-handle-fill', r.handleFill === 'color' ? 'color' : null);
  setAttr(host, 'data-thumb-fill', r.thumbFill === 'value' ? 'value' : null);
  setAttr(host, 'data-checkerboard', r.checkerboard === false ? 'off' : null);
  setAttr(host, 'data-hue-stops', Array.isArray(r.hueTrackStops) ? '' : null);
  setAttr(host, 'data-dragging', priv(host).gesture ? '' : null);
  setAttr(host, 'data-disabled', priv(host).disabled ? '' : null);
  setAttr(host, 'data-readonly', priv(host).readonly ? '' : null);
  applyVars(host, computeVars(host));
  let style = sr.querySelector('style[data-theme]');
  if (!style) {
    style = host.ownerDocument.createElement('style');
    style.setAttribute('data-theme', '');
    style.textContent = THEME_CSS;
  }
  const user = sr.querySelector('style[data-theme-user]');
  const text = ((r.styleSheets as string[] | undefined) ?? []).join('\n');
  if (text && !user) {
    const el = host.ownerDocument.createElement('style');
    el.setAttribute('data-theme-user', '');
    el.textContent = text;
    sr.append(style, el);
  } else if (user) {
    if (!text) user.remove();
    else if (user.textContent !== text) user.textContent = text;
    if (user.previousElementSibling !== style) sr.append(style, user);
  } else if (sr.lastElementChild !== style) sr.append(style);
  unstyled(host);
  parts(host);
  slots(host);
  renders(host);
}

features.after.push(after);


declare module './war-color-picker.js' {
  interface WarColorPicker {
    colorScheme: 'light' | 'dark' | 'auto' | undefined;
    simulateOsDark: boolean | undefined;
    onColorSchemeResolved: ((detail: { scheme: string }) => void) | undefined;
    densityVariant: 'compact' | 'comfortable' | 'spacious' | undefined;
    tokens: Record<string, string> | undefined;
    theme: string | undefined;
    checkerboard: boolean | undefined;
    handleFill: 'hollow' | 'color' | undefined;
    handleContrast: 'adaptive' | 'fixed' | undefined;
    thumbFill: 'none' | 'value' | undefined;
    hueTrackStops: string[] | undefined;
    contrastPreset: 'default' | 'high' | undefined;
    classNames:
      | Record<string, string | ((state: Record<string, unknown>) => string)>
      | undefined;
    unstyled: boolean | { keepGradients?: boolean } | undefined;
    styleSheets: string[] | undefined;
    partSlots:
      | Record<
          string,
          (context: Record<string, unknown>) => Node | string | null | undefined
        >
      | undefined;
    renderAreaHandle:
      | ((state: Record<string, unknown>) => Node | string | null | undefined)
      | undefined;
    renderThumb:
      | ((state: Record<string, unknown>) => Node | string | null | undefined)
      | undefined;
    getHandleProps(panel: string): Record<string, string>;
    exportTheme(format: ThemeFormat): string;
    importTheme(text: string): Record<string, string>;
    auditTheme(): ThemeAudit[];
  }
}

const methods: Record<string, (h: Host, a: never) => unknown> = {
  getHandleProps: (h, panel: string) => {
    const el = h.shadowRoot?.querySelector(
      `[data-panel="${panel}"] [role="slider"]`,
    );
    const out: Record<string, string> = {};
    for (const a of el?.attributes ?? [])
      if (
        a.name === 'role' ||
        a.name === 'tabindex' ||
        a.name.startsWith('aria-')
      )
        out[a.name] = a.value;
    return out;
  },
  exportTheme: (h, f: ThemeFormat) =>
    exportTheme(
      Object.fromEntries(
        [...(applied.get(h) ?? [])].map((n) => [
          n,
          h.style.getPropertyValue(n),
        ]),
      ),
      f,
    ),
  importTheme: (h, text: string) => {
    const tokens = importTheme(text);
    rec(h).tokens = tokens;
    (h as unknown as { requestUpdate(): void }).requestUpdate();
    return tokens;
  },
  auditTheme: (h) =>
    auditTheme(
      Object.fromEntries(
        [...(applied.get(h) ?? [])].map((n) => [
          n,
          h.style.getPropertyValue(n),
        ]),
      ),
    ),
};

for (const [name, fn] of Object.entries(methods))
  Object.defineProperty(WarColorPicker.prototype, name, {
    value(this: Host, arg?: never) {
      return fn(this, arg as never);
    },
  });

for (const name of [
  'colorScheme',
  'simulateOsDark',
  'onColorSchemeResolved',
  'densityVariant',
  'tokens',
  'theme',
  'checkerboard',
  'handleFill',
  'handleContrast',
  'thumbFill',
  'hueTrackStops',
  'contrastPreset',
  'classNames',
  'unstyled',
  'styleSheets',
  'partSlots',
  'renderAreaHandle',
  'renderThumb',
])
  WarColorPicker.createProperty(name, { attribute: false });
export type { ThemeTokens } from './war-color-picker-theme-internals.js';
export { registerColorPickerTheme, createColorPickerTheme } from './war-color-picker-theme-tokens.js';
