import { GridConfigError } from './create-grid.js';
import { createGridCspStyles, type GridStyleInjection } from './csp-styles.js';

export type GridTheme = 'light' | 'dark' | 'high-contrast';

/** Grid component tokens. Each default references a global --war-* token, never a literal. */
export const gridTokens: Readonly<Record<string, string>> = Object.freeze({
  '--war-grid-bg': 'var(--war-color-surface)',
  '--war-grid-fg': 'var(--war-color-on-surface)',
  '--war-grid-border': 'var(--war-color-border)',
  '--war-grid-border-width': 'var(--war-border-width)',
  '--war-grid-header-bg': 'var(--war-color-surface)',
  '--war-grid-header-fg': 'var(--war-color-on-surface)',
  '--war-grid-focus-ring': 'var(--war-color-focus-ring)',
  '--war-grid-focus-width': 'var(--war-focus-width)',
  '--war-grid-radius': 'var(--war-radius-md)',
  '--war-grid-font-family': 'var(--war-font-family)',
  '--war-grid-font-size': 'var(--war-font-size-md)',
  '--war-grid-cell-padding-inline': 'var(--war-space-md)',
  '--war-grid-cell-padding-block': 'var(--war-space-xs)',
});

export interface GridThemeOptions {
  /** Sets data-war-theme on the host. Omit it to inherit the surrounding theme. */
  readonly theme?: GridTheme;
  /** Also define light-theme --war-* values at zero specificity, for pages without the theme stylesheet. */
  readonly fallbackTokens?: boolean;
  readonly styleInjection?: GridStyleInjection;
  readonly cspNonce?: string;
}

const themes: readonly string[] = ['light', 'dark', 'high-contrast'];

/** Stylesheet of the grid. It contains only var() references, no color literals. */
export function gridThemeCss(selector = '[data-war-grid]'): string {
  const decls = Object.entries(gridTokens)
    .map(([name, value]) => `${name}:${value}`)
    .join(';');
  const s = selector;
  return (
    `${s}{${decls};background:var(--war-grid-bg);color:var(--war-grid-fg);` +
    `font-family:var(--war-grid-font-family);font-size:var(--war-grid-font-size);` +
    `border-radius:var(--war-grid-radius)}` +
    `${s} [role=columnheader]{background:var(--war-grid-header-bg);color:var(--war-grid-header-fg);font-weight:var(--war-font-weight-semibold)}` +
    `${s} [role=columnheader],${s} [role=gridcell]{border:var(--war-grid-border-width) solid var(--war-grid-border);` +
    `padding:var(--war-grid-cell-padding-block) var(--war-grid-cell-padding-inline)}` +
    `${s} :focus-visible{outline:var(--war-grid-focus-width) solid var(--war-grid-focus-ring);outline-offset:calc(var(--war-grid-focus-width) * -1)}`
  );
}

/** Light-theme values of the global tokens. This is the only place with literal colors. */
export function gridFallbackCss(): string {
  return (
    ':where(:root){--war-color-surface:#ffffff;--war-color-on-surface:#1f2937;' +
    '--war-color-border:#64748b;--war-color-focus-ring:#1d4ed8;--war-color-primary:#1d4ed8;' +
    '--war-color-on-primary:#ffffff;--war-border-width:1px;--war-focus-width:2px;' +
    '--war-radius-md:0.5rem;--war-font-family:system-ui,sans-serif;--war-font-size-md:1rem;' +
    '--war-font-weight-semibold:600;--war-space-xs:0.25rem;--war-space-md:0.75rem}'
  );
}

/** Resolved value of every grid token on a host element. Unset tokens give an empty string. */
export function getComputedTokens(host: Element): Record<string, string> {
  const view = host.ownerDocument.defaultView;
  const style = view?.getComputedStyle(host);
  const result: Record<string, string> = {};
  for (const name of Object.keys(gridTokens))
    result[name] = style?.getPropertyValue(name).trim() ?? '';
  return result;
}

/** Applies the default theme to a host element. Returns a function that removes it. */
export function applyGridTheme(
  host: HTMLElement,
  options: GridThemeOptions = {},
): () => void {
  if (options.theme !== undefined && !themes.includes(options.theme))
    throw new GridConfigError(
      'theme',
      'expected "light", "dark" or "high-contrast"',
    );
  host.setAttribute('data-war-grid', '');
  if (options.theme) host.dataset.warTheme = options.theme;
  const root = host.getRootNode() as Document | ShadowRoot;
  const styles = createGridCspStyles(root, {
    ...(options.styleInjection && { styleInjection: options.styleInjection }),
    ...(options.cspNonce && { cspNonce: options.cspNonce }),
  });
  styles.replace(
    (options.fallbackTokens ? gridFallbackCss() : '') + gridThemeCss(),
  );
  return () => {
    styles.dispose();
    host.removeAttribute('data-war-grid');
    if (options.theme) delete host.dataset.warTheme;
  };
}
