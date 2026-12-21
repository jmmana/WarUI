import { type WarRatingDensity } from './rating-types.js';

/** Returns the parent of a node, crossing shadow roots to the host. @exception default-path */
export function parentOf(node: Node): Node | null {
  const root = node as Partial<ShadowRoot>;
  return node.parentNode ?? root.host ?? null;
}

/** Density of the nearest page region (`data-war-density`), mapped onto the rating scale. @exception default-path */
export function regionDensity(host: Element): WarRatingDensity | undefined {
  const map: Record<string, WarRatingDensity> = {
    compact: 'compact',
    normal: 'comfortable',
    comfortable: 'spacious',
    spacious: 'spacious',
  };
  for (let node = parentOf(host); node; node = parentOf(node)) {
    if (node.nodeType !== 1) continue;
    const value = (node as Element).getAttribute('data-war-density');
    if (value !== null && map[value]) return map[value];
  }
  return undefined;
}
