import { themes, type ExportOptions, exportTokens as exportBaseTokens } from '@warlockcode/warui-themes';
import { parseResolvedTheme, getNearestAncestor, formatTokensCss } from './copy-theme-css.js';
import { PORTAL_TOKEN_KEYS, applyNonceSheet } from './copy-theme-nonce.js';
import { copyButtonTokens } from './copy-theme-tokens.js';

let portalCounter = 0;


/**
 * Copies the nearest theme (`data-theme` / `data-war-theme`), density, and
 * inherited custom properties from `owner` onto a portalled element (such as
 * a toast container outside the owner's DOM subtree) via a CSP-safe stylesheet
 * without touching inline `style=""` attributes. Returns a cleanup fn.
 */
export function createPortalThemeInheritance(
  owner: Element,
  portal: HTMLElement,
  nonce?: string,
): () => void {
  const { portalTokens, prevTheme, prevDataTheme, prevDensity }: { portalTokens: Record<string, string>; prevTheme: string | null; prevDataTheme: string | null; prevDensity: string | null; } = computeTheme(owner, portal);

  portalCounter += 1;
  const portalId = `p${portalCounter}`;
  let clearSheet: (() => void) | undefined;
  if (Object.keys(portalTokens).length > 0) {
    portal.setAttribute('data-war-portal', portalId);
    const css = formatTokensCss(`[data-war-portal="${portalId}"]`, portalTokens);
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


/** Computes theme for inheritPortalTheme. */
function computeTheme(owner: Element, portal: HTMLElement) {
  const theme = parseResolvedTheme(owner.getAttribute('data-war-theme')) ??
    parseResolvedTheme(owner.getAttribute('data-theme')) ??
    getNearestAncestor(
      owner,
      (el) => parseResolvedTheme(el.getAttribute('data-war-theme')) ??
        parseResolvedTheme(el.getAttribute('data-theme'))
    );
  const density = owner.getAttribute('data-war-density') ??
    owner.getAttribute('data-density') ??
    getNearestAncestor(
      owner,
      (el) => el.getAttribute('data-war-density') ?? el.getAttribute('data-density')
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
  return { portalTokens, prevTheme, prevDataTheme, prevDensity };
}

// ---- Token export --------------------------------------------------------

/**
 * Exports all design tokens (base `--war-*` tokens plus `--war-copy-button-*`
 * and `--war-copy-toast-*` defaults) as plain CSS text for design tools.
 * Includes contrast data by default (`contrast: true`).
 */
export function getExportTokens(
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
