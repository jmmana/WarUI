import { type BrandInput, type PaletteName, type ColorPalette, themes } from '@warlockcode/warui-themes';
import type { ResolvedCopyTheme, WarCopyDensity } from './copy-theme-tokens.js';
import { createCopyButtonTheme, getPaletteThemeTokens } from './copy-theme-brand.js';
import { getNearestAncestor, parseResolvedTheme, TOKEN_NAME_RE } from './copy-theme-css.js';
import { createPortalThemeInheritance } from './copy-theme-portal.js';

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
    return getAdoptNonceSheet(root, id, cssText);
  }

  // Fallback for environments without adoptedStyleSheets
  return getInsertNonceStyle(root, doc, id, cssText, resolvedNonce);
}

/** Adopts, updates or removes the constructable stylesheet registered under the id. */
function getAdoptNonceSheet(root: Document | ShadowRoot, id: string, cssText: string): () => void {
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

/** Inserts, updates or removes the fallback style element for the id. */
function getInsertNonceStyle(root: Document | ShadowRoot, doc: Document, id: string, cssText: string, resolvedNonce: string | undefined): () => void {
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


export const PORTAL_TOKEN_KEYS = [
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
  private isOwnedThemeAttr = false;
  private isOwnedDensityAttr = false;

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
    const desired: Record<string, string> = this.computeDesired(options);
    if (options.brand) {
      const built = createCopyButtonTheme(options.brand);
      Object.assign(desired, built.tokens);
    }
    if (options.palette) {
      Object.assign(desired, getPaletteThemeTokens(options.palette));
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

  /** Computes desired for apply. */
  private computeDesired(options: ThemeProviderOptions) {
    this.options = { ...options };
    if (options.theme) {
      this.target.setAttribute('data-theme', options.theme);
      this.target.setAttribute('data-war-theme', options.theme);
      this.isOwnedThemeAttr = true;
    } else if (this.isOwnedThemeAttr) {
      this.target.removeAttribute('data-theme');
      this.target.removeAttribute('data-war-theme');
      this.isOwnedThemeAttr = false;
    }

    if (options.density) {
      this.target.setAttribute('data-war-density', options.density);
      this.isOwnedDensityAttr = true;
    } else if (this.isOwnedDensityAttr) {
      this.target.removeAttribute('data-war-density');
      this.isOwnedDensityAttr = false;
    }

    const desired: Record<string, string> = {};
    if (options.theme) {
      const palette = themes[options.theme];
      const parentTheme = getNearestAncestor(
        this.target,
        (el) => parseResolvedTheme(el.getAttribute('data-war-theme')) ??
          parseResolvedTheme(el.getAttribute('data-theme'))
      );
      const basePalette = parentTheme ? themes[parentTheme] : themes.light;
      for (const [k, v] of Object.entries(palette)) {
        if (options.theme !== parentTheme &&
          v !== basePalette[k as keyof typeof basePalette]) {
          desired[`--war-color-${k}`] = v;
        } else if (!parentTheme &&
          options.theme !== 'light' &&
          v !== basePalette[k as keyof typeof basePalette]) {
          desired[`--war-color-${k}`] = v;
        }
      }
    }
    return desired;
  }

  /** Propagates this provider's theme and changed tokens to a portalled element. */
  inheritTo(portal: HTMLElement): () => void {
    return createPortalThemeInheritance(this.target, portal, this.options.nonce);
  }

  /** Removes all attributes and tokens written by this provider. */
  dispose(): void {
    for (const key of Object.keys(this.written)) {
      this.target.style.removeProperty(key);
    }
    this.written = {};
    if (this.isOwnedThemeAttr) {
      this.target.removeAttribute('data-theme');
      this.target.removeAttribute('data-war-theme');
      this.isOwnedThemeAttr = false;
    }
    if (this.isOwnedDensityAttr) {
      this.target.removeAttribute('data-war-density');
      this.isOwnedDensityAttr = false;
    }
    this.options = {};
  }
}
