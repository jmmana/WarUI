import { type ColorPalette, type PaletteName, palettes, themes, contrastRatio, colorScale } from '@warlockcode/warui-themes';
import { createTheme, sanitizeCssValue, BUTTON_GROUP_TOKEN_DEFAULTS } from './button-group-theme-defaults.js';
import { type WarButtonGroupPaletteName, BUTTON_GROUP_PALETTE_ALIASES, type WarButtonGroupResolvedTheme, BUTTON_GROUP_PALETTE_MARKERS, type WarButtonGroupDensity } from './button-group-theme-tokens.js';
import { inheritScopedTheme, restoreAttr } from './button-group-theme-scope.js';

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
