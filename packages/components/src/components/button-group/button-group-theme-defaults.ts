import { type CSSResult, unsafeCSS } from 'lit';
import { themes, type BrandInput, type ContrastCheck, createTheme as createBaseBrandTheme, contrastRatio } from '@warlockcode/warui-themes';
import { BUTTON_GROUP_TOKENS, type WarButtonGroupResolvedTheme, type WarButtonGroupTheme, type WarButtonGroupDensity } from './button-group-theme-tokens.js';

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


export function parentOf(node: Node): Node | null {
  const root = node as Partial<ShadowRoot>;
  return node.parentNode ?? root.host ?? null;
}


export function nearestAncestor<T>(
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
  const { tokens, contrast, ok, failing }: { tokens: Record<string, string>; contrast: ContrastCheck[]; ok: boolean; failing: string[]; } = computeBase(brand);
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

/** Computes base for createTheme. */
function computeBase(brand: WarButtonGroupBrand) {
  const base = createBaseBrandTheme(brand);
  const scheme = brand.scheme ?? 'light';
  const palette = themes[scheme];
  const tokens: Record<string, string> = {
    ...base.tokens,
    '--war-button-group-selected-background': base.tokens['--war-color-primary'] ?? palette.primary,
    '--war-button-group-selected-foreground': base.tokens['--war-color-on-primary'] ?? palette['on-primary'],
    '--war-button-group-focus-ring-color': base.tokens['--war-color-focus-ring'] ?? palette['focus-ring'],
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

  const disabledRatio = Math.round((contrastRatio(palette['on-disabled'], palette.disabled) ?? 0) * 100) / 100;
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
  return { tokens, contrast, ok, failing };
}
