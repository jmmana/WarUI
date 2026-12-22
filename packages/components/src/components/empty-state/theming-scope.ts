/** The theme in effect for a WarEmptyState element, apart from the brand theming the first paint does not need. */

export const themes = ['light', 'dark', 'auto', 'high-contrast'] as const;
export type WarEmptyStateThemeName = (typeof themes)[number];

/**
 * Finds the nearest theme for an element: its own `theme`, else the closest
 * `[data-theme]` ancestor across shadow roots. Portalled parts that carry
 * `data-theme-owner="<id>"` inherit from that owner instead of their own
 * location in the page.
 */
export function resolveScopedTheme(element: Element): WarEmptyStateThemeName | undefined {
  const own = element.getAttribute('theme');
  if ((themes as readonly string[]).includes(own as string)) return own as WarEmptyStateThemeName;
  let node: Element | null = element;
  const ownerId = element.getAttribute('data-theme-owner');
  if (ownerId) {
    const owner = (element.getRootNode() as Document | ShadowRoot).getElementById?.(ownerId);
    if (owner) node = owner;
  }
  while (node) {
    const value = node.getAttribute('data-theme');
    if ((themes as readonly string[]).includes(value as string)) return value as WarEmptyStateThemeName;
    const parent: Element | null = node.parentElement;
    node = parent ?? ((node.getRootNode() as ShadowRoot).host ?? null);
  }
  return undefined;
}
