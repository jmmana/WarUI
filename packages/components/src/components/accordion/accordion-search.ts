export type WarAccordionMatchMode =
  'contains' | 'startsWith' | 'allTerms' | 'anyTerm';

export interface WarAccordionMatchOptions {
  caseSensitive: boolean;
  ignoreDiacritics: boolean;
  wholeWord: boolean;
  matchMode: WarAccordionMatchMode;
  locale?: string;
}

export interface WarAccordionRange {
  start: number;
  end: number;
}

const marks = /\p{M}/gu;
const wordChar = /[\p{L}\p{N}_]/u;

/** Folds one character, keeping a one-to-one position map into the original. */
function fold(char: string, options: WarAccordionMatchOptions): string {
  let folded = char;
  if (options.ignoreDiacritics)
    folded = folded.normalize('NFD').replace(marks, '');
  if (!options.caseSensitive) folded = folded.toLocaleLowerCase(options.locale);
  return folded;
}

/** Folded text and, for every folded unit, the original index it came from. */
function foldWithMap(
  text: string,
  options: WarAccordionMatchOptions,
): { text: string; map: number[] } {
  let out = '';
  const map: number[] = [];
  let index = 0;
  for (const char of text) {
    const folded = fold(char, options);
    for (let i = 0; i < folded.length; i++) map.push(index);
    out += folded;
    index += char.length;
  }
  map.push(index);
  return { text: out, map };
}

/** Query terms: the whole query, or its whitespace-separated words. */
export function queryTerms(
  query: string,
  options: WarAccordionMatchOptions,
): string[] {
  const trimmed = query.trim();
  if (!trimmed) return [];
  const terms =
    options.matchMode === 'allTerms' || options.matchMode === 'anyTerm'
      ? trimmed.split(/\s+/)
      : [trimmed];
  return terms.map((term) => foldWithMap(term, options).text);
}

/** Ranges of the original text that the terms match, merged and sorted. */
export function findRanges(
  text: string,
  terms: readonly string[],
  options: WarAccordionMatchOptions,
): WarAccordionRange[] {
  const folded = foldWithMap(text, options);
  const found: WarAccordionRange[] = [];
  for (const term of terms) {
    if (!term) continue;
    let from = 0;
    for (;;) {
      const at = folded.text.indexOf(term, from);
      if (at < 0) break;
      from = at + Math.max(term.length, 1);
      if (options.matchMode === 'startsWith' && at !== 0) continue;
      const before = folded.text[at - 1];
      const after = folded.text[at + term.length];
      if (
        options.wholeWord &&
        ((before !== undefined && wordChar.test(before)) ||
          (after !== undefined && wordChar.test(after)))
      )
        continue;
      found.push({
        start: folded.map[at]!,
        end: folded.map[at + term.length] ?? text.length,
      });
    }
  }
  found.sort((a, b) => a.start - b.start || b.end - a.end);
  const merged: WarAccordionRange[] = [];
  for (const range of found) {
    const last = merged.at(-1);
    if (last && range.start <= last.end)
      last.end = Math.max(last.end, range.end);
    else merged.push({ ...range });
  }
  return merged;
}

/** Whether `text` satisfies the query under the configured match mode. */
export function textMatches(
  text: string,
  query: string,
  options: WarAccordionMatchOptions,
): boolean {
  const terms = queryTerms(query, options);
  if (terms.length === 0) return true;
  if (options.matchMode === 'allTerms')
    return terms.every((term) => findRanges(text, [term], options).length > 0);
  return findRanges(text, terms, options).length > 0;
}

/** Text nodes below `root`, skipping existing highlight elements' own wrappers. */
export function textNodes(root: Node): Text[] {
  const nodes: Text[] = [];
  const walker = root.ownerDocument!.createTreeWalker(
    root,
    NodeFilter.SHOW_TEXT,
  );
  for (let node = walker.nextNode(); node; node = walker.nextNode())
    nodes.push(node as Text);
  return nodes;
}

/** Wraps each range of a text node in a highlight element; returns the marks. */
export function wrapRanges(
  node: Text,
  ranges: readonly WarAccordionRange[],
  create: () => HTMLElement,
): HTMLElement[] {
  const created: HTMLElement[] = [];
  for (const range of [...ranges].reverse()) {
    const tail = node.splitText(range.end);
    const middle = node.splitText(range.start);
    const mark = create();
    middle.replaceWith(mark);
    mark.append(middle);
    created.unshift(mark);
    void tail;
  }
  return created;
}

/** Replaces highlight elements by their text and merges the split nodes. */
export function unwrap(markElements: readonly HTMLElement[]): void {
  for (const mark of markElements) {
    const parent = mark.parentNode;
    if (!parent) continue;
    mark.replaceWith(...mark.childNodes);
    parent.normalize();
  }
}
