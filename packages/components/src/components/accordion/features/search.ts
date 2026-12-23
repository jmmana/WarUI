/** Matching, highlighting and the active match, loaded when the search is used. */
import {
  findRanges,
  textMatches,
  textNodes,
  wrapRanges,
  type WarAccordionMatchOptions,
} from '../accordion-search.js';
import { formatScalar } from '../accordion-list-text.js';
import type { WarAccordionItem } from '../war-accordion-item.js';
import type { WarAccordion } from '../war-accordion.js';
import type { WarAccordionData } from '../accordion-list-types.js';

export { queryTerms } from '../accordion-search.js';

type Scope = 'header' | 'content';

/** The accordion members this feature uses, protected ones included. */
export type AccordionSearchHost = Omit<WarAccordion, 'emit'> & {
  marks: HTMLElement[];
  isSearching(): boolean;
  handleRequest(item: WarAccordionItem, open: boolean, source: 'search'): unknown;
  emit(name: string, detail: unknown): void;
};

/** Returns the matching options of the host's properties. */
export function getMatchOptions(host: AccordionSearchHost): WarAccordionMatchOptions {
  return {
    caseSensitive: host.caseSensitive,
    ignoreDiacritics: host.ignoreDiacritics,
    wholeWord: host.wholeWord,
    matchMode: host.matchMode,
    locale: host.locale || undefined,
  };
}

/** Returns the elements of an item that hold the text of one scope. */
function getSearchRoots(
  host: AccordionSearchHost,
  item: WarAccordionItem,
  scope: Scope,
): Element[] {
  const slots =
    scope === 'header' ? ['header', 'title', 'subtitle'] : ['panel'];
  const roots = [...item.children].filter((child) => slots.includes(child.slot));
  const selector = host.searchContentSelector;
  if (scope === 'content' && selector)
    return roots.flatMap((root) => [
      ...(root.matches(selector) ? [root] : []),
      ...root.querySelectorAll(selector),
    ]);
  return roots;
}

/** Returns the text searched for one scope of an item. */
function getSearchText(
  host: AccordionSearchHost,
  item: WarAccordionItem,
  scope: Scope,
): string {
  if (host.searchTextExtractor) return host.searchTextExtractor(item, scope);
  const own = scope === 'header' ? item.header : item.content;
  return [
    own,
    ...getSearchRoots(host, item, scope).map((root) => root.textContent),
  ]
    .filter(Boolean)
    .join(' ');
}

/** Returns the scopes selected by `searchScope`. */
function getSearchScopes(host: AccordionSearchHost): Scope[] {
  return host.searchScope === 'both'
    ? ['header', 'content']
    : [host.searchScope === 'content' ? 'content' : 'header'];
}

/** Returns whether the text of an item satisfies the query. */
export function isItemMatch(
  host: AccordionSearchHost,
  item: WarAccordionItem,
  scopes = getSearchScopes(host),
): boolean {
  const text = scopes
    .map((scope) => getSearchText(host, item, scope))
    .join(' ');
  return textMatches(text, host.searchQuery, getMatchOptions(host));
}

/** Returns the data entry of an item. */
function getItemData(
  host: AccordionSearchHost,
  item: WarAccordionItem,
): WarAccordionData {
  const entry = (host.items ?? []).find(
    (candidate) => formatScalar(candidate?.value) === item.value,
  );
  return entry ?? { ...item.dataset };
}

/** Returns whether the query and the predicate keep an item visible. */
export function isItemVisible(
  host: AccordionSearchHost,
  item: WarAccordionItem,
): boolean {
  const byText = host.isSearching();
  const byPredicate = !!host.filterPredicate;
  let isTextOk = true;
  let isPredicateOk = true;
  if (byText) isTextOk = isItemMatch(host, item);
  if (byPredicate) {
    try {
      isPredicateOk = host.filterPredicate!(
        item,
        getItemData(host, item),
        host.searchQuery,
      );
    } catch (error) {
      console.error('war-accordion-list: filterPredicate threw', error);
      isPredicateOk = true;
    }
  }
  if (byText && byPredicate)
    return host.filterCombine === 'or'
      ? isTextOk || isPredicateOk
      : isTextOk && isPredicateOk;
  return byText ? isTextOk : byPredicate ? isPredicateOk : true;
}

/** Counts the matches of an item and wraps them in highlight elements. */
export function applyHighlights(
  host: AccordionSearchHost,
  item: WarAccordionItem,
  terms: string[],
): number {
  const options = getMatchOptions(host);
  let count = 0;
  for (const scope of getSearchScopes(host)) {
    const own = scope === 'header' ? item.header : item.content;
    if (own) count += findRanges(own, terms, options).length;
    for (const root of getSearchRoots(host, item, scope))
      for (const node of textNodes(root)) {
        const ranges = findRanges(node.data, terms, options);
        if (ranges.length === 0) continue;
        count += ranges.length;
        if (!host.highlightMatches) continue;
        const doc = host.ownerDocument;
        host.marks.push(
          ...wrapRanges(node, ranges, () => {
            const mark = doc.createElement(host.highlightTag || 'mark');
            if (host.highlightClass) mark.className = host.highlightClass;
            return mark;
          }),
        );
      }
  }
  return count;
}

/** Highlights live in the light DOM, so their styles join the root node. */
function applyHighlightStyles(host: AccordionSearchHost): void {
  const root = host.getRootNode();
  if (!(root instanceof Document || root instanceof ShadowRoot)) return;
  if (
    typeof CSSStyleSheet === 'undefined' ||
    !('replaceSync' in CSSStyleSheet.prototype)
  )
    return;
  const sheet = new CSSStyleSheet();
  const active = `.${CSS.escape(host.activeHighlightClass)}`;
  sheet.replaceSync(
    `${active}{outline:2px solid var(--war-color-focus-ring);outline-offset:1px}`,
  );
  if (
    !root.adoptedStyleSheets.some(
      (existing) =>
        existing.cssRules[0]?.cssText === sheet.cssRules[0]?.cssText,
    )
  )
    root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
}

/** Marks the active match and, when asked, opens its item and scrolls to it. */
export function applyActiveMatch(
  host: AccordionSearchHost,
  scroll: boolean,
): void {
  if (host.matchNavigation) applyHighlightStyles(host);
  const marks = host.marks;
  for (const mark of marks) mark.classList.remove(host.activeHighlightClass);
  const mark = host.matchNavigation ? marks[host.activeMatchIndex] : undefined;
  if (!mark) return;
  mark.classList.add(host.activeHighlightClass);
  if (!scroll) return;
  const item = mark.closest<WarAccordionItem>('war-accordion-item');
  if (item) {
    host.handleRequest(item, true, 'search');
    void item.updateComplete.then(() =>
      mark.scrollIntoView({ block: 'center' }),
    );
  }
  host.emit('active-match-change', {
    index: host.activeMatchIndex,
    total: marks.length,
    value: item?.value ?? '',
  });
}

/** Moves the active match one step, wrapping when `wrapMatches` is set. */
export function updateActiveMatch(
  host: AccordionSearchHost,
  direction: 1 | -1,
): void {
  const total = host.marks.length;
  if (total === 0) return;
  let index = host.activeMatchIndex + direction;
  if (index < 0 || index >= total) {
    if (!host.wrapMatches) return;
    index = (index + total) % total;
  }
  host.activeMatchIndex = index;
  applyActiveMatch(host, true);
}
