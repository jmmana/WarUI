/** One entry of the anchor list. */
export interface WarAnchorItem {
  id: string;
  label: string;
  /** Defaults to `#id`. */
  href?: string;
  /** CSS selector of the section, when `href` is not `#id`. */
  target?: string;
  children?: readonly WarAnchorItem[];
  icon?: string;
  badge?: string;
  description?: string;
  tooltip?: string;
  disabled?: boolean;
  hidden?: boolean;
  /** Opens in a new tab. */
  external?: boolean;
  count?: number;
  amount?: number;
  currency?: string;
  unit?: string;
  date?: Date | number | string;
}

/** An item with its depth, as rendered. */
export interface WarAnchorEntry {
  item: WarAnchorItem;
  level: number;
  parent: string;
  position: number;
  size: number;
}

/** Flattens the nested anchor items into one list with their level and parent. @exception default-path */
export function flattenAnchorItems(
  items: readonly WarAnchorItem[],
  level = 1,
  parent = '',
  out: WarAnchorEntry[] = [],
): WarAnchorEntry[] {
  // Malformed entries are skipped rather than allowed to break the list.
  const valid = items.filter((item) => item?.id && item.label && !item.hidden);
  valid.forEach((item, index) => {
    out.push({
      item,
      level,
      parent,
      position: index + 1,
      size: valid.length,
    });
    if (item.children)
      flattenAnchorItems(item.children, level + 1, item.id, out);
  });
  return out;
}

/** Nests a flat heading list by heading level. @exception sync-public-contract */
export function nestAnchorHeadings(
  headings: readonly { id: string; label: string; level: number }[],
): WarAnchorItem[] {
  const root: WarAnchorItem[] = [];
  const stack: { level: number; children: WarAnchorItem[] }[] = [
    { level: 0, children: root },
  ];
  for (const { id, label, level } of headings) {
    while (stack.length > 1 && stack.at(-1)!.level >= level) stack.pop();
    const children: WarAnchorItem[] = [];
    stack.at(-1)!.children.push({ id, label, children });
    stack.push({ level, children });
  }
  return root;
}

/** Finds an element by selector, looking inside open shadow roots too. @exception sync-public-contract */
export function queryDeep(
  root: Document | ShadowRoot | Element,
  selector: string,
): Element[] {
  const found = [...root.querySelectorAll(selector)];
  for (const element of root.querySelectorAll('*'))
    if (element.shadowRoot)
      found.push(...queryDeep(element.shadowRoot, selector));
  return found;
}

/** Escapes text for the markup built by the public `renderWarAnchorSsr()` helper. @exception sync-public-contract */
const escape = (text: string) =>
  text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

/** Drops unsafe link targets for the public `renderWarAnchorSsr()` helper. @exception sync-public-contract */
const safeHref = (href: string) =>
  /^\s*(javascript|data|vbscript):/i.test(href) ? '#' : href;

/** Server markup: real links that work without scripts and upgrade in place. @exception sync-public-contract */
export function renderWarAnchorSsr(
  label: string,
  items: readonly WarAnchorItem[],
): string {
  const links = flattenAnchorItems(items)
    .map(
      ({ item }) =>
        `<war-anchor-link href="${escape(safeHref(item.href ?? `#${item.id}`))}"><a href="${escape(safeHref(item.href ?? `#${item.id}`))}">${escape(item.label)}</a></war-anchor-link>`,
    )
    .join('');
  return `<war-anchor label="${escape(label)}">${links}</war-anchor>`;
}
