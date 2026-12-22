export interface WarMegaMenuLink {
  id?: string;
  label: string | Record<string, string>;
  href?: string;
  description?: string;
  icon?: string;
  badge?: string | number;
  /** Text of a small card shown while the link is hovered or focused. */
  preview?: string;
  target?: string;
  disabled?: boolean;
  /** Roles megaAllowed to see the link; empty means everyone. */
  roles?: readonly string[];
  /** Nested submenu. */
  children?: readonly WarMegaMenuLink[];
}

export interface WarMegaMenuSection {
  heading?: string | Record<string, string>;
  links: readonly WarMegaMenuLink[];
}

export interface WarMegaMenuFeatured {
  title: string;
  text?: string;
  href?: string;
  cta?: string;
  image?: string;
  /** ISO date; the block shows from this moment. */
  from?: string;
  /** ISO date; the block hides after this moment. */
  until?: string;
}

export interface WarMegaMenuTab {
  id: string;
  label: string | Record<string, string>;
  sections: readonly WarMegaMenuSection[];
  featured?: WarMegaMenuFeatured;
}

export interface WarMegaMenuPanel {
  sections?: readonly WarMegaMenuSection[];
  tabs?: readonly WarMegaMenuTab[];
  featured?: WarMegaMenuFeatured;
  footer?: readonly WarMegaMenuLink[];
}

export interface WarMegaMenuItem extends WarMegaMenuPanel {
  id: string;
  label: string | Record<string, string>;
  /** A top-level link; items without a panel are plain links. */
  href?: string;
  trigger?: 'hover' | 'click' | 'both';
  columns?: number;
  width?: 'contained' | 'full';
  badge?: string | number;
  roles?: readonly string[];
  pinned?: boolean;
  /** Loads the panel the first time it opens. */
  load?: () => Promise<WarMegaMenuPanel>;
}

/** Text of a label in the language, falling back to English or any text. */
export function megaText(
  value: string | Record<string, string> | undefined,
  language: string,
): string {
  if (value === undefined) return '';
  if (typeof value === 'string') return value;
  const short = language.split('-')[0] ?? language;
  return (
    value[language] ?? value[short] ?? value.en ?? Object.values(value)[0] ?? ''
  );
}

export function megaAllowed(
  roles: readonly string[] | undefined,
  userRoles: readonly string[],
): boolean {
  return !roles?.length || roles.some((role) => userRoles.includes(role));
}

function filterLinks(
  links: readonly WarMegaMenuLink[],
  userRoles: readonly string[],
): WarMegaMenuLink[] {
  return links
    .filter((link) => megaAllowed(link.roles, userRoles))
    .map((link) =>
      link.children
        ? { ...link, children: filterLinks(link.children, userRoles) }
        : link,
    );
}

function filterSections(
  sections: readonly WarMegaMenuSection[] | undefined,
  userRoles: readonly string[],
): WarMegaMenuSection[] | undefined {
  return sections
    ?.map((section) => ({
      ...section,
      links: filterLinks(section.links, userRoles),
    }))
    .filter((section) => section.links.length);
}

/** Removes everything the roles may not see. @exception default-path */
export function megaVisibleItems(
  items: readonly WarMegaMenuItem[],
  userRoles: readonly string[],
): WarMegaMenuItem[] {
  return items
    .filter((item) => megaAllowed(item.roles, userRoles))
    .map((item) => ({
      ...item,
      sections: filterSections(item.sections, userRoles),
      tabs: item.tabs?.map((tab) => ({
        ...tab,
        sections: filterSections(tab.sections, userRoles) ?? [],
      })),
      footer: item.footer && filterLinks(item.footer, userRoles),
    }));
}

/** True while the moment lies inside the optional window. */
export function megaInWindow(
  now: number,
  from: string | undefined,
  until: string | undefined,
): boolean {
  const start = from ? Date.parse(from) : -Infinity;
  const end = until ? Date.parse(until) : Infinity;
  return now >= start && now <= end;
}

export interface WarMegaMenuPoint {
  x: number;
  y: number;
}

/** True when the point lies inside the triangle (a, b, c). */
export function megaInTriangle(
  p: WarMegaMenuPoint,
  a: WarMegaMenuPoint,
  b: WarMegaMenuPoint,
  c: WarMegaMenuPoint,
): boolean {
  const sign = (
    p1: WarMegaMenuPoint,
    p2: WarMegaMenuPoint,
    p3: WarMegaMenuPoint,
  ) => (p1.x - p3.x) * (p2.y - p3.y) - (p2.x - p3.x) * (p1.y - p3.y);
  const d1 = sign(p, a, b);
  const d2 = sign(p, b, c);
  const d3 = sign(p, c, a);
  const negative = d1 < 0 || d2 < 0 || d3 < 0;
  const positive = d1 > 0 || d2 > 0 || d3 > 0;
  return !(negative && positive);
}

/** Links of a panel whose label or description contains the query. */
export function megaSearchLinks(
  items: readonly WarMegaMenuItem[],
  query: string,
  language: string,
): { item: string; link: WarMegaMenuLink }[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return [];
  const found: { item: string; link: WarMegaMenuLink }[] = [];
  const visit = (id: string, links: readonly WarMegaMenuLink[]) => {
    for (const link of links) {
      const text =
        `${megaText(link.label, language)} ${link.description ?? ''}`.toLowerCase();
      if (text.includes(needle)) found.push({ item: id, link });
      if (link.children) visit(id, link.children);
    }
  };
  for (const item of items) {
    const sections = [
      ...(item.sections ?? []),
      ...(item.tabs?.flatMap((tab) => tab.sections) ?? []),
    ];
    for (const section of sections) visit(item.id, section.links);
    if (item.footer) visit(item.id, item.footer);
  }
  return found;
}

/** Index of the next label that starts with the typed text. */
export function megaTypeAhead(
  labels: readonly string[],
  typed: string,
  from: number,
): number {
  const needle = typed.toLowerCase();
  for (let step = 1; step <= labels.length; step++) {
    const at = (from + step) % labels.length;
    if (labels[at]!.toLowerCase().startsWith(needle)) return at;
  }
  return -1;
}

/** Most used first; ties keep the original order. */
export function megaOrderByUse(
  items: readonly WarMegaMenuItem[],
  counts: Readonly<Record<string, number>>,
): WarMegaMenuItem[] {
  return items
    .map((item, index) => ({ item, index }))
    .sort(
      (a, b) =>
        (counts[b.item.id] ?? 0) - (counts[a.item.id] ?? 0) ||
        a.index - b.index,
    )
    .map(({ item }) => item);
}
