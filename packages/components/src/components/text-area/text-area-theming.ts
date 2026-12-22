import {
  type WarTextAreaExportTokensOptions,
  getExportedTextAreaTokens,
  type WarTextAreaResolvedTheme,
  normalizeTheme,
  type WarTextAreaBrandTheme,
  createTextAreaTheme,
  getTextAreaPaletteColors,
  normalizeColorScale,
  getTextAreaPaletteTokens,
  getTextAreaFontScaleTokens,
  normalizeTokenMap,
  resolveScopedTheme,
  resolveScopedDensity,
} from './text-area-theming-helpers.js';
import { normalizeDensity } from './text-area-presentation-helpers.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Exports all tokens including this instance's resolved theme, brand, palette, and overrides. */
export function handleExportTokens(
  host: WarTextAreaHost,
  options: WarTextAreaExportTokensOptions = {},
): string {
  const resolvedTheme = options.theme ?? host.resolvedTheme;
  return getExportedTextAreaTokens({
    ...options,
    theme: resolvedTheme,
    overrides: {
      ...host.getTokens(),
      ...(options.overrides ?? {}),
    },
  });
}

/** Active resolved theme (`light`, `dark`, or `high-contrast`). */
export function getResolvedTheme(
  host: WarTextAreaHost,
): WarTextAreaResolvedTheme {
  const explicit = normalizeTheme(host.theme);
  if (explicit !== 'auto') return explicit;
  if (host.scopedThemeState) return host.scopedThemeState;
  return host.isSystemDarkScheme ? 'dark' : 'light';
}

/** Active resolved density (`compact`, `comfortable`, or `spacious`), including page inheritance. @exception default-path */
export function getResolvedDensity(
  host: WarTextAreaHost,
): 'compact' | 'comfortable' | 'spacious' {
  if (host.isDensityExplicitlySet) return normalizeDensity(host.density);
  if (host.scopedDensityState) return host.scopedDensityState;
  return normalizeDensity(host.density);
}

/** Returns the generated brand theme for the current `brand` setting, or `null` if unset. @exception default-path */
export function getBrandTheme(
  host: WarTextAreaHost,
): WarTextAreaBrandTheme | null {
  if (!host.brand) return null;
  if (typeof host.brand === 'string') {
    const trimmed = host.brand.trim();
    if (!trimmed) return null;
    return createTextAreaTheme({
      color: trimmed,
      scheme: host.resolvedTheme === 'dark' ? 'dark' : 'light',
    });
  }
  return createTextAreaTheme({
    ...host.brand,
    scheme:
      host.brand.scheme ?? (host.resolvedTheme === 'dark' ? 'dark' : 'light'),
  });
}

/** Returns interpolated/cycled colors for the active `palette` and `colorScale`. */
export function getPaletteColors(host: WarTextAreaHost, count = 5): string[] {
  return getTextAreaPaletteColors(
    host.palette,
    normalizeColorScale(host.colorScale),
    count,
  );
}

/** Returns `--war-palette-*` and limit tokens for the active `palette` and `colorScale`. @exception default-path */
export function getPaletteTokens(
  host: WarTextAreaHost,
  count = 5,
): Record<string, string> {
  return getTextAreaPaletteTokens(
    host.palette,
    normalizeColorScale(host.colorScale),
    count,
  );
}

/** Returns the combined active custom-property overrides from `brand`, `palette`, `fontScale`, and `tokens`. @exception default-path */
export function getTokens(host: WarTextAreaHost): Record<string, string> {
  const brandTheme = host.getBrandTheme();
  const paletteMap = host.getPaletteTokens(5);
  const fontMap = getTextAreaFontScaleTokens(host.fontScale);
  const customMap = normalizeTokenMap(host.tokens);
  return {
    ...(brandTheme?.tokens ?? {}),
    ...paletteMap,
    ...fontMap,
    ...customMap,
  };
}

/** Sync scoped inheritance for the text area. @exception default-path */
export function syncScopedInheritance(host: WarTextAreaHost): void {
  const nextTheme = resolveScopedTheme(host);
  const nextDensity = resolveScopedDensity(host);
  if (nextTheme !== host.scopedThemeState) {
    host.scopedThemeState = nextTheme;
  }
  if (nextTheme && normalizeTheme(host.theme) === 'auto') {
    host.setAttribute('scoped-theme', nextTheme);
  } else {
    host.removeAttribute('scoped-theme');
  }
  if (nextDensity !== host.scopedDensityState) {
    host.scopedDensityState = nextDensity;
  }
}

/** Get effective nonce for the text area. @exception default-path */
export function getEffectiveNonce(host: WarTextAreaHost): string {
  return (host.nonce || host.getAttribute('nonce') || '').trim();
}

/** Is strict csp active for the text area. @exception default-path */
export function isStrictCspActive(host: WarTextAreaHost): boolean {
  return host.strictCsp || Boolean(getEffectiveNonce(host));
}

/** Applies the dynamic css through an adopted stylesheet; returns false when the browser rejects it. @exception default-path */
function adoptDynamicSheet(
  host: WarTextAreaHost,
  root: ShadowRoot,
  Sheet: typeof CSSStyleSheet,
  cssText: string,
): boolean {
  try {
    if (!host.dynamicStyleSheet) {
      host.dynamicStyleSheet = new Sheet();
    }
    host.dynamicStyleSheet.replaceSync(cssText);
    if (!root.adoptedStyleSheets.includes(host.dynamicStyleSheet)) {
      root.adoptedStyleSheets = [
        ...root.adoptedStyleSheets,
        host.dynamicStyleSheet,
      ];
    }
    if (host.dynamicStyleElement) {
      host.dynamicStyleElement.remove();
      host.dynamicStyleElement = undefined;
    }
    return true;
  } catch {
    // Fall through to <style> element fallback when adoptedStyleSheets rejects.
  }
  return false;
}

/** Writes the dynamic css into a `<style>` element, creating it on first use and keeping its nonce current. */
function applyDynamicStyleElement(
  host: WarTextAreaHost,
  root: ShadowRoot,
  doc: Document | undefined,
  cssText: string,
  nonce: string | undefined,
): void {
  if (!host.dynamicStyleElement && doc) {
    host.dynamicStyleElement = doc.createElement('style');
    host.dynamicStyleElement.setAttribute('data-war-text-area-dynamic', '');
    root.append(host.dynamicStyleElement);
  }
  if (host.dynamicStyleElement) {
    if (nonce) {
      host.dynamicStyleElement.nonce = nonce;
      host.dynamicStyleElement.setAttribute('nonce', nonce);
    } else {
      host.dynamicStyleElement.removeAttribute('nonce');
    }
    if (host.dynamicStyleElement.textContent !== cssText) {
      host.dynamicStyleElement.textContent = cssText;
    }
  }
}

/** Sync dynamic styles for the text area. @exception default-path */
export function syncDynamicStyles(host: WarTextAreaHost): void {
  const root = host.shadowRoot;
  if (!root) return;
  const tokenOverrides = host.getTokens();
  const tokenLines = Object.entries(tokenOverrides)
    .map(([name, val]) => `  ${name}: ${val};`)
    .join('\n');

  const rules: string[] = [];
  if (tokenLines) {
    rules.push(`:host {\n${tokenLines}\n}`);
  }
  if (isStrictCspActive(host) && host.lastCspStyleText) {
    rules.push(host.lastCspStyleText);
  }
  const cssText = rules.join('\n');
  const nonce = getEffectiveNonce(host);
  const doc = host.ownerDocument;
  const Sheet = doc?.defaultView?.CSSStyleSheet ?? globalThis.CSSStyleSheet;

  const canAdopt =
    !nonce && typeof Sheet === 'function' && 'adoptedStyleSheets' in root;

  if (canAdopt && adoptDynamicSheet(host, root, Sheet, cssText)) return;

  if (host.dynamicStyleSheet && 'adoptedStyleSheets' in root) {
    root.adoptedStyleSheets = root.adoptedStyleSheets.filter(
      (s) => s !== host.dynamicStyleSheet,
    );
    host.dynamicStyleSheet = undefined;
  }

  if (!cssText) {
    if (host.dynamicStyleElement) {
      host.dynamicStyleElement.remove();
      host.dynamicStyleElement = undefined;
    }
    return;
  }

  applyDynamicStyleElement(host, root, doc, cssText, nonce);
}

/** Attach theme mutation observer for the text area. @exception default-path */
export function applyThemeMutationObserver(
  textAreaHost: WarTextAreaHost,
): void {
  textAreaHost.themeMutationObserver?.disconnect();
  textAreaHost.themeMutationObserver = undefined;
  if (typeof MutationObserver === 'undefined' || !textAreaHost.isConnected)
    return;
  const observer = new MutationObserver(() => {
    syncScopedInheritance(textAreaHost);
    syncDynamicStyles(textAreaHost);
  });
  const opts: MutationObserverInit = {
    attributes: true,
    attributeFilter: [
      'data-theme',
      'data-war-theme',
      'data-density',
      'data-war-density',
      'data-theme-owner',
    ],
  };
  const ownerId = textAreaHost.getAttribute('data-theme-owner')?.trim();
  if (ownerId) {
    const owner = textAreaHost.ownerDocument?.getElementById(ownerId);
    if (owner) observer.observe(owner, opts);
  }
  observer.observe(textAreaHost, opts);
  const root = textAreaHost.getRootNode();
  let cursor: Node | null =
    textAreaHost.parentNode ?? (root instanceof ShadowRoot ? root.host : null);
  while (cursor) {
    if (cursor instanceof Element) {
      observer.observe(cursor, opts);
    }
    if (cursor.parentNode) {
      cursor = cursor.parentNode;
    } else {
      const nextRoot = cursor.getRootNode();
      cursor = nextRoot instanceof ShadowRoot ? nextRoot.host : null;
    }
  }
  textAreaHost.themeMutationObserver = observer;
}
