import type { WarTextAreaDensity } from './text-area-presentation-helpers.js';
import { themes, contrastReport } from '@warlockcode/warui-themes';
import {
  VALID_DENSITIES,
  VALID_RESOLVED_THEMES,
  type WarTextAreaApplyTokensOptions,
  type WarTextAreaExportTokensOptions,
  type WarTextAreaResolvedTheme,
  type WarTextAreaTheme,
} from './text-area-theme-types.js';
import { applyTextAreaScopedTheme } from './text-area-theme-scope.js';
import { resolveTokenMap } from './text-area-theme-css.js';
import { textAreaTokens } from './text-area-theme-token-table.js';

/** Scoped theme provider utility that writes only changed tokens to a target region. */
export class WarTextAreaThemeProvider {
  private readonly region: HTMLElement;
  private cleanup: (() => void) | undefined;

  constructor(
    region: HTMLElement,
    options: {
      theme?: WarTextAreaTheme;
      density?: WarTextAreaDensity;
      tokens?: Record<string, string>;
    } = {},
  ) {
    this.region = region;
    this.update(options);
  }

  update(options: {
    theme?: WarTextAreaTheme;
    density?: WarTextAreaDensity;
    tokens?: Record<string, string>;
  }): void {
    this.dispose();
    const prevDensity = this.region.getAttribute('data-density');
    if (options.density && VALID_DENSITIES.has(options.density)) {
      this.region.setAttribute('data-density', options.density);
    }
    const disposeTheme = applyTextAreaScopedTheme(
      this.region,
      options.theme,
      options.tokens,
    );
    this.cleanup = () => {
      disposeTheme();
      if (options.density) {
        if (prevDensity === null) this.region.removeAttribute('data-density');
        else this.region.setAttribute('data-density', prevDensity);
      }
    };
  }

  dispose(): void {
    this.cleanup?.();
    this.cleanup = undefined;
  }
}

/** Factory helper for creating a `WarTextAreaThemeProvider` on a region element. */
export function createTextAreaThemeProvider(
  region: HTMLElement,
  options: {
    theme?: WarTextAreaTheme;
    density?: WarTextAreaDensity;
    tokens?: Record<string, string>;
  } = {},
): WarTextAreaThemeProvider {
  return new WarTextAreaThemeProvider(region, options);
}

/**
 * Installs custom-property rules on a `Document` or `ShadowRoot` without inline
 * style attributes. Prefers `adoptedStyleSheets` when available and no nonce is
 * specified, otherwise falls back to a nonce-bearing `<style>` element.
 */
export function applyTextAreaTokens(
  root: Document | ShadowRoot,
  tokens: Record<string, string>,
  options: WarTextAreaApplyTokensOptions = {},
): () => void {
  const safeTokens = resolveTokenMap(tokens);
  const isDoc = root.nodeType === 9;
  const selector = options.selector ?? (isDoc ? ':root' : ':host');
  if (!/^[\w\s.#:[\]()="'>*-]+$/.test(selector)) {
    throw new TypeError(`Invalid selector: ${selector}`);
  }
  const declarations = Object.entries(safeTokens)
    .map(([name, val]) => `  ${name}: ${val};`)
    .join('\n');
  const cssText = declarations ? `${selector} {\n${declarations}\n}` : '';

  const doc = isDoc ? (root as Document) : root.ownerDocument;
  const Sheet = doc?.defaultView?.CSSStyleSheet ?? globalThis.CSSStyleSheet;

  if (
    !options.nonce &&
    typeof Sheet === 'function' &&
    'adoptedStyleSheets' in root
  ) {
    try {
      const sheet = new Sheet();
      sheet.replaceSync(cssText);
      root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
      return () => {
        if ('adoptedStyleSheets' in root) {
          root.adoptedStyleSheets = root.adoptedStyleSheets.filter(
            (s) => s !== sheet,
          );
        }
      };
    } catch {
      // Fall through to nonce-bearing <style> element.
    }
  }

  if (!doc) return () => {};
  return mountTokenStyleElement(doc, root, cssText, options.nonce);
}

/** Mounts the token CSS in a style element and returns the function that removes it. */
function mountTokenStyleElement(
  doc: Document,
  root: Document | ShadowRoot,
  cssText: string,
  nonce: string | undefined,
): () => void {
  const style = doc.createElement('style');
  style.setAttribute('data-war-text-area-tokens', '');
  if (nonce) {
    style.nonce = nonce;
    style.setAttribute('nonce', nonce);
  }
  style.textContent = cssText;
  const mountTarget =
    root.nodeType === 9 ? (root as Document).head : (root as ShadowRoot);
  mountTarget.append(style);
  return () => {
    style.remove();
  };
}

/** Exports all documented WarTextArea tokens, base theme tokens, and contrast metadata. */
export function getExportedTextAreaTokens(
  options: WarTextAreaExportTokensOptions = {},
): string {
  const theme: WarTextAreaResolvedTheme =
    options.theme && VALID_RESOLVED_THEMES.has(options.theme)
      ? options.theme
      : 'light';
  const selector = options.selector ?? ':where(war-text-area)';
  if (!/^[\w\s.#:[\]()="'>*-]+$/.test(selector)) {
    throw new TypeError(`Invalid selector: ${selector}`);
  }

  const lines: string[] = [];
  for (const [name, val] of Object.entries(themes[theme])) {
    lines.push(`  --war-color-${name}: ${val};`);
  }
  for (const token of textAreaTokens) {
    lines.push(`  ${token.name}: ${token.default};`);
  }
  const safeOverrides = resolveTokenMap(options.overrides);
  for (const [name, val] of Object.entries(safeOverrides)) {
    lines.push(`  ${name}: ${val};`);
  }

  const body = `${selector} {\n${lines.join('\n')}\n}\n`;
  if (options.contrast === false) return body;

  const report = contrastReport(theme).map(
    (row) =>
      ` * ${row.name}: ${row.ratio.toFixed(2)}:1 (needs ${row.required}:1) ${row.pass ? 'pass' : 'FAIL'}`,
  );
  return `/* WarTextArea tokens (${theme} theme)\n${report.join('\n')}\n */\n${body}`;
}

export { getExportedTextAreaTokens as exportTextAreaTokens };
