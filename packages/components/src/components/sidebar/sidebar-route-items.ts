/** Builds menu items from the application's own data; only the application calls these. */
import type { WarSidebarItem, WarSidebarRoute } from './sidebar-model-types.js';

/** Builds the menu from a route table so the two never drift apart. */
export function createItemsFromRoutes(
  routes: readonly WarSidebarRoute[],
  base = '',
): WarSidebarItem[] {
  return routes
    .filter((route) => !route.hidden && !route.path.includes(':'))
    .map((route) => {
      const href = `${base}/${route.path}`
        .replace(/\/{2,}/g, '/')
        .replace(/(.)\/$/, '$1');
      const segment = route.path.split('/').filter(Boolean).at(-1) ?? 'home';
      return {
        id: href,
        href,
        label:
          route.label ??
          segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, ' '),
        ...(route.icon ? { icon: route.icon } : {}),
        ...(route.group ? { group: route.group } : {}),
        ...(route.requires ? { requires: route.requires } : {}),
        ...(route.children
          ? { children: createItemsFromRoutes(route.children, href) }
          : {}),
      };
    });
}

/** Turns flat rows with parent ids into a tree. */
export function createItemsFromRows<T>(
  rows: readonly T[],
  read: (row: T) => WarSidebarItem & { parentId?: string },
): WarSidebarItem[] {
  const mapped = rows.map(read);
  const build = (parent: string | undefined): WarSidebarItem[] =>
    mapped
      .filter((row) => row.parentId === parent)
      .map((row) => {
        const item: WarSidebarItem = { ...row };
        delete (item as { parentId?: string }).parentId;
        const children = build(item.id);
        return children.length ? { ...item, children } : item;
      });
  return build(undefined);
}
