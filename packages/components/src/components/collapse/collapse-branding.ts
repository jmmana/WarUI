import { createTheme, exportCollapseTokens, resolveScopedTheme } from './collapse-theme.js';
import type { CollapseHost } from './collapse-host.js';
import type { WarCollapse } from './war-collapse.js';

/** Executes exportTokens for WarCollapse. */
export function exportTokens(host: CollapseHost): string {
  return exportCollapseTokens(
    host.brand ? createTheme({ brand: host.brand }).tokens : {},
  );
}

/** Computes scopedTheme for WarCollapse. */
export function scopedTheme(host: CollapseHost): string | undefined {
  return host.getAttribute('scoped-theme') ?? undefined;
}

/** Executes unwatchScopes for WarCollapse. */
export function unwatchScopes(host: CollapseHost): void {
  for (const observer of host.scopeObservers) observer.disconnect();
  host.scopeObservers = [];
}

/** Executes syncScopedTheme for WarCollapse. */
export function syncScopedTheme(host: CollapseHost): void {
  host.unwatchScopes();
  const { theme, roots } = resolveScopedTheme(host);
  if (theme) host.setAttribute('scoped-theme', theme);
  else host.removeAttribute('scoped-theme');
  const Observer = host.ownerDocument.defaultView?.MutationObserver;
  if (!Observer) return;
  for (const root of roots) {
    const observer = new Observer(() => host.syncScopedTheme());
    observer.observe(root, {
      attributes: true,
      attributeFilter: ['data-theme', 'data-theme-owner'],
      subtree: true,
    });
    host.scopeObservers.push(observer);
  }
}

/** Executes applyBrand for WarCollapse. */
export function applyBrand(host: CollapseHost): void {
  const root = host.shadowRoot;
  if (!root) return;
  const theme = host.brand ? createTheme({ brand: host.brand }) : undefined;
  const text = theme
    ? `:host {\n${Object.entries(theme.tokens)
        .map(([name, value]) => `${name}: ${value};`)
        .join('\n')}\n}`
    : '';
  // Adopted style sheets never need a nonce; the style element fallback carries it.
  if (
    Array.isArray(root.adoptedStyleSheets) &&
    typeof CSSStyleSheet !== 'undefined'
  ) {
    const sheets = root.adoptedStyleSheets.filter(
      (sheet) => sheet !== host.brandSheet,
    );
    if (text) {
      host.brandSheet ??= new CSSStyleSheet();
      host.brandSheet.replaceSync(text);
      sheets.push(host.brandSheet);
    }
    root.adoptedStyleSheets = sheets;
    return;
  }
  if (!text) {
    host.brandStyle?.remove();
    host.brandStyle = undefined;
    return;
  }
  host.brandStyle ??= host.ownerDocument.createElement('style');
  const nonce = host.nonce || host.getAttribute('nonce');
  if (nonce) host.brandStyle.setAttribute('nonce', nonce);
  host.brandStyle.textContent = text;
  root.append(host.brandStyle);
}
