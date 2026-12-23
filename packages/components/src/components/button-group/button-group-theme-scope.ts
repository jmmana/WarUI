import { themes, contrastReport } from '@warlockcode/warui-themes';
import { type ThemeProviderOptions, ThemeProvider } from './button-group-theme-provider.js';
import { readRegionTheme, nearestAncestor, inheritedButtonGroupDensity, parentOf, sanitizeCssValue, sanitizeSelector } from './button-group-theme-defaults.js';
import { type WarButtonGroupResolvedTheme, BUTTON_GROUP_TOKENS } from './button-group-theme-tokens.js';

export function restoreAttr(el: Element, name: string, prev: string | null): void {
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
  const { prevDensity, prevWarDensity, prevTokens } = computePrevDensity(portal, owner);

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


/** Computes prev density for inheritScopedTheme. */
function computePrevDensity(portal: HTMLElement, owner: Element) {
  const prevDensity = portal.getAttribute('data-density');
  const prevWarDensity = portal.getAttribute('data-war-density');
  const prevTokens = new Map<string, string>();

  const ownTheme = readRegionTheme(owner);
  const resolvedTheme = ownTheme?.theme ??
    nearestAncestor(owner, readRegionTheme)?.theme;
  if (resolvedTheme) {
    portal.setAttribute('data-theme', resolvedTheme);
    portal.setAttribute('data-war-theme', resolvedTheme);
  }
  const density = inheritedButtonGroupDensity(owner) ??
    (() => {
      const own = owner.getAttribute('data-war-density') ?? owner.getAttribute('data-density');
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
  return { prevDensity, prevWarDensity, prevTokens };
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
