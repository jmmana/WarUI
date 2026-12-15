import {
  colorScale,
  contrastRatio,
  contrastReport,
  createTheme,
  definePalette,
  exportTokens as exportBaseTokens,
  fontScale,
  paletteTokens,
  palettes,
  themes,
  type BrandInput,
  type BrandTheme,
  type ColorPalette,
  type ContrastCheck,
  type ExportOptions,
  type PaletteKind,
  type PaletteName,
} from '@warlockcode/warui-themes';

export {
  colorScale,
  contrastRatio,
  contrastReport,
  createTheme,
  definePalette,
  fontScale,
  paletteTokens,
  palettes,
  themes,
  type BrandInput,
  type BrandTheme,
  type ColorPalette,
  type ContrastCheck,
  type ExportOptions,
  type PaletteKind,
  type PaletteName,
};

export const COPY_THEMES = ['auto', 'light', 'dark', 'high-contrast'] as const;
export const COPY_DENSITIES = ['compact', 'comfortable', 'spacious'] as const;
/** Stable CSS custom states and `data-state` tokens reflected by `war-copy-button`. */
export const COPY_STATES = [
  'idle',
  'success',
  'error',
  'hovered',
  'focused',
  'selected',
  'disabled',
  'loading',
  'empty',
] as const;
/** Stable exposed `::part()` names of `war-copy-button`. */
export const COPY_PARTS = [
  'base',
  'header',
  'start',
  'copy-icon',
  'icon',
  'error-icon',
  'spinner',
  'label',
  'hint',
  'count',
  'end',
  'tooltip',
  'preview',
  'manual',
  'reason',
  'empty',
  'status',
] as const;

export type WarCopyTheme = (typeof COPY_THEMES)[number];
export type ResolvedCopyTheme = Exclude<WarCopyTheme, 'auto'>;
export type WarCopyDensity = (typeof COPY_DENSITIES)[number];
export type WarCopyCssState = (typeof COPY_STATES)[number];
export type WarCopyPart = (typeof COPY_PARTS)[number];

/** A documented `--war-copy-*` design token and its default value. */
export interface CopyButtonToken {
  name: string;
  /** Default value built from base `--war-*` tokens; empty when role-derived. */
  default: string;
  description: string;
}

/** Stable token contract for `war-copy-button` and its toast portal. */
export const copyButtonTokens: readonly CopyButtonToken[] = [
  {
    name: '--war-copy-button-background',
    default: '',
    description: 'Custom background; overrides the tone and appearance fill.',
  },
  {
    name: '--war-copy-button-foreground',
    default: '',
    description: 'Custom foreground; overrides the tone and appearance text.',
  },
  {
    name: '--war-copy-button-border',
    default: '',
    description:
      'Custom border colour; overrides the tone and appearance stroke.',
  },
  {
    name: '--war-copy-button-border-width',
    default: 'var(--war-border-width)',
    description: 'Border width; doubled in high-contrast theme.',
  },
  {
    name: '--war-copy-button-radius',
    default: 'var(--war-radius-md)',
    description: 'Corner radius; overrides the shape attribute.',
  },
  {
    name: '--war-copy-button-padding-inline',
    default: 'var(--war-control-padding-inline, var(--war-space-md))',
    description: 'Inline padding; density adjusts it.',
  },
  {
    name: '--war-copy-button-padding-block',
    default: 'var(--war-space-xs)',
    description: 'Block padding; density adjusts it.',
  },
  {
    name: '--war-copy-button-gap',
    default: 'var(--war-space-xs)',
    description:
      'Space between icon, label, hint and counter; density adjusts it.',
  },
  {
    name: '--war-copy-button-min-block-size',
    default: 'var(--war-control-block-size)',
    description:
      'Minimum button block size; size and coarse pointers adjust it.',
  },
  {
    name: '--war-copy-button-font-family',
    default: 'var(--war-font-family)',
    description: 'Font family of the button label and controls.',
  },
  {
    name: '--war-copy-button-font-size',
    default: 'var(--war-font-size-md)',
    description: 'Font size; size and fontScale adjust it.',
  },
  {
    name: '--war-copy-button-font-weight',
    default: 'var(--war-font-weight-semibold)',
    description: 'Font weight of the button label.',
  },
  {
    name: '--war-copy-button-numeric',
    default: 'tabular-nums',
    description:
      'Numeric figure style (`font-variant-numeric`) for counters and numbers.',
  },
  {
    name: '--war-copy-button-shadow',
    default: 'var(--war-elevation-none, none)',
    description: 'Button elevation shadow.',
  },
  {
    name: '--war-copy-button-tooltip-background',
    default: 'var(--war-color-on-surface)',
    description: 'Tooltip background colour.',
  },
  {
    name: '--war-copy-button-tooltip-foreground',
    default: 'var(--war-color-surface)',
    description: 'Tooltip text colour.',
  },
  {
    name: '--war-copy-button-tooltip-radius',
    default: 'var(--war-radius-md)',
    description: 'Tooltip corner radius.',
  },
  {
    name: '--war-copy-button-tooltip-shadow',
    default: 'var(--war-elevation-sm, none)',
    description: 'Tooltip elevation shadow.',
  },
  {
    name: '--war-copy-button-overlay-offset',
    default: 'var(--war-space-xs)',
    description: 'Distance of `overlay` from the corner of the parent.',
  },
  {
    name: '--war-copy-button-adornment-offset',
    default: 'var(--war-space-xs)',
    description: 'Distance of `adornment` from the end of the field.',
  },
  {
    name: '--war-copy-button-hint-max-size',
    default: '8ch',
    description: 'Maximum width of `hint` before ellipsis truncation.',
  },
  {
    name: '--war-copy-button-animation-duration',
    default: 'var(--war-duration-slow)',
    description: 'Length of the pulse/draw animation.',
  },
  {
    name: '--war-copy-button-preview-font-family',
    default: 'var(--war-font-mono, monospace)',
    description: 'Font family of the copied text preview.',
  },
  {
    name: '--war-copy-button-preview-color',
    default: 'currentColor',
    description:
      'Text colour of the copied preview; can bind to palette tokens.',
  },
  {
    name: '--war-copy-button-status-accent',
    default: 'var(--war-color-primary)',
    description:
      'Accent colour for status indicators; can bind to palette tokens.',
  },
  {
    name: '--war-copy-toast-background',
    default: 'var(--war-color-on-surface)',
    description:
      'Toast background (toasts live in the page, not the shadow root).',
  },
  {
    name: '--war-copy-toast-foreground',
    default: 'var(--war-color-surface)',
    description: 'Toast text colour.',
  },
  {
    name: '--war-copy-toast-radius',
    default: 'var(--war-radius-md)',
    description: 'Toast corner radius.',
  },
];

export const COPY_BUTTON_TOKENS = copyButtonTokens;

// ---- Ancestor / shadow-boundary traversal --------------------------------

function parentOf(node: Node): Node | null {
  const root = node as Partial<ShadowRoot>;
  return node.parentNode ?? root.host ?? null;
}

/** Walks ancestors crossing shadow roots and returns the first defined result. */
export function nearestAncestor<T>(
  host: Element,
  read: (element: Element) => T | undefined,
): T | undefined {
  for (let node = parentOf(host); node; node = parentOf(node)) {
    if (node.nodeType !== 1) continue;
    const found = read(node as Element);
    if (found !== undefined) return found;
  }
  return undefined;
}

function parseResolvedTheme(
  value: string | null,
): ResolvedCopyTheme | undefined {
  return value === 'light' || value === 'dark' || value === 'high-contrast'
    ? value
    : undefined;
}

/**
 * Resolves the effective theme of `host`. An explicit `theme` (other than
 * `auto`) wins; otherwise the nearest `data-war-theme` or `data-theme`
 * ancestor wins, followed by the system `prefers-color-scheme`.
 */
export function resolveCopyTheme(
  host: Element,
  theme: WarCopyTheme,
  prefersDark: boolean,
): ResolvedCopyTheme {
  if (theme !== 'auto') return theme;
  const selfAttr =
    parseResolvedTheme(host.getAttribute('data-war-theme')) ??
    parseResolvedTheme(host.getAttribute('data-theme'));
  if (selfAttr) return selfAttr;
  const region = nearestAncestor(
    host,
    (el) =>
      parseResolvedTheme(el.getAttribute('data-war-theme')) ??
      parseResolvedTheme(el.getAttribute('data-theme')),
  );
  return region ?? (prefersDark ? 'dark' : 'light');
}

const DENSITY_MAP: Record<string, WarCopyDensity> = {
  compact: 'compact',
  normal: 'comfortable',
  comfortable: 'comfortable',
  spacious: 'spacious',
};

/** Density inherited from the nearest `data-war-density` / `data-density` ancestor. */
export function inheritedCopyDensity(
  host: Element,
): WarCopyDensity | undefined {
  return nearestAncestor(host, (el) => {
    const raw =
      el.getAttribute('data-war-density') ?? el.getAttribute('data-density');
    return raw !== null ? DENSITY_MAP[raw] : undefined;
  });
}

// ---- Theme fallback CSS (reads palettes from @warlockcode/warui-themes) ---

function themeDeclLines(
  palette: Record<string, string>,
  prefix: '--_war-cb-' | '--war-color-',
): string {
  return Object.entries(palette)
    .map(([key, value]) => `${prefix}${key}: ${value};`)
    .join(' ');
}

/**
 * Generates CSS rules that bind internal `--_war-cb-*` fallbacks (and explicit
 * `:host([data-war-theme])` / `:host([data-theme])` overrides) to the palettes
 * shipped by `@warlockcode/warui-themes`.
 */
export function buildCopyThemeCss(): string {
  const light = themes.light;
  const dark = themes.dark;
  const hc = themes['high-contrast'];
  return [
    `:host { ${themeDeclLines(light, '--_war-cb-')} }`,
    `:host([data-war-theme='light']), :host([data-theme='light']) { ${themeDeclLines(light, '--_war-cb-')} ${themeDeclLines(light, '--war-color-')} }`,
    `:host(:state(theme-light)) { ${themeDeclLines(light, '--_war-cb-')} }`,
    `:host([data-war-theme='dark']), :host([data-theme='dark']) { ${themeDeclLines(dark, '--_war-cb-')} ${themeDeclLines(dark, '--war-color-')} }`,
    `:host(:state(theme-dark)) { ${themeDeclLines(dark, '--_war-cb-')} }`,
    `:host([data-war-theme='high-contrast']), :host([data-theme='high-contrast']) { ${themeDeclLines(hc, '--_war-cb-')} ${themeDeclLines(hc, '--war-color-')} }`,
    `:host(:state(theme-high-contrast)) { ${themeDeclLines(hc, '--_war-cb-')} }`,
    `@media (prefers-color-scheme: dark) { :host(:not([data-war-theme]):not([data-theme]):not(:state(theme-light)):not(:state(theme-high-contrast))) { ${themeDeclLines(dark, '--_war-cb-')} } }`,
  ].join('\n');
}

// ---- Brand theming kit ---------------------------------------------------

/**
 * Builds a complete theme from brand inputs (`color`, `radius`, `font`,
 * `scheme`), checks contrast including copy-button surface/outline states, and
 * emits plain `--war-*` and `--war-copy-button-*` tokens.
 */
export function createCopyButtonTheme(brand: BrandInput): BrandTheme {
  const base = createTheme(brand);
  const tokens: Record<string, string> = { ...base.tokens };
  if (brand.radius !== undefined && tokens['--war-radius-md']) {
    tokens['--war-copy-button-radius'] = tokens['--war-radius-md'];
  }
  if (brand.font !== undefined && tokens['--war-font-family']) {
    tokens['--war-copy-button-font-family'] = tokens['--war-font-family'];
  }
  if (tokens['--war-color-primary']) {
    tokens['--war-copy-button-background'] = tokens['--war-color-primary'];
  }
  if (tokens['--war-color-on-primary']) {
    tokens['--war-copy-button-foreground'] = tokens['--war-color-on-primary'];
  }
  if (tokens['--war-color-primary']) {
    tokens['--war-copy-button-border'] = tokens['--war-color-primary'];
  }
  return {
    tokens,
    contrast: base.contrast,
    ok: base.ok,
    css(scope = ':root') {
      if (!/^[\w\s.#:[\]="'>*-]+$/.test(scope))
        throw new TypeError(`Invalid scope selector: ${scope}`);
      const lines = Object.entries(tokens).map(([n, v]) => `  ${n}: ${v};`);
      return `${scope} {\n${lines.join('\n')}\n}\n`;
    },
  };
}

/** Parses an attribute string (`#hex` or JSON `BrandInput`) or `BrandInput` object. */
export function parseBrandInput(
  input: string | BrandInput | undefined,
): BrandInput | undefined {
  if (!input) return undefined;
  if (typeof input === 'object') return input;
  const trimmed = input.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed) as Partial<BrandInput>;
      if (typeof parsed.color === 'string') return parsed as BrandInput;
    } catch {
      return undefined;
    }
    return undefined;
  }
  return { color: trimmed };
}

// ---- Palettes ------------------------------------------------------------

/**
 * Generates `--war-palette-1..N` tokens plus copy-button preview & status
 * accent bindings from a built-in or custom palette.
 */
export function paletteThemeTokens(
  palette: PaletteName | ColorPalette,
  count = 5,
): Record<string, string> {
  const tokens = paletteTokens(palette, count);
  const scale = colorScale(palette, Math.max(count, 3));
  if (scale[0])
    tokens['--war-copy-button-status-accent'] =
      scale[scale.length - 1] ?? scale[0];
  if (scale[1] ?? scale[0])
    tokens['--war-copy-button-preview-color'] =
      scale[Math.min(2, scale.length - 1)] ?? scale[0] ?? '';
  return tokens;
}

// ---- Safe CSS serialization & CSP / Nonce sheets -------------------------

const TOKEN_NAME_RE = /^--[a-z][a-z0-9-]*$/i;
const UNSAFE_CSS_VALUE_RE = /[;{}<>]/;

/** Sanitizes a custom-property map and serializes it into a CSS rule block. */
export function tokensToCss(
  selector: string,
  tokens: Readonly<Record<string, string>>,
): string {
  const entries = Object.entries(tokens).filter(
    ([name, value]) =>
      TOKEN_NAME_RE.test(name) &&
      typeof value === 'string' &&
      value.trim() !== '' &&
      !UNSAFE_CSS_VALUE_RE.test(value),
  );
  if (!entries.length) return '';
  const body = entries.map(([n, v]) => `  ${n}: ${v.trim()};`).join('\n');
  return `${selector} {\n${body}\n}`;
}

function getNonceFallback(explicit?: string): string | undefined {
  if (explicit && explicit.trim()) return explicit.trim();
  const winNonce = (globalThis as { litNonce?: unknown }).litNonce;
  return typeof winNonce === 'string' && winNonce.trim()
    ? winNonce.trim()
    : undefined;
}

const sheetRegistry = new WeakMap<
  Document | ShadowRoot,
  Map<string, CSSStyleSheet>
>();

/**
 * Applies CSS into `root` without inline `style=""` attributes. Uses
 * constructable `adoptedStyleSheets` when available (CSP-safe without inline
 * style tags), falling back to a `<style nonce="...">` element in legacy
 * environments or when `forceStyleElement` is requested.
 */
export function applyNonceSheet(
  root: Document | ShadowRoot,
  id: string,
  cssText: string,
  nonce?: string,
  options: { forceStyleElement?: boolean } = {},
): () => void {
  const doc = root instanceof Document ? root : root.ownerDocument;
  const resolvedNonce = getNonceFallback(nonce);
  const canAdopt =
    !options.forceStyleElement &&
    'adoptedStyleSheets' in root &&
    typeof CSSStyleSheet !== 'undefined' &&
    typeof CSSStyleSheet.prototype.replaceSync === 'function';

  if (canAdopt) {
    let map = sheetRegistry.get(root);
    if (!map) {
      map = new Map();
      sheetRegistry.set(root, map);
    }
    let sheet = map.get(id);
    if (!cssText.trim()) {
      if (sheet) {
        root.adoptedStyleSheets = root.adoptedStyleSheets.filter(
          (s) => s !== sheet,
        );
        map.delete(id);
      }
      return () => {};
    }
    if (!sheet) {
      sheet = new CSSStyleSheet();
      map.set(id, sheet);
      root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
    }
    sheet.replaceSync(cssText);
    return () => {
      if (!sheet) return;
      root.adoptedStyleSheets = root.adoptedStyleSheets.filter(
        (s) => s !== sheet,
      );
      map?.delete(id);
    };
  }

  // Fallback for environments without adoptedStyleSheets
  const container =
    root instanceof Document ? (root.head ?? root.documentElement) : root;
  const selector = `style[data-war-sheet="${id}"]`;
  const existing = container.querySelector<HTMLStyleElement>(selector);
  if (!cssText.trim()) {
    existing?.remove();
    return () => {};
  }
  const styleEl = existing ?? doc.createElement('style');
  styleEl.setAttribute('data-war-sheet', id);
  if (resolvedNonce) styleEl.setAttribute('nonce', resolvedNonce);
  else styleEl.removeAttribute('nonce');
  styleEl.textContent = cssText;
  if (!existing) container.append(styleEl);
  return () => {
    styleEl.remove();
  };
}

// ---- Scoped theming & portal inheritance ---------------------------------

export interface ThemeProviderOptions {
  theme?: ResolvedCopyTheme;
  density?: WarCopyDensity;
  brand?: BrandInput;
  palette?: PaletteName | ColorPalette;
  tokens?: Readonly<Record<string, string>>;
  nonce?: string;
}

const PORTAL_TOKEN_KEYS = [
  '--war-color-surface',
  '--war-color-on-surface',
  '--war-color-primary',
  '--war-color-on-primary',
  '--war-color-border',
  '--war-copy-toast-background',
  '--war-copy-toast-foreground',
  '--war-copy-toast-radius',
  '--war-radius-md',
  '--war-font-family',
] as const;

/**
 * Applies a scoped theme to a page region (`card`, `dialog`, container) without
 * mutating `:root`. Computes the diff against inherited/previous tokens so only
 * changed tokens are written, and can propagate themes to portalled content.
 */
export class ThemeProvider {
  private readonly target: HTMLElement;
  private written: Record<string, string> = {};
  private options: ThemeProviderOptions = {};
  private ownedThemeAttr = false;
  private ownedDensityAttr = false;

  constructor(target: HTMLElement, options: ThemeProviderOptions = {}) {
    this.target = target;
    this.apply(options);
  }

  /** Tokens currently written on the scope element (changed tokens only). */
  get writtenTokens(): Readonly<Record<string, string>> {
    return { ...this.written };
  }

  /** Updates the scoped theme; writes only tokens whose value changed. */
  apply(options: ThemeProviderOptions): Readonly<Record<string, string>> {
    this.options = { ...options };
    if (options.theme) {
      this.target.setAttribute('data-theme', options.theme);
      this.target.setAttribute('data-war-theme', options.theme);
      this.ownedThemeAttr = true;
    } else if (this.ownedThemeAttr) {
      this.target.removeAttribute('data-theme');
      this.target.removeAttribute('data-war-theme');
      this.ownedThemeAttr = false;
    }

    if (options.density) {
      this.target.setAttribute('data-war-density', options.density);
      this.ownedDensityAttr = true;
    } else if (this.ownedDensityAttr) {
      this.target.removeAttribute('data-war-density');
      this.ownedDensityAttr = false;
    }

    const desired: Record<string, string> = {};
    if (options.theme) {
      const palette = themes[options.theme];
      const parentTheme = nearestAncestor(
        this.target,
        (el) =>
          parseResolvedTheme(el.getAttribute('data-war-theme')) ??
          parseResolvedTheme(el.getAttribute('data-theme')),
      );
      const basePalette = parentTheme ? themes[parentTheme] : themes.light;
      for (const [k, v] of Object.entries(palette)) {
        if (
          options.theme !== parentTheme &&
          v !== basePalette[k as keyof typeof basePalette]
        ) {
          desired[`--war-color-${k}`] = v;
        } else if (
          !parentTheme &&
          options.theme !== 'light' &&
          v !== basePalette[k as keyof typeof basePalette]
        ) {
          desired[`--war-color-${k}`] = v;
        }
      }
    }
    if (options.brand) {
      const built = createCopyButtonTheme(options.brand);
      Object.assign(desired, built.tokens);
    }
    if (options.palette) {
      Object.assign(desired, paletteThemeTokens(options.palette));
    }
    if (options.tokens) {
      for (const [k, v] of Object.entries(options.tokens)) {
        if (TOKEN_NAME_RE.test(k) && v.trim() !== '') desired[k] = v.trim();
      }
    }

    // Diff against previously written and inherited computed values
    const win = this.target.ownerDocument.defaultView;
    const parentComputed =
      this.target.parentElement && win
        ? win.getComputedStyle(this.target.parentElement)
        : undefined;

    for (const prevKey of Object.keys(this.written)) {
      if (!(prevKey in desired)) {
        this.target.style.removeProperty(prevKey);
        delete this.written[prevKey];
      }
    }

    const changed: Record<string, string> = {};
    for (const [name, value] of Object.entries(desired)) {
      const inheritedValue = parentComputed?.getPropertyValue(name).trim();
      if (inheritedValue && inheritedValue === value) {
        if (name in this.written) {
          this.target.style.removeProperty(name);
          delete this.written[name];
        }
        continue;
      }
      if (this.written[name] !== value) {
        this.target.style.setProperty(name, value);
        this.written[name] = value;
        changed[name] = value;
      }
    }
    return changed;
  }

  /** Propagates this provider's theme and changed tokens to a portalled element. */
  inheritTo(portal: HTMLElement): () => void {
    return inheritPortalTheme(this.target, portal, this.options.nonce);
  }

  /** Removes all attributes and tokens written by this provider. */
  dispose(): void {
    for (const key of Object.keys(this.written)) {
      this.target.style.removeProperty(key);
    }
    this.written = {};
    if (this.ownedThemeAttr) {
      this.target.removeAttribute('data-theme');
      this.target.removeAttribute('data-war-theme');
      this.ownedThemeAttr = false;
    }
    if (this.ownedDensityAttr) {
      this.target.removeAttribute('data-war-density');
      this.ownedDensityAttr = false;
    }
    this.options = {};
  }
}

let portalCounter = 0;

/**
 * Copies the nearest theme (`data-theme` / `data-war-theme`), density, and
 * inherited custom properties from `owner` onto a portalled element (such as
 * a toast container outside the owner's DOM subtree) via a CSP-safe stylesheet
 * without touching inline `style=""` attributes. Returns a cleanup fn.
 */
export function inheritPortalTheme(
  owner: Element,
  portal: HTMLElement,
  nonce?: string,
): () => void {
  const theme =
    parseResolvedTheme(owner.getAttribute('data-war-theme')) ??
    parseResolvedTheme(owner.getAttribute('data-theme')) ??
    nearestAncestor(
      owner,
      (el) =>
        parseResolvedTheme(el.getAttribute('data-war-theme')) ??
        parseResolvedTheme(el.getAttribute('data-theme')),
    );
  const density =
    owner.getAttribute('data-war-density') ??
    owner.getAttribute('data-density') ??
    nearestAncestor(
      owner,
      (el) =>
        el.getAttribute('data-war-density') ?? el.getAttribute('data-density'),
    );

  const prevTheme = portal.getAttribute('data-war-theme');
  const prevDataTheme = portal.getAttribute('data-theme');
  const prevDensity = portal.getAttribute('data-war-density');

  if (theme) {
    portal.setAttribute('data-war-theme', theme);
    portal.setAttribute('data-theme', theme);
  }
  if (density) portal.setAttribute('data-war-density', density);

  const portalTokens: Record<string, string> = {};
  const win = owner.ownerDocument.defaultView;
  const computed = win ? win.getComputedStyle(owner) : undefined;
  const themePalette = theme ? themes[theme] : undefined;

  if (themePalette) {
    for (const [k, v] of Object.entries(themePalette)) {
      const prop = `--war-color-${k}`;
      const val = computed?.getPropertyValue(prop).trim() || v;
      portalTokens[prop] = val;
    }
  }
  for (const prop of PORTAL_TOKEN_KEYS) {
    const val = computed?.getPropertyValue(prop).trim();
    if (val) portalTokens[prop] = val;
  }

  portalCounter += 1;
  const portalId = `p${portalCounter}`;
  let clearSheet: (() => void) | undefined;
  if (Object.keys(portalTokens).length > 0) {
    portal.setAttribute('data-war-portal', portalId);
    const css = tokensToCss(`[data-war-portal="${portalId}"]`, portalTokens);
    clearSheet = applyNonceSheet(
      portal.ownerDocument,
      `war-portal-${portalId}`,
      css,
      nonce,
    );
  }

  return () => {
    clearSheet?.();
    portal.removeAttribute('data-war-portal');
    if (prevTheme === null) portal.removeAttribute('data-war-theme');
    else portal.setAttribute('data-war-theme', prevTheme);
    if (prevDataTheme === null) portal.removeAttribute('data-theme');
    else portal.setAttribute('data-theme', prevDataTheme);
    if (prevDensity === null) portal.removeAttribute('data-war-density');
    else portal.setAttribute('data-war-density', prevDensity);
  };
}

// ---- Token export --------------------------------------------------------

/**
 * Exports all design tokens (base `--war-*` tokens plus `--war-copy-button-*`
 * and `--war-copy-toast-*` defaults) as plain CSS text for design tools.
 * Includes contrast data by default (`contrast: true`).
 */
export function exportTokens(
  theme: keyof typeof themes = 'light',
  scope = ':root',
  options: ExportOptions = {},
): string {
  const includeComponents = options.components ?? true;
  const includeContrast = options.contrast ?? true;
  const baseCss = exportBaseTokens(theme, scope, {
    components: false,
    contrast: includeContrast,
  });
  if (!includeComponents) return baseCss;
  const componentLines = copyButtonTokens
    .filter((token) => token.default !== '')
    .map((token) => `  ${token.name}: ${token.default};`);
  const closingIndex = baseCss.lastIndexOf('\n}');
  if (closingIndex === -1) return baseCss;
  return `${baseCss.slice(0, closingIndex)}\n${componentLines.join('\n')}${baseCss.slice(closingIndex)}`;
}
