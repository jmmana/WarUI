import type { WarTextAreaDensity } from './text-area-presentation-helpers.js';
import {
  VALID_DENSITIES,
  VALID_RESOLVED_THEMES,
  type WarTextAreaResolvedTheme,
  type WarTextAreaTheme,
} from './text-area-theme-types.js';
import { resolveTokenMap } from './text-area-theme-css.js';

/** Parent element of a node, crossing shadow roots. */
function getParentAcrossShadow(node: Node): Element | null {
  if (node.parentElement) return node.parentElement;
  const root = node.getRootNode();
  // Plain Node server rendering has no DOM classes.
  if (typeof ShadowRoot !== 'undefined' && root instanceof ShadowRoot) return root.host;
  return null;
}

/** Element named by `data-theme-owner`, if any. */
function resolveOwnerElement(element: Element): Element | null {
  const ownerId = element.getAttribute('data-theme-owner')?.trim();
  if (!ownerId) return null;
  const root = element.getRootNode();
  if (typeof ShadowRoot !== 'undefined' && (root instanceof Document || root instanceof ShadowRoot)) {
    const found = root.getElementById(ownerId);
    if (found) return found;
  }
  return element.ownerDocument?.getElementById(ownerId) ?? null;
}

/**
 * Resolves the nearest scoped theme from `data-theme-owner` or ancestor
 * `[data-theme]` / `[data-war-theme]` regions across shadow boundaries.
 */
export function resolveScopedTheme(
  element: Element,
): WarTextAreaResolvedTheme | undefined {
  const readOwnTheme = (
    node: Element,
  ): WarTextAreaResolvedTheme | 'auto' | undefined => {
    const attr =
      node.getAttribute('data-theme') ??
      node.getAttribute('data-war-theme') ??
      node.getAttribute('scoped-theme') ??
      node.getAttribute('theme');
    const norm = attr?.trim().toLowerCase();
    if (norm && VALID_RESOLVED_THEMES.has(norm)) {
      return norm as WarTextAreaResolvedTheme;
    }
    if (norm === 'auto') return 'auto';
    return undefined;
  };

  const owner = resolveOwnerElement(element);
  if (owner && owner !== element) {
    const ownerOwn = readOwnTheme(owner);
    if (ownerOwn && ownerOwn !== 'auto') return ownerOwn;
    if (ownerOwn === undefined) {
      const ownerAncestor = resolveScopedTheme(owner);
      if (ownerAncestor) return ownerAncestor;
    }
  }

  let cursor: Element | null = getParentAcrossShadow(element);
  while (cursor) {
    const found = readOwnTheme(cursor);
    if (found === 'auto') return undefined;
    if (found) return found;
    cursor = getParentAcrossShadow(cursor);
  }
  return undefined;
}

/**
 * Resolves inherited density from `data-theme-owner` or ancestor
 * `[data-density]` / `[data-war-density]` regions across shadow boundaries.
 */
export function resolveScopedDensity(
  element: Element,
): WarTextAreaDensity | undefined {
  const readOwnDensity = (node: Element): WarTextAreaDensity | undefined => {
    const attr =
      node.getAttribute('data-density') ??
      node.getAttribute('data-war-density');
    const norm = attr?.trim().toLowerCase();
    if (norm && VALID_DENSITIES.has(norm)) {
      return norm as WarTextAreaDensity;
    }
    return undefined;
  };

  const owner = resolveOwnerElement(element);
  if (owner && owner !== element) {
    const ownerOwn = readOwnDensity(owner);
    if (ownerOwn) return ownerOwn;
    const ownerAncestor = resolveScopedDensity(owner);
    if (ownerAncestor) return ownerAncestor;
  }

  let cursor: Element | null = getParentAcrossShadow(element);
  while (cursor) {
    const found = readOwnDensity(cursor);
    if (found) return found;
    cursor = getParentAcrossShadow(cursor);
  }
  return undefined;
}

/**
 * Applies a scoped theme and only the specified changed tokens to `region`,
 * with zero global side effects.
 */
export function applyTextAreaScopedTheme(
  region: HTMLElement,
  theme: WarTextAreaTheme | undefined,
  tokens: Record<string, string> = {},
): () => void {
  const prevTheme = region.getAttribute('data-theme');
  if (theme && theme !== 'auto') {
    region.setAttribute('data-theme', theme);
  } else if (theme === 'auto') {
    region.setAttribute('data-theme', 'auto');
  } else {
    region.removeAttribute('data-theme');
  }

  const safeTokens = resolveTokenMap(tokens);
  const previousValues = new Map<string, string>();
  for (const [name, value] of Object.entries(safeTokens)) {
    previousValues.set(name, region.style.getPropertyValue(name));
    region.style.setProperty(name, value);
  }

  return () => {
    if (prevTheme === null) region.removeAttribute('data-theme');
    else region.setAttribute('data-theme', prevTheme);
    for (const [name, oldVal] of previousValues.entries()) {
      if (oldVal) region.style.setProperty(name, oldVal);
      else region.style.removeProperty(name);
    }
  };
}
