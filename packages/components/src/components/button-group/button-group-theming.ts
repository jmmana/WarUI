import { unsafeCSS, type CSSResult } from 'lit';
import {
  colorScale,
  contrastRatio,
  contrastReport,
  createTheme as createBaseBrandTheme,
  definePalette,
  fontScale,
  paletteTokens,
  palettes,
  themes,
  type BrandInput,
  type ColorPalette,
  type ContrastCheck,
  type PaletteName,
} from '@warlockcode/warui-themes';

export {
  colorScale,
  contrastRatio,
  contrastReport,
  definePalette,
  fontScale,
  paletteTokens,
  palettes,
  themes,
  type BrandInput,
  type ColorPalette,
  type ContrastCheck,
  type PaletteName,
};

export const BUTTON_GROUP_THEMES = ['light', 'dark', 'auto', 'high-contrast'] as const;
export const BUTTON_GROUP_DENSITIES = ['compact', 'comfortable', 'spacious'] as const;

/** States reflected on the host as `:state()` and `data-state`. The set is stable. */
export const BUTTON_GROUP_STATES = [
  'hovered',
  'selected',
  'focused',
  'disabled',
  'loading',
  'empty',
] as const;

/** Stable list of exposed CSS shadow parts on `war-button-group`. */
export const BUTTON_GROUP_PARTS = [
  'group',
  'header',
  'label',
  'caption',
  'button',
  'trigger',
  'clear',
  'separator',
  'indicator',
  'panel',
  'menu-item',
  'tooltip',
  'reason',
  'confirm',
  'confirm-accept',
  'confirm-cancel',
  'undo',
  'undo-button',
  'feedback',
  'empty',
] as const;

export type WarButtonGroupTheme = (typeof BUTTON_GROUP_THEMES)[number];
export type WarButtonGroupDensity = (typeof BUTTON_GROUP_DENSITIES)[number];
export type WarButtonGroupState = (typeof BUTTON_GROUP_STATES)[number];
export type WarButtonGroupPart = (typeof BUTTON_GROUP_PARTS)[number];
export type WarButtonGroupResolvedTheme = Exclude<WarButtonGroupTheme, 'auto'>;

/** Non-colour marker cues paired with palette entries so colour is never the sole cue. */
export const BUTTON_GROUP_PALETTE_MARKERS = ['●', '▲', '■', '◆', '★', '✕', '○', '◈'] as const;

export const BUTTON_GROUP_PALETTE_ALIASES = {
  sequential: 'blues',
  diverging: 'orange-blue',
  categorical: 'brand',
  accessible: 'okabe-ito',
} as const satisfies Record<string, PaletteName>;

export type WarButtonGroupPaletteName =
  | PaletteName
  | keyof typeof BUTTON_GROUP_PALETTE_ALIASES;

/** Documented `--war-button-group-*` design token descriptor. */
export interface WarButtonGroupToken {
  readonly name: string;
  readonly default: string;
  readonly description: string;
}

/** Stable design token contract for `war-button-group`. */
export const BUTTON_GROUP_TOKENS: readonly WarButtonGroupToken[] = [
  {
    name: '--war-button-group-background',
    default: 'transparent',
    description: 'Container background of the button group.',
  },
  {
    name: '--war-button-group-surface',
    default: 'var(--war-color-surface)',
    description: 'Surface background for sticky/floating groups, panels, confirm and undo bars.',
  },
  {
    name: '--war-button-group-foreground',
    default: 'var(--war-color-on-surface)',
    description: 'Foreground text colour for labels, captions and group surfaces.',
  },
  {
    name: '--war-button-group-border',
    default: 'var(--war-color-border)',
    description: 'Border colour for panels, prompts and dividers.',
  },
  {
    name: '--war-button-group-border-width',
    default: 'var(--war-border-width)',
    description: 'Border width of the group, triggers and overlays.',
  },
  {
    name: '--war-button-group-radius',
    default: 'var(--war-radius-md)',
    description: 'Corner radius of the group, attached corners, indicator and overlays.',
  },
  {
    name: '--war-button-group-gap',
    default: 'var(--war-space-sm)',
    description: 'Gap between unattached buttons.',
  },
  {
    name: '--war-button-group-padding-inline',
    default: 'var(--war-control-padding-inline)',
    description: 'Inline padding of group controls (density-aware).',
  },
  {
    name: '--war-button-group-padding-block',
    default: 'var(--war-space-xs)',
    description: 'Block padding of floating toolbars and overlays.',
  },
  {
    name: '--war-button-group-control-size',
    default: 'var(--war-control-block-size)',
    description: 'Minimum block size of buttons and triggers (density-aware).',
  },
  {
    name: '--war-button-group-shadow',
    default: 'var(--war-elevation-none)',
    description: 'Elevation shadow of the group container.',
  },
  {
    name: '--war-button-group-floating-shadow',
    default: 'var(--war-elevation-md)',
    description: 'Elevation shadow of floating toolbars, popovers and menus.',
  },
  {
    name: '--war-button-group-font-family',
    default: 'var(--war-font-family)',
    description: 'Font family of the group, labels and triggers.',
  },
  {
    name: '--war-button-group-font-size',
    default: 'var(--war-font-size-md)',
    description: 'Base font size of the group.',
  },
  {
    name: '--war-button-group-font-weight',
    default: 'var(--war-font-weight-semibold)',
    description: 'Font weight of labels and group triggers.',
  },
  {
    name: '--war-button-group-line-height',
    default: 'var(--war-line-height-normal)',
    description: 'Line height of group text.',
  },
  {
    name: '--war-button-group-numeric',
    default: 'tabular-nums',
    description: 'Numeric typography style (font-variant-numeric) for labels and badge counts.',
  },
  {
    name: '--war-button-group-separator',
    default: 'var(--war-color-border)',
    description: 'Colour of decorative button separators.',
  },
  {
    name: '--war-button-group-selected-background',
    default: 'var(--war-color-primary)',
    description: 'Background colour of selected buttons and the sliding indicator.',
  },
  {
    name: '--war-button-group-selected-foreground',
    default: 'var(--war-color-on-primary)',
    description: 'Text colour of selected buttons.',
  },
  {
    name: '--war-button-group-badge-background',
    default: 'var(--war-color-danger)',
    description: 'Background colour of button badges.',
  },
  {
    name: '--war-button-group-badge-foreground',
    default: 'var(--war-color-on-danger)',
    description: 'Text colour of button badges.',
  },
  {
    name: '--war-button-group-tooltip-background',
    default: 'var(--war-color-on-surface)',
    description: 'Background colour of the group tooltip.',
  },
  {
    name: '--war-button-group-tooltip-foreground',
    default: 'var(--war-color-surface)',
    description: 'Text colour of the group tooltip.',
  },
  {
    name: '--war-button-group-focus-ring-width',
    default: 'var(--war-focus-width)',
    description: 'Width of focus rings inside the group.',
  },
  {
    name: '--war-button-group-focus-ring-color',
    default: 'var(--war-color-focus-ring)',
    description: 'Colour of focus rings inside the group.',
  },
  {
    name: '--war-button-group-offset',
    default: '0px',
    description: 'Sticky edge offset when sticky is top or bottom.',
  },
] as const;

/** Key-value map of all documented `--war-button-group-*` token defaults. */
export const BUTTON_GROUP_TOKEN_DEFAULTS: Readonly<Record<string, string>> =
  Object.fromEntries(BUTTON_GROUP_TOKENS.map((t) => [t.name, t.default]));

const SAFE_CSS_VALUE = /^[^;{}<>"'\\]{1,240}$/;
const SAFE_SELECTOR = /^[a-zA-Z0-9\s:.,#\[\]="'_>-]{1,120}$/;

/** Validates a CSS custom property value so injection is impossible. */
export function sanitizeCssValue(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  return trimmed && SAFE_CSS_VALUE.test(trimmed) ? trimmed : undefined;
}

/** Validates a CSS selector string. */
export function sanitizeSelector(selector: unknown, fallback = ':root'): string {
  if (typeof selector !== 'string') return fallback;
  const trimmed = selector.trim();
  return trimmed && SAFE_SELECTOR.test(trimmed) ? trimmed : fallback;
}

/** Builds `:host` theme CSS rules from `@warlockcode/warui-themes` without literal colours. */
export function buttonGroupThemeStyles(): CSSResult {
  const rules: string[] = [];
  for (const name of ['light', 'dark', 'high-contrast'] as const) {
    const palette = themes[name];
    const decls = Object.entries(palette)
      .map(([key, value]) => `--war-color-${key}: ${value};`)
      .join(' ');
    rules.push(
      `:host([data-war-theme='${name}']), :host([data-region-theme='${name}']) { ${decls} }`,
    );
  }
  return unsafeCSS(rules.join('\n'));
}

function parentOf(node: Node): Node | null {
  const root = node as Partial<ShadowRoot>;
  return node.parentNode ?? root.host ?? null;
}

function nearestAncestor<T>(
  host: Element,
  read: (element: Element) => T | undefined,
  owner?: Element | null,
): T | undefined {
  const visited = new Set<Node>();
  const scan = (start: Node | null): T | undefined => {
    for (let node: Node | null = start; node && !visited.has(node); node = parentOf(node)) {
      visited.add(node);
      if (node.nodeType !== 1) continue;
      const found = read(node as Element);
      if (found !== undefined) return found;
    }
    return undefined;
  };
  return scan(parentOf(host)) ?? (owner ? scan(owner) : undefined);
}

/** Reads `data-war-theme` or `data-theme` on an element if it is a valid theme name. */
export function readRegionTheme(
  element: Element,
): { theme: WarButtonGroupResolvedTheme; source: 'war' | 'data' } | undefined {
  const war = element.getAttribute('data-war-theme');
  if (war === 'light' || war === 'dark' || war === 'high-contrast') {
    return { theme: war, source: 'war' };
  }
  const plain = element.getAttribute('data-theme');
  if (plain === 'light' || plain === 'dark' || plain === 'high-contrast') {
    return { theme: plain, source: 'data' };
  }
  return undefined;
}

/**
 * Resolves the effective theme for `host`. Explicit `theme` wins; `auto` follows
 * the nearest `data-war-theme` / `data-theme` ancestor (or `owner` for portals),
 * then the system preference.
 */
export function resolveButtonGroupTheme(
  host: Element,
  theme: WarButtonGroupTheme,
  prefersDark: boolean,
  owner?: Element | null,
): WarButtonGroupResolvedTheme {
  if (theme !== 'auto') return theme;
  const ownDataTheme = readRegionTheme(host);
  if (ownDataTheme?.source === 'data') return ownDataTheme.theme;
  const region = nearestAncestor(host, readRegionTheme, owner);
  return region?.theme ?? (prefersDark ? 'dark' : 'light');
}

/**
 * Returns the nearest inherited region theme when it comes from `data-theme`
 * (without `data-war-theme`), so CSS variables apply even without global theme sheets.
 */
export function inheritedDataThemeOnly(
  host: Element,
  owner?: Element | null,
): WarButtonGroupResolvedTheme | undefined {
  const own = readRegionTheme(host);
  if (own?.source === 'data') return own.theme;
  const region = nearestAncestor(host, readRegionTheme, owner);
  return region?.source === 'data' ? region.theme : undefined;
}

/** Resolves inherited density from the nearest `data-war-density` or `data-density` ancestor. */
export function inheritedButtonGroupDensity(
  host: Element,
  owner?: Element | null,
): WarButtonGroupDensity | undefined {
  const map: Record<string, WarButtonGroupDensity> = {
    compact: 'compact',
    normal: 'comfortable',
    comfortable: 'comfortable',
    spacious: 'spacious',
  };
  return nearestAncestor(
    host,
    (element) => {
      const value =
        element.getAttribute('data-war-density') ??
        element.getAttribute('data-density');
      return value !== null ? map[value] : undefined;
    },
    owner,
  );
}

/** Brand theme configuration for `createTheme()`. */
export interface WarButtonGroupBrand extends BrandInput {
  /** Optional border width override (e.g. `2px`). */
  borderWidth?: string;
}

/** Complete generated brand theme with contrast checks and plain CSS output. */
export interface WarButtonGroupBrandTheme {
  readonly tokens: Record<string, string>;
  readonly contrast: readonly ContrastCheck[];
  readonly ok: boolean;
  readonly failing: readonly string[];
  css(scope?: string): string;
}

/**
 * Generates a complete token-based theme for `war-button-group` from minimal
 * brand inputs (colour, radius, font, scheme) and reports WCAG contrast checks
 * across all states.
 */
export function createTheme(brand: WarButtonGroupBrand): WarButtonGroupBrandTheme {
  const base = createBaseBrandTheme(brand);
  const scheme = brand.scheme ?? 'light';
  const palette = themes[scheme];
  const tokens: Record<string, string> = {
    ...base.tokens,
    '--war-button-group-selected-background': base.tokens['--war-color-primary'] ?? palette.primary,
    '--war-button-group-selected-foreground':
      base.tokens['--war-color-on-primary'] ?? palette['on-primary'],
    '--war-button-group-focus-ring-color':
      base.tokens['--war-color-focus-ring'] ?? palette['focus-ring'],
    '--war-button-group-surface': palette.surface,
    '--war-button-group-foreground': palette['on-surface'],
    '--war-button-group-border': palette.border,
  };
  if (base.tokens['--war-radius-md']) {
    tokens['--war-button-group-radius'] = base.tokens['--war-radius-md'];
  }
  if (base.tokens['--war-font-family']) {
    tokens['--war-button-group-font-family'] = base.tokens['--war-font-family'];
  }
  const bw = sanitizeCssValue(brand.borderWidth);
  if (bw) tokens['--war-button-group-border-width'] = bw;

  const disabledRatio =
    Math.round((contrastRatio(palette['on-disabled'], palette.disabled) ?? 0) * 100) / 100;
  const contrast: ContrastCheck[] = [
    ...base.contrast,
    {
      name: 'disabled text on disabled surface',
      foreground: palette['on-disabled'],
      background: palette.disabled,
      ratio: disabledRatio,
      required: 3,
      pass: disabledRatio >= 3,
    },
  ];
  const failing = contrast.filter((c) => !c.pass).map((c) => c.name);
  const ok = failing.length === 0;
  return {
    tokens,
    contrast,
    ok,
    failing,
    css(scope = ':root') {
      const target = sanitizeSelector(scope, '');
      if (!target) throw new TypeError(`Invalid scope selector: ${String(scope)}`);
      const lines = Object.entries(tokens).map(([name, value]) => `  ${name}: ${value};`);
      return `${target} {\n${lines.join('\n')}\n}\n`;
    },
  };
}

/** Alias of `createTheme()` explicitly scoped to button group theming. */
export const createButtonGroupTheme = createTheme;

/** Resolves a built-in palette name or alias, or returns a custom `ColorPalette`. */
export function resolvePaletteSpec(
  palette: WarButtonGroupPaletteName | ColorPalette,
): ColorPalette {
  if (typeof palette !== 'string') return palette;
  const mapped =
    palette in BUTTON_GROUP_PALETTE_ALIASES
      ? BUTTON_GROUP_PALETTE_ALIASES[palette as keyof typeof BUTTON_GROUP_PALETTE_ALIASES]
      : (palette as PaletteName);
  const found = palettes[mapped];
  if (!found) throw new RangeError(`Unknown palette: ${palette}`);
  return found;
}

/** Computes a readable foreground token colour (from the active theme) for a swatch. */
export function readableForegroundFor(
  swatch: string,
  scheme: WarButtonGroupResolvedTheme = 'light',
): string {
  const candidateA = themes[scheme]['on-primary'];
  const candidateB = themes[scheme]['on-surface'];
  const ratioA = contrastRatio(swatch, candidateA) ?? 0;
  const ratioB = contrastRatio(swatch, candidateB) ?? 0;
  if (Math.max(ratioA, ratioB) >= 4.5) {
    return ratioA >= ratioB ? candidateA : candidateB;
  }
  const lightFallback = themes.light['on-primary'];
  const darkFallback = themes.light['on-surface'];
  return (contrastRatio(swatch, lightFallback) ?? 0) >=
    (contrastRatio(swatch, darkFallback) ?? 0)
    ? lightFallback
    : darkFallback;
}

/**
 * Generates palette tokens and per-button contrast-safe foregrounds + non-colour
 * marker cues for `count` items.
 */
export function buttonGroupPaletteScale(
  palette: WarButtonGroupPaletteName | ColorPalette,
  count: number,
  scheme: WarButtonGroupResolvedTheme = 'light',
): {
  kind: ColorPalette['kind'];
  colorBlindSafe: boolean;
  tokens: Record<string, string>;
  entries: readonly {
    background: string;
    foreground: string;
    marker: string;
    token: string;
  }[];
} {
  const spec = resolvePaletteSpec(palette);
  const colors = colorScale(spec, count);
  const tokens: Record<string, string> = {};
  const entries = colors.map((background, index) => {
    const token = `--war-button-group-palette-${index + 1}`;
    tokens[token] = background;
    const foreground = readableForegroundFor(background, scheme);
    const marker =
      BUTTON_GROUP_PALETTE_MARKERS[index % BUTTON_GROUP_PALETTE_MARKERS.length] ?? '●';
    return { background, foreground, marker, token };
  });
  return {
    kind: spec.kind,
    colorBlindSafe: spec.colorBlindSafe,
    tokens,
    entries,
  };
}

/** Applies `--war-*` tokens via CSSOM onto `target` and returns a disposer. */
export function applyButtonGroupTokens(
  target: HTMLElement,
  tokens: Readonly<Record<string, string>>,
): () => void {
  const previous = new Map<string, string>();
  for (const [key, value] of Object.entries(tokens)) {
    if (!key.startsWith('--war-')) continue;
    const safe = sanitizeCssValue(value);
    if (!safe) continue;
    previous.set(key, target.style.getPropertyValue(key));
    target.style.setProperty(key, safe);
  }
  return () => {
    for (const [key, prev] of previous) {
      if (prev) target.style.setProperty(key, prev);
      else target.style.removeProperty(key);
    }
  };
}

export interface ThemeProviderOptions {
  theme?: WarButtonGroupResolvedTheme;
  density?: WarButtonGroupDensity;
  tokens?: Readonly<Record<string, string>>;
}

/**
 * Scoped theme and token controller for a region container (card, dialog, panel).
 * Only writes changed tokens, supports nested overrides and portal inheritance,
 * and cleans up without global side effects.
 */
export class ThemeProvider {
  private prevTheme: string | null = null;
  private prevWarTheme: string | null = null;
  private prevDensity: string | null = null;
  private prevWarDensity: string | null = null;
  private readonly prevTokens = new Map<string, string>();
  private appliedKeys = new Set<string>();
  private disposed = false;

  constructor(
    private readonly container: HTMLElement,
    private options: ThemeProviderOptions = {},
  ) {
    this.prevTheme = container.getAttribute('data-theme');
    this.prevWarTheme = container.getAttribute('data-war-theme');
    this.prevDensity = container.getAttribute('data-density');
    this.prevWarDensity = container.getAttribute('data-war-density');
    this.applyOptions(options);
  }

  private applyOptions(next: ThemeProviderOptions): void {
    if (this.disposed) return;
    if (next.theme) {
      this.container.setAttribute('data-theme', next.theme);
      this.container.setAttribute('data-war-theme', next.theme);
    }
    if (next.density) {
      this.container.setAttribute('data-density', next.density);
      this.container.setAttribute('data-war-density', next.density);
    }
    const desired = new Map<string, string>();
    if (next.tokens) {
      for (const [key, raw] of Object.entries(next.tokens)) {
        if (!key.startsWith('--war-')) continue;
        const safe = sanitizeCssValue(raw);
        if (!safe) continue;
        // Skip writing tokens that already match their documented default.
        if (BUTTON_GROUP_TOKEN_DEFAULTS[key] === safe) continue;
        desired.set(key, safe);
      }
    }
    for (const oldKey of this.appliedKeys) {
      if (!desired.has(oldKey)) {
        const prev = this.prevTokens.get(oldKey) ?? '';
        if (prev) this.container.style.setProperty(oldKey, prev);
        else this.container.style.removeProperty(oldKey);
        this.appliedKeys.delete(oldKey);
      }
    }
    for (const [key, value] of desired) {
      if (!this.prevTokens.has(key)) {
        this.prevTokens.set(key, this.container.style.getPropertyValue(key));
      }
      if (this.container.style.getPropertyValue(key) !== value) {
        this.container.style.setProperty(key, value);
      }
      this.appliedKeys.add(key);
    }
    this.options = next;
  }

  /** Updates the scoped theme/tokens, writing only the delta. */
  setOptions(next: ThemeProviderOptions): void {
    this.applyOptions(next);
  }

  /**
   * Mirrors this region's resolved theme, density and changed `--war-*` tokens
   * onto a portalled container outside the DOM subtree, returning a disposer.
   */
  inheritTo(portal: HTMLElement): () => void {
    return inheritScopedTheme(portal, this.container);
  }

  /** Restores original attributes and custom properties on the container. */
  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    restoreAttr(this.container, 'data-theme', this.prevTheme);
    restoreAttr(this.container, 'data-war-theme', this.prevWarTheme);
    restoreAttr(this.container, 'data-density', this.prevDensity);
    restoreAttr(this.container, 'data-war-density', this.prevWarDensity);
    for (const key of this.appliedKeys) {
      const prev = this.prevTokens.get(key) ?? '';
      if (prev) this.container.style.setProperty(key, prev);
      else this.container.style.removeProperty(key);
    }
    this.appliedKeys.clear();
  }
}

function restoreAttr(el: Element, name: string, prev: string | null): void {
  if (prev === null) el.removeAttribute(name);
  else el.setAttribute(name, prev);
}

/**
 * Applies a scoped theme and only changed tokens to `container`, returning a
 * disposer with zero global side effects.
 */
export function applyButtonGroupThemeScope(
  container: HTMLElement,
  options: ThemeProviderOptions,
): () => void {
  const provider = new ThemeProvider(container, options);
  return () => provider.dispose();
}

/**
 * Copies the nearest resolved theme, density and inline `--war-*` token overrides
 * from `owner` (walking ancestors) onto a portalled element `portal`.
 */
export function inheritScopedTheme(
  portal: HTMLElement,
  owner: Element | null | undefined,
): () => void {
  if (!owner) return () => undefined;
  const prevTheme = portal.getAttribute('data-theme');
  const prevWarTheme = portal.getAttribute('data-war-theme');
  const prevDensity = portal.getAttribute('data-density');
  const prevWarDensity = portal.getAttribute('data-war-density');
  const prevTokens = new Map<string, string>();

  const ownTheme = readRegionTheme(owner);
  const resolvedTheme =
    ownTheme?.theme ??
    nearestAncestor(owner, readRegionTheme)?.theme;
  if (resolvedTheme) {
    portal.setAttribute('data-theme', resolvedTheme);
    portal.setAttribute('data-war-theme', resolvedTheme);
  }
  const density = inheritedButtonGroupDensity(owner) ??
    (() => {
      const own =
        owner.getAttribute('data-war-density') ?? owner.getAttribute('data-density');
      return own === 'compact' || own === 'comfortable' || own === 'spacious'
        ? own
        : undefined;
    })();
  if (density) {
    portal.setAttribute('data-density', density);
    portal.setAttribute('data-war-density', density);
  }

  // Collect changed `--war-*` inline styles along the owner chain (nearest wins).
  const chain: Element[] = [];
  for (let node: Node | null = owner; node; node = parentOf(node)) {
    if (node.nodeType === 1) chain.unshift(node as Element);
  }
  for (const el of chain) {
    const style = (el as HTMLElement).style;
    if (!style) continue;
    for (let i = 0; i < style.length; i++) {
      const prop = style.item(i);
      if (!prop.startsWith('--war-')) continue;
      const val = style.getPropertyValue(prop).trim();
      if (!val) continue;
      if (!prevTokens.has(prop)) {
        prevTokens.set(prop, portal.style.getPropertyValue(prop));
      }
      portal.style.setProperty(prop, val);
    }
  }

  return () => {
    restoreAttr(portal, 'data-theme', prevTheme);
    restoreAttr(portal, 'data-war-theme', prevWarTheme);
    restoreAttr(portal, 'data-density', prevDensity);
    restoreAttr(portal, 'data-war-density', prevWarDensity);
    for (const [prop, prev] of prevTokens) {
      if (prev) portal.style.setProperty(prop, prev);
      else portal.style.removeProperty(prop);
    }
  };
}

export interface WarButtonGroupTokenExportOptions {
  /** Base theme to include (`light` default, `dark`, or `high-contrast`). */
  theme?: WarButtonGroupResolvedTheme;
  /** CSS selector when `format` is `css` (default `:root`). */
  selector?: string;
  /** Optional token overrides (`--war-*`). */
  overrides?: Readonly<Record<string, string>>;
  /** Output format (`css` default or `json`). */
  format?: 'css' | 'json';
  /** Include WCAG contrast audit data (default `true`). */
  contrast?: boolean;
}

/**
 * Exports all documented `war-button-group` tokens and theme tokens as plain CSS
 * or JSON text for design tools and strict-CSP pipelines, including contrast data.
 */
export function exportTokens(
  options: WarButtonGroupTokenExportOptions = {},
): string {
  const themeName = options.theme ?? 'light';
  const palette = themes[themeName];
  if (!palette) throw new RangeError(`Unknown theme: ${String(themeName)}`);
  const merged: Record<string, string> = {};
  for (const [key, value] of Object.entries(palette)) {
    merged[`--war-color-${key}`] = value;
  }
  for (const token of BUTTON_GROUP_TOKENS) {
    merged[token.name] = token.default;
  }
  if (options.overrides) {
    for (const [key, raw] of Object.entries(options.overrides)) {
      if (!key.startsWith('--war-')) continue;
      const safe = sanitizeCssValue(raw);
      if (safe) merged[key] = safe;
    }
  }
  const report = contrastReport(themeName);
  const includeContrast = options.contrast ?? true;

  if (options.format === 'json') {
    return JSON.stringify(
      {
        component: 'war-button-group',
        theme: themeName,
        ...(includeContrast ? { contrast: report } : {}),
        tokens: merged,
      },
      null,
      2,
    );
  }

  const selector = sanitizeSelector(options.selector, ':root');
  const body = Object.entries(merged)
    .map(([name, value]) => `  ${name}: ${value};`)
    .join('\n');
  const css = `${selector} {\n${body}\n}\n`;
  if (!includeContrast) return css;
  const comment = report
    .map(
      (row) =>
        ` * ${row.name}: ${row.ratio.toFixed(2)}:1 (needs ${row.required}:1) ${row.pass ? 'pass' : 'FAIL'}`,
    )
    .join('\n');
  return `/* WarButtonGroup tokens (${themeName})\n${comment}\n */\n${css}`;
}

export const exportButtonGroupTokens = exportTokens;

/**
 * Installs a stylesheet into a `Document`, `ShadowRoot`, or isolated frame
 * document without using inline `style=""` attributes. Uses `adoptedStyleSheets`
 * when available and no explicit `nonce` is needed, or injects `<style nonce="...">`
 * (compatible with strict CSP and legacy browsers). Returns a cleanup disposer.
 */
export function installButtonGroupThemeSheet(
  cssText: string,
  options: { target?: Document | ShadowRoot; nonce?: string; id?: string } = {},
): () => void {
  const target = options.target ?? document;
  const nonce = options.nonce?.trim();
  const supportsAdopted =
    !nonce &&
    typeof CSSStyleSheet === 'function' &&
    'replaceSync' in CSSStyleSheet.prototype &&
    Array.isArray((target as Document & { adoptedStyleSheets?: CSSStyleSheet[] }).adoptedStyleSheets);

  if (supportsAdopted) {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(cssText);
    const hostTarget = target as Document & { adoptedStyleSheets: CSSStyleSheet[] };
    hostTarget.adoptedStyleSheets = [...hostTarget.adoptedStyleSheets, sheet];
    return () => {
      hostTarget.adoptedStyleSheets = hostTarget.adoptedStyleSheets.filter(
        (entry) => entry !== sheet,
      );
    };
  }

  const isDoc = target.nodeType === 9;
  const doc = isDoc ? (target as Document) : (target.ownerDocument ?? document);
  const style = doc.createElement('style');
  style.setAttribute('data-war-button-group-theme', options.id ?? '');
  if (nonce) style.setAttribute('nonce', nonce);
  style.textContent = cssText;
  const mount = isDoc ? ((target as Document).head ?? (target as Document).documentElement) : target;
  mount.append(style);
  return () => style.remove();
}
