import { parseChipCssValue } from './chip-css-value.js';
/**
 * Resolves the nearest scoped theme (`light | dark | high-contrast`) on an
 * element or its owner/ancestor chain, supporting portalled elements.
 */
export function resolveChipTheme(
  element: Element | null | undefined,
  owner?: Element | null,
): 'light' | 'dark' | 'high-contrast' | undefined {
  let cursor: Element | null = element ?? null;
  const visited = new Set<Element>();
  while (cursor && !visited.has(cursor)) {
    visited.add(cursor);
    const attr =
      cursor.getAttribute('data-war-theme') ??
      cursor.getAttribute('data-theme');
    if (attr === 'light' || attr === 'dark' || attr === 'high-contrast') {
      return attr;
    }
    const parent: Element | null =
      cursor.parentElement ??
      (cursor.getRootNode() instanceof ShadowRoot
        ? (cursor.getRootNode() as ShadowRoot).host
        : null);
    cursor = parent ?? (owner && !visited.has(owner) ? owner : null);
  }
  return undefined;
}

/**
 * Applies a scoped theme and only the changed `--war-chip-*` tokens to a
 * specific region container, returning a cleanup function with no global side
 * effects.
 */
export function applyChipThemeScope(
  container: HTMLElement,
  theme: 'light' | 'dark' | 'high-contrast',
  overrides: Readonly<Record<string, string>> = {},
): () => void {
  const prevTheme = container.getAttribute('data-war-theme');
  const prevTokens = new Map<string, string>();
  container.setAttribute('data-war-theme', theme);
  for (const [key, value] of Object.entries(overrides)) {
    if (!key.startsWith('--war-chip-')) continue;
    const safe = parseChipCssValue(value);
    if (!safe) continue;
    prevTokens.set(key, container.style.getPropertyValue(key));
    container.style.setProperty(key, safe);
  }
  return () => {
    if (prevTheme === null) container.removeAttribute('data-war-theme');
    else container.setAttribute('data-war-theme', prevTheme);
    for (const [key, prev] of prevTokens) {
      if (prev) container.style.setProperty(key, prev);
      else container.style.removeProperty(key);
    }
  };
}

/**
 * Installs a token stylesheet into a document or ShadowRoot without inline
 * styles, supporting a CSP `nonce` attribute and returning a cleanup disposer.
 */
export function createChipThemeSheet(
  cssText: string,
  options: { target?: Document | ShadowRoot; nonce?: string } = {},
): () => void {
  const root = options.target ?? document;
  const isDoc = root.nodeType === 9;
  const doc = isDoc ? (root as Document) : (root.ownerDocument ?? document);
  const style = doc.createElement('style');
  style.setAttribute('data-war-chip-theme', '');
  if (options.nonce) style.setAttribute('nonce', options.nonce);
  style.textContent = cssText;
  const mount = isDoc ? (root as Document).head : root;
  mount.append(style);
  return () => style.remove();
}
export { createChipThemeSheet as installChipThemeSheet };
