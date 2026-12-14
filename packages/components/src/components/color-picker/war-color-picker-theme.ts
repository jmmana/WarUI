import { WarColorPicker } from './war-color-picker.js';
import { features, type SwatchesHost } from './features.js';
import { serializeColor, type WarColorPickerColor } from './color.js';
import { wcagRatio } from './war-color-picker-a11y.js';

type Full = Required<WarColorPickerColor>;
type Rec = Record<string, unknown>;
type Host = SwatchesHost & HTMLElement;
export type ThemeTokens = Record<string, string>;
const rec = (host: object) => host as Rec;
const str = (v: unknown, fallback: string): string =>
  typeof v === 'string' && v ? v : fallback;
const kebab = (s: string) => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
const camel = (s: string) =>
  s.replace(/-(\w)/g, (_, c: string) => c.toUpperCase());
const priv = (host: Host) =>
  host as unknown as {
    color: Full;
    gesture: unknown;
    disabled: boolean;
    readonly: boolean;
    currentValue: string;
    format: string;
    setColor(v: WarColorPickerColor | string): void;
    event(n: string, d: unknown): void;
  };

const PALETTE: Record<string, ThemeTokens> = {
  light: {
    surface: '#ffffff',
    text: '#1a1a1a',
    border: '#767676',
    'checker-color-a': '#ffffff',
    'checker-color-b': '#cfcfcf',
  },
  dark: {
    surface: '#1e1e1e',
    text: '#f2f2f2',
    border: '#8a8a8a',
    'checker-color-a': '#2b2b2b',
    'checker-color-b': '#454545',
  },
};
const DENSITY: Record<string, number> = {
  compact: 0.75,
  comfortable: 1,
  spacious: 1.35,
};

/* ---- named themes and scopes (COLO-A10-F16) ---- */
const THEMES = new Map<string, ThemeTokens>();
/** Registers a named theme for the theme prop and data-war-theme scopes. */
export function registerColorPickerTheme(
  name: string,
  tokens: ThemeTokens,
): void {
  THEMES.set(name, { ...tokens });
}
/** Builds a theme object that can be registered, exported or applied. */
export function createColorPickerTheme(
  name: string,
  tokens: ThemeTokens,
): { name: string; tokens: ThemeTokens; css: string } {
  return { name, tokens: { ...tokens }, css: tokensToCss(tokens) };
}
const varName = (key: string) =>
  key.startsWith('--') ? key : `--war-cp-${kebab(key)}`;
function tokensToCss(tokens: ThemeTokens, selector = ':root'): string {
  const body = Object.entries(tokens)
    .map(([k, v]) => `  ${varName(k)}: ${v};`)
    .join('\n');
  return `${selector} {\n${body}\n}`;
}
function scopeTokens(host: Host): ThemeTokens {
  const chain: string[] = [];
  let el: Element | null = host;
  while (el) {
    el = el.parentElement ?? (el.getRootNode() as ShadowRoot).host ?? null;
    const name = el?.getAttribute('data-war-theme');
    if (name) chain.unshift(name);
  }
  const own = rec(host).theme;
  if (typeof own === 'string') chain.push(own);
  return Object.assign(
    {},
    ...chain.map((n) => THEMES.get(n) ?? {}),
  ) as ThemeTokens;
}

/* ---- colour scheme (COLO-A10-F02) ---- */
const schemes = new WeakMap<object, string>();
const queries = new WeakSet<object>();
function resolveScheme(host: Host): string | undefined {
  const r = rec(host);
  const mode = r.colorScheme;
  if (mode === 'light' || mode === 'dark') return mode;
  if (mode !== 'auto') return undefined;
  if (typeof r.simulateOsDark === 'boolean')
    return r.simulateOsDark ? 'dark' : 'light';
  const mq = host.ownerDocument.defaultView?.matchMedia?.(
    '(prefers-color-scheme: dark)',
  );
  if (mq && !queries.has(host)) {
    queries.add(host);
    mq.addEventListener?.('change', () =>
      (host as unknown as { requestUpdate(): void }).requestUpdate(),
    );
  }
  return mq?.matches ? 'dark' : 'light';
}
const lum = (c: Full): number => {
  const hex = serializeColor({ ...c, a: 1 }, 'hex');
  const [r, g, b] = [1, 3, 5].map(
    (i) => parseInt(hex.slice(i, i + 2), 16) / 255,
  );
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};

/** Every token the picker derives from its theme props, as custom-property names. */
function computeVars(host: Host): ThemeTokens {
  const r = rec(host);
  const out: ThemeTokens = {};
  const scheme = resolveScheme(host);
  if (scheme) {
    for (const [k, v] of Object.entries(PALETTE[scheme]!)) out[varName(k)] = v;
    out['--war-color-surface'] = PALETTE[scheme]!.surface!;
    out['--war-color-on-surface'] = PALETTE[scheme]!.text!;
    out['--war-color-border'] = PALETTE[scheme]!.border!;
  }
  const density = DENSITY[str(r.densityVariant, '')];
  if (density) {
    out['--war-cp-density-scale'] = String(density);
    out['--war-cp-gap'] = `${Math.round(12 * density)}px`;
    out['--war-cp-thumb-size'] = `${Math.round(12 * density)}px`;
    out['--war-cp-track-thickness'] = `${Math.round(24 * density)}px`;
  }
  if (r.contrastPreset === 'high') {
    out['--war-cp-outline-width'] = '3px';
    out['--war-cp-focus-ring-width'] = '3px';
    out['--war-cp-thumb-border-width'] = '3px';
    out['--war-cp-border-width'] = '2px';
  }
  for (const [k, v] of Object.entries(scopeTokens(host))) out[varName(k)] = v;
  for (const [k, v] of Object.entries(
    (r.tokens as ThemeTokens | undefined) ?? {},
  ))
    out[varName(k)] = v;
  const c = priv(host).color;
  if (r.handleFill === 'color')
    out['--war-cp-handle-fill'] = serializeColor({ ...c, a: 1 }, 'hex');
  if (r.handleContrast === 'adaptive')
    out['--war-cp-handle-border-color'] = lum(c) > 0.45 ? '#000000' : '#ffffff';
  if (r.thumbFill === 'value') {
    out['--war-cp-hue-thumb-fill'] = serializeColor(
      { h: c.h, s: 100, v: 100, a: 1 },
      'hex',
    );
    out['--war-cp-alpha-thumb-fill'] = serializeColor({ ...c, a: 1 }, 'hex');
  }
  const stops = r.hueTrackStops;
  if (Array.isArray(stops) && stops.length > 1)
    out['--war-cp-hue-gradient'] =
      `linear-gradient(to right, ${(stops as string[]).join(', ')})`;
  if (r.checkerboard === false) out['--war-cp-checker-size'] = '0px';
  return out;
}
const applied = new WeakMap<object, Set<string>>();
function applyVars(host: Host, vars: ThemeTokens): void {
  const prev = applied.get(host) ?? new Set<string>();
  for (const name of prev) if (!(name in vars)) host.style.removeProperty(name);
  for (const [name, value] of Object.entries(vars))
    if (host.style.getPropertyValue(name) !== value)
      host.style.setProperty(name, value);
  applied.set(host, new Set(Object.keys(vars)));
}

const T = 'var(--war-cp-thumb-size, 12px)';
const THEME_CSS =
  '.panel{background:var(--war-cp-surface,var(--war-color-surface));color:var(--war-cp-text,inherit);' +
  'border-color:var(--war-cp-border-color,var(--war-color-border));border-width:var(--war-cp-border-width,1px);' +
  'border-radius:var(--war-cp-radius,0);box-shadow:var(--war-cp-shadow,none);font-family:var(--war-cp-font-family,inherit);' +
  'padding:var(--war-cp-gap,12px)}' +
  '.panel .layout{gap:var(--war-cp-gap,12px)}' +
  '.panel .area{border-radius:var(--war-cp-area-radius,var(--war-cp-radius,0))}' +
  '.panel .slider{border-radius:var(--war-cp-track-radius,0);border-style:solid;border-width:var(--war-cp-track-border-width,0);border-color:var(--war-color-border);box-sizing:border-box}' +
  `.panel .thumb{width:${T};height:${T};border-radius:var(--war-cp-thumb-shape,50%);border-width:var(--war-cp-thumb-border-width,2px);border-color:var(--war-cp-thumb-border-color,var(--war-color-on-surface));box-shadow:var(--war-cp-thumb-shadow,0 0 0 1px var(--war-color-surface));transition:left var(--war-cp-duration,0s) var(--war-cp-easing,ease),top var(--war-cp-duration,0s) var(--war-cp-easing,ease)}` +
  '.panel .area .thumb{width:var(--war-cp-handle-size,var(--war-cp-thumb-size,12px));height:var(--war-cp-handle-size,var(--war-cp-thumb-size,12px));border-width:var(--war-cp-handle-border-width,2px);border-color:var(--war-cp-handle-border-color,var(--war-color-on-surface));box-shadow:var(--war-cp-handle-shadow,0 0 0 1px var(--war-color-surface))}' +
  '.panel .hue .thumb{width:var(--war-cp-hue-thumb-size,var(--war-cp-thumb-size,12px));height:var(--war-cp-hue-thumb-size,var(--war-cp-thumb-size,12px));border-radius:var(--war-cp-hue-thumb-shape,var(--war-cp-thumb-shape,50%));border-color:var(--war-cp-hue-thumb-border-color,var(--war-cp-thumb-border-color,var(--war-color-on-surface)))}' +
  '.panel .alpha .thumb{width:var(--war-cp-alpha-thumb-size,var(--war-cp-thumb-size,12px));height:var(--war-cp-alpha-thumb-size,var(--war-cp-thumb-size,12px));border-radius:var(--war-cp-alpha-thumb-shape,var(--war-cp-thumb-shape,50%));border-color:var(--war-cp-alpha-thumb-border-color,var(--war-cp-thumb-border-color,var(--war-color-on-surface)))}' +
  ':host([data-handle-fill="color"]) .area .thumb{background:var(--war-cp-handle-fill)}' +
  ':host([data-thumb-fill="value"]) .hue .thumb{background:var(--war-cp-hue-thumb-fill)}' +
  ':host([data-thumb-fill="value"]) .alpha .thumb{background:var(--war-cp-alpha-thumb-fill)}' +
  ':host([data-hue-stops]) .hue{background:var(--war-cp-hue-gradient)}:host([data-hue-stops]) .hue canvas{opacity:0}' +
  '.panel .alpha,.panel .preview{background:conic-gradient(var(--war-cp-checker-color-a,#ffffff) 25%,var(--war-cp-checker-color-b,#cfcfcf) 0 50%,var(--war-cp-checker-color-a,#ffffff) 0 75%,var(--war-cp-checker-color-b,#cfcfcf) 0) 0 0/var(--war-cp-checker-size,8px) var(--war-cp-checker-size,8px)}' +
  ':host([data-checkerboard="off"]) .panel .alpha,:host([data-checkerboard="off"]) .panel .preview{background:none}' +
  '[role="slider"]:focus-visible{outline:var(--war-cp-focus-ring-width,2px) solid var(--war-cp-focus-ring-color,var(--war-color-on-surface));outline-offset:var(--war-cp-focus-ring-offset,2px)}' +
  '[aria-disabled="true"]{opacity:var(--war-cp-disabled-opacity,.5)}' +
  ':host([data-dragging]) .panel .thumb{transition:none}' +
  ':host([data-readonly]) [role="slider"]{cursor:default}' +
  '.panel [part~="outlined"]{outline:var(--war-cp-outline-width,1px) solid}';
const MIN_CSS =
  'canvas{display:block;position:absolute;inset:0;inline-size:100%;block-size:100%}' +
  '[role="slider"]{position:relative}.thumb{position:absolute;transform:translate(-50%,-50%);pointer-events:none}';

const PARTS: [string, string][] = [
  ['.panel', 'panel'],
  ['.layout', 'layout'],
  ['.area', 'area'],
  ['.area .thumb', 'area-handle'],
  ['.slider.hue', 'hue-track'],
  ['.slider.hue .thumb', 'hue-thumb'],
  ['.slider.alpha', 'alpha-track'],
  ['.slider.alpha .thumb', 'alpha-thumb'],
  ['.preview', 'preview'],
  ['.swatch, .sw', 'swatch'],
  ['.trigger', 'trigger'],
  ['input', 'input'],
];
const classes = new WeakMap<Element, Set<string>>();
function parts(host: Host): void {
  const sr = host.shadowRoot!;
  const maps = rec(host).classNames as
    Record<string, string | ((s: Rec) => string)> | undefined;
  const state = {
    dragging: Boolean(priv(host).gesture),
    disabled: priv(host).disabled,
    readonly: priv(host).readonly,
    value: priv(host).currentValue,
  };
  for (const [selector, part] of PARTS)
    for (const el of sr.querySelectorAll(selector)) {
      if (el.getAttribute('data-war-part') !== part) {
        el.setAttribute('data-war-part', part);
        const have = (el.getAttribute('part') ?? '').split(/\s+/);
        if (!have.includes(part))
          el.setAttribute('part', [...have, part].join(' ').trim());
      }
      const key = part === 'panel' ? 'root' : camel(part);
      const raw = maps?.[key];
      const want = new Set(
        (typeof raw === 'function' ? raw(state) : (raw ?? ''))
          .split(/\s+/)
          .filter(Boolean),
      );
      const had = classes.get(el) ?? new Set<string>();
      for (const c of had) if (!want.has(c)) el.classList.remove(c);
      for (const c of want) el.classList.add(c);
      classes.set(el, want);
    }
}

/* ---- unstyled mode (COLO-A10-F17) ---- */
const saved = new WeakMap<object, CSSStyleSheet[]>();
function unstyled(host: Host): void {
  const sr = host.shadowRoot!;
  const on = Boolean(rec(host).unstyled);
  const keep =
    (rec(host).unstyled as { keepGradients?: boolean } | undefined)
      ?.keepGradients !== false;
  setAttr(host, 'data-war-unstyled', on ? (keep ? 'gradients' : 'bare') : null);
  const sheets = (sr as unknown as { adoptedStyleSheets?: CSSStyleSheet[] })
    .adoptedStyleSheets;
  if (sheets && on && !saved.has(host)) {
    saved.set(host, [...sheets]);
    (
      sr as unknown as { adoptedStyleSheets: CSSStyleSheet[] }
    ).adoptedStyleSheets = [];
  } else if (sheets && !on && saved.has(host)) {
    (
      sr as unknown as { adoptedStyleSheets: CSSStyleSheet[] }
    ).adoptedStyleSheets = saved.get(host)!;
    saved.delete(host);
  }
  let min = sr.querySelector('style[data-min]');
  if (on && keep && !min) {
    min = host.ownerDocument.createElement('style');
    min.setAttribute('data-min', '');
    min.textContent = MIN_CSS;
    sr.prepend(min);
  } else if ((!on || !keep) && min) min.remove();
}
const setAttr = (el: Element, name: string, value: string | null) => {
  if (value === null) {
    if (el.hasAttribute(name)) el.removeAttribute(name);
  } else if (el.getAttribute(name) !== value) el.setAttribute(name, value);
};

/* ---- slots and render overrides (COLO-A10-F12, F13) ---- */
type Content = Node | string | null | undefined;
const slotKeys = new WeakMap<Element, string>();
function put(target: Element, key: string, make: () => Content): void {
  if (slotKeys.get(target) === key) return;
  slotKeys.set(target, key);
  const out = make();
  target.replaceChildren(...(out == null ? [] : [out]));
}
function slots(host: Host): void {
  const sr = host.shadowRoot!;
  const p = priv(host);
  const defs = (rec(host).partSlots ?? {}) as Record<
    string,
    (c: Rec) => Content
  >;
  const context = () => ({
    value: p.currentValue,
    format: p.format,
    setValue: (v: string) => p.setColor(v),
    setFormat: (f: string) => {
      rec(host).format = f;
    },
  });
  for (const name of ['header', 'footer', 'formatToggle']) {
    let box = sr.querySelector<HTMLElement>(`[data-slot="${name}"]`);
    const make = defs[name];
    if (!make) {
      box?.remove();
      continue;
    }
    if (!box) {
      box = host.ownerDocument.createElement('div');
      box.setAttribute('data-slot', name);
      box.setAttribute('part', `slot-${name}`);
      if (name === 'header') sr.prepend(box);
      else sr.append(box);
    }
    put(box, `${p.currentValue}|${p.format}`, () => make(context()));
  }
  const preview = sr.querySelector('.preview');
  const custom = defs.preview;
  if (preview && custom)
    put(preview, `${p.currentValue}|${p.format}`, () => custom(context()));
}
function renders(host: Host): void {
  const r = rec(host);
  const sr = host.shadowRoot!;
  const c = priv(host).color;
  const dragging = Boolean(priv(host).gesture);
  const focused = sr.activeElement
    ?.closest('[data-panel]')
    ?.getAttribute('data-panel');
  const spots: [string, string, string, { x: number; y: number }][] = [
    [
      'area',
      '.area .thumb',
      'renderAreaHandle',
      { x: c.s / 100, y: 1 - c.v / 100 },
    ],
    ['hue', '.hue .thumb', 'renderThumb', { x: c.h / 360, y: 0.5 }],
    ['alpha', '.alpha .thumb', 'renderThumb', { x: c.a, y: 0.5 }],
  ];
  for (const [panel, selector, prop, position] of spots) {
    const fn = r[prop] as ((s: Rec) => Content) | undefined;
    const el = sr.querySelector(selector);
    if (!el || !fn) continue;
    const state = {
      panel,
      value: priv(host).currentValue,
      position,
      dragging,
      focused: focused === panel,
    };
    put(el, JSON.stringify(state), () => fn(state));
  }
}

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
