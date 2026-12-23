/** One result of the command palette. */
export interface WarCommandItem {
  /** Names the icon slot `icon-{id}` and helps the listener of `war-select`. */
  id?: string;
  title: string;
  /** Secondary text under the title. */
  description?: string;
  /** Heading the item is listed under; items keep the order of their first group. */
  group?: string;
  /** Short text or glyph, shown when nothing is slotted in `icon-{id}`. */
  icon?: string;
  /** Page opened on selection; unsafe URLs are ignored. */
  href?: string;
  /** Extra words that match the item when `items` is filtered. */
  keywords?: string;
}

/** Searches for items; `signal` is aborted when a newer search replaces this one. */
export type WarCommandProvider = (
  query: string,
  options: { signal: AbortSignal },
) => readonly WarCommandItem[] | Promise<readonly WarCommandItem[]>;

export interface WarCommandSelectDetail {
  item: WarCommandItem;
  /** Text in the search box when the item was chosen. */
  query: string;
}
