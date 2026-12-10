import { subscribeRatingConfig } from '../rating/rating-config.js';

/** Defaults a `<war-ui-config>` provider can give every app bar below it. */
export interface WarAppBarProviderValues {
  density?: 'compact' | 'comfortable' | 'spacious';
  position?: string;
  elevateOnScroll?: boolean;
  glassOnScroll?: boolean;
}

const DENSITIES = new Set(['compact', 'comfortable', 'spacious']);

export const subscribeAppBarConfig = subscribeRatingConfig;

/** Merges the `<war-ui-config>` ancestors of `host`, the nearest one winning key by key. */
export function appBarProviderValues(host: Element): WarAppBarProviderValues {
  const found: Element[] = [];
  let node: Node | null = host;
  while (node) {
    if (node.nodeType === 1 && (node as Element).localName === 'war-ui-config')
      found.push(node as Element);
    node = node.parentNode ?? (node as Partial<ShadowRoot>).host ?? null;
  }
  const merged: WarAppBarProviderValues = {};
  for (const element of [...found].reverse()) {
    const density = element.getAttribute('density')?.trim();
    if (density && DENSITIES.has(density))
      merged.density = density as WarAppBarProviderValues['density'];
    const position = element.getAttribute('position')?.trim();
    if (position) merged.position = position;
    for (const [attribute, key] of [
      ['elevate-on-scroll', 'elevateOnScroll'],
      ['glass-on-scroll', 'glassOnScroll'],
    ] as const) {
      const value = element.getAttribute(attribute);
      if (value !== null) merged[key] = value !== 'false';
    }
  }
  return merged;
}
