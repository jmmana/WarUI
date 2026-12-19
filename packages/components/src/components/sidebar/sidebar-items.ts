import { filterTree, flatten, mapTree, sanitizeItems, sortTree, type WarSidebarItem } from './sidebar-model.js';
import type { Row, Section } from './sidebar-types.js';
import type { SidebarHost } from './sidebar-host.js';
import type { WarSidebar } from './war-sidebar.js';

/** Executes slotted for WarSidebar. */
export function slotted(host: SidebarHost): WarSidebarItem[] {
  return [...host.querySelectorAll(':scope > a, :scope > button')]
    .filter((node) => !node.hasAttribute('slot'))
    .map((node, index) => {
      const label = node.textContent?.trim() ?? '';
      const data = (name: string) =>
        node.getAttribute(`data-${name}`) ?? undefined;
      return {
        id: data('id') ?? node.getAttribute('href') ?? `item-${index}`,
        label,
        href: node.getAttribute('href') ?? undefined,
        group: data('group'),
        icon: data('icon'),
        image: data('image'),
        badge: data('badge'),
        avatar: node.hasAttribute('data-avatar'),
        disabled: node.hasAttribute('disabled'),
        hidden: node.hasAttribute('hidden'),
      };
    });
}

/** Executes source for WarSidebar. */
export function source(host: SidebarHost): WarSidebarItem[] {
  let list: unknown = host.items;
  if (host.adapter) {
    try {
      list = host.adapter(host.data);
    } catch (error) {
      host.fail('adapter', error);
      list = [];
    }
  }
  host.warnings = [];
  const clean = sanitizeItems(list ?? host.slotted(), host.warnings);
  return host.lazy.size
    ? mapTree(clean, (item) => {
        const children = host.lazy.get(item.id);
        return children ? { ...item, children } : item;
      })
    : clean;
}

/** Executes personal for WarSidebar. */
export function personal(host: SidebarHost, source: WarSidebarItem[]): WarSidebarItem[] {
  const hidden = new Set(host.saved.hidden);
  const allowed = host.permissions && new Set(host.permissions);
  let tree = mapTree(source, (item) => {
    if (item.hidden || hidden.has(item.id)) return undefined;
    return item.requires && allowed && !allowed.has(item.requires)
      ? { ...item, disabled: true, children: undefined, lazy: false }
      : item;
  });
  if (host.sortLabels) {
    const collator = new Intl.Collator(host.localize.locale, {
      numeric: true,
      sensitivity: 'base',
    });
    tree = sortTree(tree, (a, b) =>
      collator.compare(host.name(a), host.name(b)),
    );
  }
  if (host.adaptive) {
    const usage = host.saved.usage ?? {};
    tree = sortTree(tree, (a, b) => (usage[b.id] ?? 0) - (usage[a.id] ?? 0));
  }
  const order = host.saved.order;
  if (order?.length) {
    const at = (item: WarSidebarItem) => {
      const index = order.indexOf(item.id);
      return index < 0 ? order.length : index;
    };
    tree = sortTree(tree, (a, b) => at(a) - at(b));
  }
  return tree;
}

/** Executes sections for WarSidebar. */
export function sections(host: SidebarHost): Section[] {
  const needle = host.query.trim().toLocaleLowerCase(host.localize.locale);
  let tree = host.tree;
  if (host.tag)
    tree = filterTree(tree, (item) => item.tags?.includes(host.tag) ?? false);
  if (needle)
    tree = filterTree(tree, (item) =>
      host.name(item)
        .toLocaleLowerCase(host.localize.locale)
        .includes(needle),
    );
  const sections: Section[] = [];
  const all = flatten(host.tree);
  const pick = (ids: readonly string[] | undefined, prefix: string) =>
    (ids ?? []).flatMap((id) => {
      const item = all.find((entry) => entry.id === id);
      return item
        ? [{ ...item, id: item.id, children: undefined, group: prefix }]
        : [];
    });
  if (!needle && !host.tag) {
    const favorites = host.favorites
      ? pick(host.saved.favorites, 'favorites')
      : [];
    if (favorites.length)
      sections.push({
        key: 'favorites',
        title: host.text('sidebarFavorites'),
        items: favorites,
      });
    const recent = pick(
      host.saved.recent?.slice(0, host.recentLimit),
      'recent',
    );
    if (host.recentLimit && recent.length)
      sections.push({
        key: 'recent',
        title: host.text('sidebarRecent'),
        items: recent,
      });
  }
  const groups = new Map<string, WarSidebarItem[]>();
  for (const item of tree) {
    const key = item.group ?? '';
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }
  for (const [group, items] of groups)
    sections.push({ key: `group:${group}`, title: group, items });
  return sections;
}

/** Executes isOpen for WarSidebar. */
export function isOpen(host: SidebarHost, item: WarSidebarItem): boolean {
  return host.query || host.tag ? true : host.expanded.includes(item.id);
}

/** Executes rows for WarSidebar. */
export function rows(host: SidebarHost, sections: Section[]): Row[] {
  const rows: Row[] = [];
  const walk = (
    items: readonly WarSidebarItem[],
    depth: number,
    section: string,
  ) => {
    const real = items.filter((item) => !item.type);
    for (const item of items) {
      rows.push({
        item,
        depth,
        section,
        position: real.indexOf(item) + 1,
        size: real.length,
      });
      if (item.children && host.isOpen(item))
        walk(item.children, depth + 1, section);
    }
  };
  for (const section of sections)
    if (!host.saved.closedGroups?.includes(section.key))
      walk(section.items, 1, section.key);
  return rows;
}

/** Executes isCurrent for WarSidebar. */
export function isCurrent(host: SidebarHost, item: WarSidebarItem): boolean {
  return (
    item.id === host.active ||
    Boolean(host.currentPath && item.href === host.currentPath)
  );
}

/** Executes links for WarSidebar. */
export function links(host: SidebarHost): HTMLElement[] {
  return [
    ...host.renderRoot.querySelectorAll<HTMLElement>(
      'nav .item:not([aria-disabled="true"])',
    ),
  ];
}

/** Executes stops for WarSidebar. */
export function stops(host: SidebarHost): HTMLElement[] {
  const slotted = (name: string) => [
    ...host.querySelectorAll<HTMLElement>(
      `:scope > [slot="${name}"]:is(a[href], button), :scope > [slot="${name}"] :is(a[href], button, input, select)`,
    ),
  ];
  return [
    ...slotted('header'),
    ...host.renderRoot.querySelectorAll<HTMLElement>(
      'nav :is(a[href], button, input, select, [tabindex="0"])',
    ),
    ...slotted('footer'),
  ];
}
